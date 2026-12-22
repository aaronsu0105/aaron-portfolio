"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { site } from "@/content/site";

const labels = { idle: "Copy email", copied: "Copied", failed: "Couldn't copy" };

export function CopyEmail({ className = "" }: { className?: string }) {
  const [state, setState] = useState<keyof typeof labels>("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(site.email);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  const Icon = state === "copied" ? Check : Copy;
  return (
    <>
      <button
        type="button"
        onClick={copy}
        className={`pill bg-inverse-ink/10 text-inverse-ink hover:bg-inverse-ink/16 justify-center sm:min-w-[8.25rem] ${className}`}
      >
        <Icon aria-hidden="true" className="size-[18px]" />
        {labels[state]}
      </button>
      <span role="status" className="sr-only">
        {state === "idle" ? "" : labels[state]}
      </span>
    </>
  );
}
