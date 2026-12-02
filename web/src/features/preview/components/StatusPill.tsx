import { statusClass, statusText } from "./format";

export default function StatusPill({ status }: { status: string }) {
  return <span className={`inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusClass(status)}`}>{statusText(status)}</span>;
}
