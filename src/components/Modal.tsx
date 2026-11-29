import { ReactNode, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
export default function Modal({ title, close, children }: {
    title: string;
    close: () => void;
    children: ReactNode;
}) {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const previous = document.activeElement as HTMLElement | null;
        const overflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        ref.current?.focus();
        function keys(e: KeyboardEvent) {
            if (e.key === "Escape") {
                e.preventDefault();
                close();
            }
            if (e.key === "Tab") {
                const nodes = Array.from(ref.current?.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]') || []);
                const first = nodes[0], last = nodes[nodes.length - 1];
                if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
                    e.preventDefault();
                    last?.focus();
                }
                else if (!e.shiftKey && (document.activeElement === last || document.activeElement === ref.current)) {
                    e.preventDefault();
                    first?.focus();
                }
            }
        }
        document.addEventListener("keydown", keys);
        return () => { document.body.style.overflow = overflow; document.removeEventListener("keydown", keys); previous?.focus(); };
    }, [close]);
    return createPortal(<div className="modal-backdrop" onClick={e => { if (e.target === e.currentTarget)
        close(); }}><div ref={ref} tabIndex={-1} className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-title"><h2 id="modal-title">{title}</h2><button className="icon-button" onClick={close} aria-label={`Close ${title}`}>×</button></div>{children}</div></div>, document.body);
}
