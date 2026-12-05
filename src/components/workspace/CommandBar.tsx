import { useState } from "react";
import { ArrowUp, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const CHIPS = [
  "Categorize receipts",
  "Extract 5% UAE VAT",
  "Match bank charges",
  "Repair broken formulas",
];

export function CommandBar({ onCommand }: { onCommand: (prompt: string) => void }) {
  const [value, setValue] = useState("");

  function submit() {
    const v = value.trim();
    if (!v) return;
    onCommand(v);
    setValue("");
  }

  return (
    <div className="mt-3 rounded-[24px] border border-white/9 bg-white/[0.035] p-2.5 backdrop-blur-2xl">
      <div className="no-scrollbar mb-2 flex gap-1.5 overflow-x-auto">
        {CHIPS.map((c) => (
          <button
            key={c}
            onClick={() => onCommand(c)}
            className="shrink-0 rounded-full border border-white/8 bg-white/[0.025] px-2.5 py-1 text-[9px] text-muted-foreground transition-colors hover:border-mint/30 hover:bg-mint/[0.05] hover:text-mint"
          >
            {c}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/25 p-1.5 pl-3 shadow-inner transition-colors focus-within:border-mint/40 focus-within:ring-2 focus-within:ring-mint/10">
        <Sparkles className="size-4 shrink-0 text-mint" />
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") submit();
          }}
          placeholder="Tell Kestrel what outcome you want…"
          className="min-w-0 flex-1 bg-transparent py-2 text-xs outline-none placeholder:text-muted-foreground/60"
        />
        <span className="hidden rounded-md border border-white/8 px-1.5 py-0.5 font-mono text-[8px] text-muted-foreground sm:inline">
          ↵
        </span>
        <Button size="icon" onClick={submit} aria-label="Run command" className="size-8 shrink-0">
          <ArrowUp className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
