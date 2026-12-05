import { useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";

const CHIPS = [
  "Categorize receipts into Chart of Accounts",
  "Extract 5% UAE VAT & flag missing TRNs",
  "Match receipts & card charges against bank statement",
  "Fix broken Excel formulas & normalize dates",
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
    <div className="border-t border-border bg-card/80 px-3 py-2">
      <div className="mb-1.5 flex flex-wrap gap-1.5">
        {CHIPS.map((c) => (
          <button
            key={c}
            onClick={() => onCommand(c)}
            className="rounded-full border border-border bg-background/60 px-2.5 py-0.5 text-[10px] text-muted-foreground hover:border-emerald/50 hover:text-emerald"
          >
            {c}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") submit();
          }}
          placeholder="Type a bookkeeping, Excel cleanup, or reconciliation command..."
          className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-emerald/50"
        />
        <Button
          size="sm"
          onClick={submit}
          className="gap-2 bg-emerald text-white hover:bg-emerald/90"
        >
          <Send className="size-4" />
        </Button>
      </div>
    </div>
  );
}
