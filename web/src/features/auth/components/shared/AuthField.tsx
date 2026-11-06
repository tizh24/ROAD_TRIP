import type { ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Labelled input in the workbench "field" style. */
export default function AuthField({ id, label, ...props }: ComponentProps<"input"> & { id: string; label: string }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} className="field" {...props} />
    </div>
  );
}
