"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      className="neo-btn inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs text-[#17172D]"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-[#075E54]" />
          Copied Email
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
          Copy Email
        </>
      )}
    </button>
  );
}
