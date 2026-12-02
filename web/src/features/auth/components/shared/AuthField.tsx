import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Labelled input in the workbench "field" style. */
export default function AuthField({ id, label, ...props }: ComponentProps<"input"> & { id: string; label: string }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="font-mono text-[0.6875rem] font-normal uppercase tracking-widest text-brand-muted">{label}</Label>
      <Input id={id} className="field h-12 rounded-full border-brand-border bg-card/70 px-5" {...props} />
    </div>
  );
}
