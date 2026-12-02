"use client";

import { CloudOff, Inbox, LockKeyhole, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "./button";
import { friendly } from "@/lib/notify";

type FeedbackKind = "empty" | "error" | "permission";
type FeedbackStateProps = {
  kind: FeedbackKind;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  children?: ReactNode;
};

const icons = { empty: Inbox, error: CloudOff, permission: LockKeyhole };

/** Empty, error and permission states keep their frame: a calm paper block. Errors are never red and never show raw messages. */
export default function FeedbackState({ kind, title, description, actionLabel, onAction, children }: FeedbackStateProps) {
  const Icon = icons[kind];
  return (
    <section
      className="flex min-h-64 flex-col items-center justify-center rounded-lg border border-dashed bg-card px-6 py-10 text-center"
      role={kind === "error" ? "status" : undefined}
    >
      <span className="grid size-12 place-items-center rounded-2xl bg-muted text-muted-foreground">
        <Icon size={24} aria-hidden="true" />
      </span>
      <h2 className="mt-4 font-serif text-xl text-foreground">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{kind === "error" ? friendly(description, "Kết nối đang gián đoạn. Dữ liệu của bạn vẫn an toàn, hãy thử tải lại.") : description}</p>
      {children ? <div className="mt-5">{children}</div> : null}
      {actionLabel && onAction ? (
        <Button className="mt-6 min-h-11" variant={kind === "error" ? "outline" : "default"} onClick={onAction}>
          {kind === "error" ? <RefreshCw aria-hidden="true" /> : null}
          {actionLabel}
        </Button>
      ) : null}
    </section>
  );
}
