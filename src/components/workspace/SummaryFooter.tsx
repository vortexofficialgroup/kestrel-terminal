import { useMemo } from "react";
import type { Cell, Sheet, StatusFilter } from "@/lib/workspace";

export function SummaryFooter({
  sheet,
  filteredRowCount,
  rows,
}: {
  sheet?: Sheet;
  filteredRowCount: number;
  rows?: Cell[][];
}) {
  const totals = useMemo(() => {
    if (!sheet) return { net: 0, vat: 0, gross: 0, flagged: 0 };
    const netIdx = sheet.columns.indexOf("Net_Amount");
    const vatIdx = sheet.columns.indexOf("VAT_5_Pct");
    const grossIdx = sheet.columns.indexOf("Gross_Amount");
    const statusIdx = sheet.columns.indexOf("Bookkeeping_&_Tax_Status");
    let net = 0,
      vat = 0,
      gross = 0,
      flagged = 0;
    for (const row of rows ?? sheet.rows) {
      net += Number(row[netIdx]?.value ?? 0) || 0;
      vat += Number(row[vatIdx]?.value ?? 0) || 0;
      gross += Number(row[grossIdx]?.value ?? 0) || 0;
      const s = String(row[statusIdx]?.value ?? "");
      if (s.startsWith("Missing") || s.startsWith("Full")) flagged++;
    }
    return { net, vat, gross, flagged };
  }, [sheet, rows]);

  return (
    <footer className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-white/8 px-2.5 py-2">
      <TotalPill label="Rows" value={String(filteredRowCount)} />
      <TotalPill label="Net" value={`AED ${fmt(totals.net)}`} />
      <TotalPill label="Recoverable VAT" value={`AED ${fmt(totals.vat)}`} tone="mint" />
      <TotalPill label="Gross" value={`AED ${fmt(totals.gross)}`} />
      <TotalPill label="Flagged" value={String(totals.flagged)} tone="amber" />
      <span className="ml-auto hidden shrink-0 font-mono text-[9px] uppercase tracking-wider text-muted-foreground xl:inline">
        Live formulas · {sheet?.name ?? "No sheet"}
      </span>
    </footer>
  );
}

function TotalPill({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "default" | "mint" | "amber";
}) {
  const tones = {
    default: "text-foreground",
    mint: "text-mint",
    amber: "text-amber",
  };
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/7 bg-black/15 px-2.5 py-1 text-[9px] text-muted-foreground">
      {label}
      <span className={`font-semibold tabular-nums ${tones[tone]}`}>{value}</span>
    </span>
  );
}

function fmt(n: number): string {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export type { StatusFilter };
