import type { AuthFormState } from "@/features/auth/form-state";
import FormNotice from "./FormNotice";

/** Result of an auth form action, shown as a toast (see FormNotice). */
export default function AuthFeedback({ state }: { state: AuthFormState }) {
  return <FormNotice error={state.error} message={state.message} id="auth-notice" />;
}
