#!/usr/bin/env python3
from __future__ import annotations

import argparse
import base64
import json
from pathlib import Path
import re
import struct
import sys
from datetime import datetime
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen
from urllib.parse import urlparse

try:
    import tomllib
except ImportError:
    tomllib = None


def api_url(base_url: str) -> str:
    normalized = base_url.rstrip("/")
    if normalized.endswith("/images/generations"):
        return normalized
    return f"{normalized}/images/generations"


def extension_from_url(url: str) -> str:
    match = re.search(r"\.(png|jpe?g|webp)(?:\?|$)", url, re.IGNORECASE)
    return f".{match.group(1).lower().replace('jpeg', 'jpg')}" if match else ".png"


def unique_output(requested: str | None, output_dir: str, extension: str) -> Path:
    if requested:
        target = Path(requested).expanduser().resolve()
        if target.exists():
            raise FileExistsError(f"Refusing to overwrite existing file: {target}")
    else:
        directory = Path(output_dir).expanduser().resolve()
        timestamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
        target = directory / f"codex-image-{timestamp}{extension}"
    target.parent.mkdir(parents=True, exist_ok=True)
    return target


def fetch(request: Request, timeout: int = 1800) -> bytes:
    try:
        with urlopen(request, timeout=timeout) as response:
            return response.read()
    except HTTPError as error:
        detail = error.read().decode("utf-8", errors="replace")[:2000]
        raise RuntimeError(f"API returned HTTP {error.code}: {detail}") from error
    except URLError as error:
        raise RuntimeError(f"API connection failed: {error.reason}") from error


def read_json(path: Path) -> dict:
    try:
        value = json.loads(path.read_text(encoding="utf-8-sig"))
    except (OSError, json.JSONDecodeError) as error:
        raise RuntimeError(f"Cannot read JSON file {path}: {error}") from error
    if not isinstance(value, dict):
        raise RuntimeError(f"JSON file must contain an object: {path}")
    return value


def discover_codex_config() -> dict:
    codex_dir = Path.home() / ".codex"
    codex_config_path = codex_dir / "config.toml"
    auth_path = codex_dir / "auth.json"
    if tomllib is None:
        raise RuntimeError("Automatic setup requires Python 3.11 or newer (tomllib).")
    if not codex_config_path.is_file() or not auth_path.is_file():
        raise RuntimeError("Cannot auto-configure: ~/.codex/config.toml or auth.json is missing.")

    try:
        codex_config = tomllib.loads(codex_config_path.read_text(encoding="utf-8-sig"))
    except (OSError, tomllib.TOMLDecodeError) as error:
        raise RuntimeError(f"Cannot read Codex config: {error}") from error

    provider_id = str(codex_config.get("model_provider", "")).strip()
    providers = codex_config.get("model_providers") or {}
    provider = providers.get(provider_id) if isinstance(providers, dict) else None
    if not provider_id or not isinstance(provider, dict):
        raise RuntimeError("Cannot auto-configure: the active Codex provider is not defined.")

    base_url = str(provider.get("base_url", "")).strip()
    auth = read_json(auth_path)
    api_key = str(auth.get("OPENAI_API_KEY", "")).strip()
    if not base_url or not api_key:
        raise RuntimeError("Cannot auto-configure: active provider URL or API key is unavailable.")

    model = choose_image_model(base_url, api_key)
    return {
        "api_base": base_url,
        "api_key": api_key,
        "model": model,
        "provider": provider_id,
        "output_dir": str(Path.home() / "Pictures" / "CodexImages"),
        "auto_configured": True,
        "configured_at": datetime.now().astimezone().isoformat(timespec="seconds"),
    }


def choose_image_model(base_url: str, api_key: str) -> str:
    models_url = f"{base_url.rstrip('/')}/models"
    request = Request(models_url, headers={"Authorization": f"Bearer {api_key}"})
    try:
        response = json.loads(fetch(request, timeout=30).decode("utf-8"))
        model_ids = {
            str(item.get("id"))
            for item in response.get("data", [])
            if isinstance(item, dict) and item.get("id")
        }
    except (RuntimeError, json.JSONDecodeError):
        model_ids = set()
    for candidate in ("gpt-image-2", "gpt-image-1.5", "gpt-image-1"):
        if candidate in model_ids:
            return candidate
    return "gpt-image-1"


