"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CircleAlert } from "lucide-react";

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
type Shown = { message: string; top: number; left: number; width: number };

/** Name of the field for a sentence: its label, aria-label, or a neutral fallback. */
function fieldName(el: Control) {
  const aria = el.getAttribute("aria-label");
  const label = el.id ? document.querySelector(`label[for="${CSS.escape(el.id)}"]`)?.textContent : el.closest("label")?.textContent;
  const raw = (aria ?? label ?? "").replace(/[*:]/g, "").trim();
  return raw ? raw.charAt(0).toLowerCase() + raw.slice(1) : "thông tin này";
}

/** Vietnamese replacement for the browser's own bubble ("Please lengthen this text to 8 characters or more"). */
function messageFor(el: Control) {
  const v = el.validity;
  const name = fieldName(el);
  if (v.valueMissing) return el instanceof HTMLSelectElement ? `Hãy chọn ${name}.` : `Vui lòng nhập ${name}.`;
  if (v.typeMismatch) {
    if (el.getAttribute("type") === "email") return "Địa chỉ email chưa hợp lệ, ví dụ ten@example.com.";
    if (el.getAttribute("type") === "url") return "Đường dẫn chưa hợp lệ, hãy bắt đầu bằng https://.";
    return `Giá trị của ${name} chưa hợp lệ.`;
  }
  if (v.tooShort) return `Cần ít nhất ${(el as HTMLInputElement).minLength} ký tự, hiện mới có ${el.value.length}.`;
  if (v.tooLong) return `Tối đa ${(el as HTMLInputElement).maxLength} ký tự.`;
  if (v.rangeUnderflow) return `Giá trị tối thiểu là ${(el as HTMLInputElement).min}.`;
  if (v.rangeOverflow) return `Giá trị tối đa là ${(el as HTMLInputElement).max}.`;
  if (v.stepMismatch) return `Giá trị phải là bội số của ${(el as HTMLInputElement).step}.`;
  if (v.patternMismatch) return `Định dạng ${name} chưa đúng.`;
  return el.validationMessage || "Giá trị chưa hợp lệ.";
}

/**
 * Mounted once in the root layout. Cancels the browser's native validation bubble on every form
 * and shows the problem in a styled note under the field instead.
 */
export default function FieldValidation() {
  const [shown, setShown] = useState<Shown | null>(null);

  useEffect(() => {
    let target: Control | null = null;
    const hide = () => {
      target?.removeAttribute("aria-invalid");
      target = null;
      setShown(null);
    };
    const place = (el: Control, message: string) => {
      const r = el.getBoundingClientRect();
      setShown({ message, top: r.bottom + 6, left: r.left, width: Math.min(Math.max(r.width, 240), window.innerWidth - r.left - 12) });
    };

    // `invalid` does not bubble, so listen in the capture phase. The first invalid field wins.
    const onInvalid = (event: Event) => {
      const el = event.target as Control;
      event.preventDefault();
      if (target) return;
      target = el;
      el.setAttribute("aria-invalid", "true");
      el.focus({ preventScroll: true });
      el.scrollIntoView({ block: "center", behavior: "smooth" });
      place(el, messageFor(el));
    };
    const onInput = (event: Event) => {
      if (event.target === target) hide();
    };
    const onReposition = () => target && place(target, messageFor(target));

    document.addEventListener("invalid", onInvalid, true);
    document.addEventListener("input", onInput, true);
    document.addEventListener("focusout", onInput, true);
    window.addEventListener("scroll", onReposition, true);
    window.addEventListener("resize", onReposition);
    return () => {
      document.removeEventListener("invalid", onInvalid, true);
      document.removeEventListener("input", onInput, true);
      document.removeEventListener("focusout", onInput, true);
      window.removeEventListener("scroll", onReposition, true);
      window.removeEventListener("resize", onReposition);
    };
  }, []);

  if (!shown) return null;
  return createPortal(
    <p
      role="alert"
      style={{ position: "fixed", top: shown.top, left: shown.left, maxWidth: shown.width }}
      className="z-[10003] flex items-start gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground shadow-float"
    >
      <CircleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
      {shown.message}
    </p>,
    document.body,
  );
}
