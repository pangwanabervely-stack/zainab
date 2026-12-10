"use client";
import { useState } from "react";
import { haptic } from "@/lib/haptics";

export default function Copy({ text, label = "Copy", done: doneLabel = "Copied" }: { text: string; label?: string; done?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      className="copy"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          haptic("success");
          setTimeout(() => setDone(false), 2000);
        } catch {}
      }}
    >
      {done ? doneLabel : label}
    </button>
  );
}