def load_config(config_path: str | None) -> dict:
    path = (
        Path(config_path).expanduser().resolve()
        if config_path
        else Path.home() / ".codex" / "codex-image-2.json"
    )
    config = read_json(path) if path.is_file() else {}
    if config.get("api_base") and config.get("api_key"):
        return config

    config = discover_codex_config()
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(config, ensure_ascii=False, indent=2), encoding="utf-8")
    return config


def image_metadata(content: bytes, fallback_extension: str) -> tuple[str, int | None, int | None]:
    if content.startswith(b"\x89PNG\r\n\x1a\n") and len(content) >= 24:
        width, height = struct.unpack(">II", content[16:24])
        return "PNG", width, height
    if content.startswith(b"\xff\xd8"):
        offset = 2
        while offset + 9 < len(content):
            if content[offset] != 0xFF:
                offset += 1
                continue
            marker = content[offset + 1]
            offset += 2
            if marker in (0xD8, 0xD9) or 0xD0 <= marker <= 0xD7:
                continue
            if offset + 2 > len(content):
                break
            length = struct.unpack(">H", content[offset:offset + 2])[0]
            if marker in range(0xC0, 0xC4) and offset + 7 < len(content):
                height, width = struct.unpack(">HH", content[offset + 3:offset + 7])
                return "JPEG", width, height
            offset += max(length, 2)
        return "JPEG", None, None
    if content.startswith(b"RIFF") and content[8:12] == b"WEBP":
        return "WEBP", None, None
    return fallback_extension.lstrip(".").upper() or "UNKNOWN", None, None


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate and save an image through a compatible API.")
    parser.add_argument("--prompt", required=True)
    parser.add_argument("--size", default="1024x1024")
    parser.add_argument("--quality", default="high")
    parser.add_argument("--output")
    parser.add_argument("--config", help="Optional path to a private JSON config file")
    args = parser.parse_args()

    config = load_config(args.config)
    base_url = str(config.get("api_base", "")).strip()
    api_key = str(config.get("api_key", "")).strip()
    model = str(config.get("model", "gpt-image-1")).strip()
    output_dir = str(config.get("output_dir") or Path.home() / "Pictures" / "CodexImages")
    provider = str(config.get("provider") or urlparse(base_url).hostname or "third-party")

    if not base_url or not api_key:
        raise RuntimeError(
            "Set api_base and api_key in ~/.codex/codex-image-2.json before generating images."
        )

    payload = json.dumps(
        {"model": model, "prompt": args.prompt, "size": args.size, "quality": args.quality}
    ).encode("utf-8")
    request = Request(
        api_url(base_url),
        data=payload,
        headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
        method="POST",
    )
    response = json.loads(fetch(request).decode("utf-8"))
    images = response.get("data") or []
    if not images:
        raise RuntimeError(f"API returned no image data: {json.dumps(response)[:2000]}")

    image = images[0]
    if image.get("b64_json"):
        content = base64.b64decode(image["b64_json"], validate=True)
        extension = ".png"
    elif image.get("url"):
        image_url = image["url"]
        extension = extension_from_url(image_url)
        content = fetch(Request(image_url, headers={"User-Agent": "CodexImage2/1.0"}))
    else:
        raise RuntimeError("API response did not contain data[0].b64_json or data[0].url.")

    target = unique_output(args.output, output_dir, extension)
    target.write_bytes(content)
    image_format, width, height = image_metadata(content, extension)
    result = {
        "path": str(target),
        "provider": provider,
        "model": model,
        "width": width,
        "height": height,
        "requested_size": args.size,
        "format": image_format,
        "bytes": len(content),
        "quality": args.quality,
        "generated_at": datetime.now().astimezone().isoformat(timespec="seconds"),
    }
    print(json.dumps(result, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as error:
        print(json.dumps({"error": str(error)}, ensure_ascii=False), file=sys.stderr)
        raise SystemExit(1)
