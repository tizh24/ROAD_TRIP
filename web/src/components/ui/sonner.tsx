"use client";

import { AlertTriangle, CheckCircle2, CircleAlert, Info, LoaderCircle, X } from "lucide-react";
import { Toaster as Sonner, toast, type ToasterProps } from "sonner";

/**
 * The only way the app tells the user something happened. Toasts are calm paper cards with a small coloured icon:
 * no red-filled boxes, no raw error text. Mounted once in the root layout; call them through `@/lib/notify`.
 * The `editorial` class gives the list the warm paper tokens even outside the shells.
 */
function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="system"
      position="bottom-right"
      closeButton
      visibleToasts={3}
      gap={10}
      offset={{ bottom: 24, right: 24 }}
      mobileOffset={{ bottom: "calc(5.25rem + env(safe-area-inset-bottom))", left: 16, right: 16 }}
      className="toaster editorial"
      icons={{
        success: <CheckCircle2 className="size-5 text-success" aria-hidden="true" />,
        error: <CircleAlert className="size-5 text-destructive" aria-hidden="true" />,
        warning: <AlertTriangle className="size-5 text-warning" aria-hidden="true" />,
        info: <Info className="size-5 text-primary" aria-hidden="true" />,
        loading: <LoaderCircle className="size-5 animate-spin text-muted-foreground" aria-hidden="true" />,
        close: <X className="size-3.5" aria-hidden="true" />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "group/toast relative flex w-full items-start gap-3 rounded-2xl border border-border bg-popover p-4 pr-10 text-popover-foreground shadow-float sm:w-[22.5rem]",
          icon: "mt-0.5 shrink-0",
          content: "flex min-w-0 flex-1 flex-col gap-0.5",
          title: "text-sm font-semibold leading-snug",
          description: "text-sm leading-relaxed text-muted-foreground",
          actionButton:
            "ml-auto shrink-0 self-center rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          cancelButton:
            "ml-auto shrink-0 self-center rounded-full border border-border px-3.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted",
          closeButton:
            "absolute right-2.5 top-2.5 grid size-6 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
        },
      }}
      {...props}
    />
  );
}

export { Toaster, toast };
