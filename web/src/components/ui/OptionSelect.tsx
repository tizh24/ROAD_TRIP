"use client";

import type { ReactNode } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";
import { cn } from "@/lib/utils";

export type Option<T extends string> = {
  value: T;
  label: string;
  /** Second line under the label inside the open list. */
  hint?: string;
  icon?: ReactNode;
};

/**
 * The one dropdown for short pick-one lists. Replaces the browser's native <select>, which cannot be styled
 * (square grey popup, system font). Same look as `.field` inputs; the open list matches the rest of the app.
 */
export default function OptionSelect<T extends string>({
  value,
  onChange,
  options,
  id,
  ariaLabel,
  placeholder,
  disabled,
  className,
}: {
  value: T | undefined;
  onChange: (next: T) => void;
  options: readonly Option<T>[];
  id?: string;
  ariaLabel?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <Select value={value} onValueChange={(next) => onChange(next as T)} disabled={disabled}>
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        className={cn("field flex w-full items-center justify-between gap-2 text-left data-[state=open]:border-ring data-[state=open]:bg-card", className)}
      >
        {/* The trigger is as wide as the widest option (hidden copy of every label), so the open list never outgrows it. */}
        <span className="grid min-w-0 flex-1">
          <span className="col-start-1 row-start-1 min-w-0 truncate text-left">
            <SelectValue placeholder={placeholder} />
          </span>
          <span aria-hidden="true" className="invisible col-start-1 row-start-1 h-0 overflow-clip pr-5">
            {options.map((option) => (
              <span key={option.value} className="flex items-start gap-2.5 whitespace-nowrap">
                {option.icon ? <span className="size-4 shrink-0" /> : null}
                <span>{option.label}</span>
              </span>
            ))}
          </span>
        </span>
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            <span className="flex items-start gap-2.5">
              {option.icon ? <span className="mt-0.5 shrink-0 text-muted-foreground">{option.icon}</span> : null}
              <span className="min-w-0">
                <span className="block">{option.label}</span>
                {option.hint ? <span className="mt-0.5 block text-xs font-normal leading-snug text-muted-foreground">{option.hint}</span> : null}
              </span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
