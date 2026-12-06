---
name: codex-image-2
description: Generate images through a third-party OpenAI-compatible image API, save the returned image locally, and display it in Codex. Use when the user asks to generate, draw, create, or save an image using their configured third-party API.
---

# Codex Image 2

Use `scripts/generate_image.py` to call the configured third-party image API.

## Configuration

Read configuration only from `~/.codex/codex-image-2.json`. Do not use or modify environment variables.

On first run, if this file is missing or incomplete:

1. Read the active provider from `~/.codex/config.toml`.
2. Read `OPENAI_API_KEY` from `~/.codex/auth.json` without printing it.
3. Query the provider's `/models` endpoint and prefer `gpt-image-2`, then `gpt-image-1.5`, then `gpt-image-1`.
4. Save a private standalone config to `~/.codex/codex-image-2.json`.

This automatically reuses XSHOOW when XSHOOW is the active Codex provider. Never modify the original Codex configuration or authentication files.

The standalone config contains:

- `api_base`: API base URL, such as `https://example.com/v1`.
- `api_key`: API key. Never print it.
- `model`: Image model name.
- `output_dir`: Optional save directory. Defaults to `~/Pictures/CodexImages`.

## Workflow

1. Convert the user's request into a concise image prompt without changing its main subject.
2. Run:

   ```bash
   python "{skill_root}/scripts/generate_image.py" --prompt "<prompt>"
   ```

3. Read the final JSON line from stdout and obtain `path` plus image metadata.
4. Call `view_image` with that absolute path so the result appears in the conversation.
5. Report provider, model, dimensions, format, file size, quality, generation time, and saved absolute path.

Optional arguments:

- `--size 1024x1024`
- `--quality high`
- `--output <absolute-file-path>`

The script supports API responses containing either `data[0].b64_json` or `data[0].url`. If the API returns neither, report the response error without exposing secrets.

## Safety

- Never place an API key in `SKILL.md`, command arguments, logs, or generated files.
- Never set environment variables for this skill.
- Never overwrite an existing image; the script creates a new timestamped filename unless `--output` names a nonexistent file.
- Do not use this skill for editing an existing image; this minimal version supports text-to-image generation only.
