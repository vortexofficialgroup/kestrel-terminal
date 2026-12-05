import { useMemo } from "react";
import type { Sheet, StatusFilter } from "@/lib/workspace";
import { cellDisplay } from "@/lib/formulaEngine";

export function SummaryFooter({
  sheet,
  filteredRowCount,
}: {
  sheet?: Sheet;
  filteredRowCount: number;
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
    for (const row of sheet.rows) {
      net += Number(row[netIdx]?.value ?? 0) || 0;
      vat += Number(row[vatIdx]?.value ?? 0) || 0;
      gross += Number(row[grossIdx]?.value ?? 0) || 0;
      const s = String(row[statusIdx]?.value ?? "");
      if (s.startsWith("Missing") || s.startsWith("Full")) flagged++;
    }
    return { net, vat, gross, flagged };
  }, [sheet]);

  return (
    <div className="flex flex-wrap items-center gap-4 border-t border-border bg-card/80 px-3 py-2 text-[11px] num">
      <span>
        <span className="text-muted-foreground">Total Rows</span>{" "}
        <span className="font-semibold">{filteredRowCount}</span>
      </span>
      <span>
        <span className="text-muted-foreground">Net Spend</span>{" "}
        <span className="font-semibold">AED {fmt(totals.net)}</span>
      </span>
      <span>
        <span className="text-muted-foreground">Recoverable 5% VAT</span>{" "}
        <span className="font-semibold text-emerald">AED {fmt(totals.vat)}</span>
      </span>
      <span>
        <span className="text-muted-foreground">Gross Total</span>{" "}
        <span className="font-semibold">AED {fmt(totals.gross)}</span>
      </span>
      <span>
        <span className="text-muted-foreground">Unmatched / Flagged</span>{" "}
        <span className="font-semibold text-amber">{totals.flagged}</span>
      </span>
      <span className="ml-auto text-muted-foreground">{cellDisplay(sheet?.rows[0]?.[0])}</span>
    </div>
  );
}

function fmt(n: number): string {
  return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export type { StatusFilter };
