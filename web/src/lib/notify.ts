import { toast } from "sonner";

/**
 * The one door for user-facing notices. Use this instead of rendering red error boxes.
 *  - `notify.success("Đã lưu")`      confirmation of something the user did
 *  - `notify.error("…", { retry })`   failure, always in plain Vietnamese (see `friendly`)
 *  - `notify.info` / `notify.warning` neutral news and things that need a second look
 * Pass `id` to replace an earlier notice instead of stacking a second one.
 */
type Options = {
  id?: string | number;
  description?: string;
  /** Adds a pill button, e.g. "Thử lại". */
  action?: { label: string; onClick: () => void };
  duration?: number;
  /** Called when the toast closes, by the user or by its timer. */
  onDismiss?: () => void;
};

const VIETNAMESE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const NETWORK = /failed to fetch|networkerror|load failed|network request failed/i;

/**
 * Turns anything thrown (Error, string, API payload) into a sentence a traveller can read.
 * Messages that are already Vietnamese pass through; English or technical text is replaced by `fallback`.
 */
export function friendly(error: unknown, fallback = "Có lỗi xảy ra. Vui lòng thử lại."): string {
  const raw = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  if (NETWORK.test(raw)) return "Không kết nối được máy chủ. Hãy kiểm tra mạng rồi thử lại.";
  if (raw && VIETNAMESE.test(raw) && raw.length <= 160) return raw;
  return fallback;
}

const build = (opts?: Options) => ({
  id: opts?.id,
  description: opts?.description,
  duration: opts?.duration,
  action: opts?.action,
  onDismiss: opts?.onDismiss,
});

export const notify = {
  success: (message: string, opts?: Options) => toast.success(message, { ...build(opts), duration: opts?.duration ?? 3500 }),
  info: (message: string, opts?: Options) => toast.info(message, { ...build(opts), duration: opts?.duration ?? 4500 }),
  warning: (message: string, opts?: Options) => toast.warning(message, { ...build(opts), duration: opts?.duration ?? 6000 }),
  /** `cause` is optional: pass the caught value and the fallback text is used when it is not readable Vietnamese. */
  error: (fallback: string, opts?: Options & { cause?: unknown }) =>
    toast.error(opts && "cause" in opts ? friendly(opts.cause, fallback) : fallback, { ...build(opts), duration: opts?.duration ?? 6500 }),
  dismiss: (id?: string | number) => toast.dismiss(id),
  /** Runs a promise with a loading toast that turns into success or error. */
  promise: <T,>(promise: Promise<T>, messages: { loading: string; success: string; error: string }) =>
    toast.promise(promise, messages),
};
