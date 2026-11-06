import { CheckCircle2 } from "lucide-react";
import type { AuthFormState } from "@/features/auth/form-state";

/** Error alert or success note for an auth form action result. */
export default function AuthFeedback({ state }: { state: AuthFormState }) {
  if (state.error) {
    return (
      <p role="alert" aria-live="polite" className="rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-sm font-medium text-destructive">
        {state.error}
      </p>
    );
  }
  if (state.message) {
    return (
      <p role="status" aria-live="polite" className="flex gap-2 rounded-xl border border-success/30 bg-success-soft p-3.5 text-sm text-success">
        <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        {state.message}
      </p>
    );
  }
  return null;
}
