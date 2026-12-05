import { useCallback, useRef, useState } from "react";
import { Loader2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { useWorkspace } from "@/components/workspace/WorkspaceContext";
import { CommandHeader } from "@/components/workspace/CommandHeader";
import { LeftRail } from "@/components/workspace/LeftRail";
import { SourceViewer } from "@/components/workspace/SourceViewer";
import { BookkeepingGrid } from "@/components/workspace/BookkeepingGrid";
import { CommandBar } from "@/components/workspace/CommandBar";
import { WorkspaceOverview } from "@/components/workspace/WorkspaceOverview";
import { SourcesView } from "@/components/workspace/SourcesView";
import { ReceiptCameraModal } from "@/components/ReceiptCameraModal";
import { ForEngineeringPartnersModal } from "@/components/workspace/ForEngineeringPartnersModal";
import { readWorkbook } from "@/lib/excelParser";
import { extractStatementFromPdf, statementSheet } from "@/lib/pdfStatement";
import {
  appendReceiptToWorkspace,
  extractReceiptImage,
  fileToBase64,
} from "@/lib/receiptBookkeeper";
import { downloadWorkbook } from "@/lib/excelExporter";
import { applyNaturalLanguageCommand } from "@/lib/nlCommand";
import { reconcileWorkspace } from "@/lib/reconciliation";
import { findScenario } from "@/lib/demoScenarios";
import { cn } from "@/lib/utils";
import {
  cryptoRandomId,
  type StatusFilter,
  type Workspace as WorkspaceModel,
  type WorkspaceTab,
  type WorkspaceView,
} from "@/lib/workspace";

export function Workspace({ initialPartners = false }: { initialPartners?: boolean }) {
  const { workspace, dispatch, loadScenario, newEmptyWorkspace, setWhiteLabel } = useWorkspace();
  const [view, setView] = useState<WorkspaceView>("overview");
  const [cameraOpen, setCameraOpen] = useState(false);
  const [partnersOpen, setPartnersOpen] = useState(initialPartners);
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [importing, setImporting] = useState(false);
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeSheet =
    workspace.sheets.find((s) => s.id === workspace.activeSheetId) ?? workspace.sheets[0];

  const handleUpload = useCallback(
    async (files: FileList | File[]) => {
      const list = Array.from(files);
      if (list.length === 0) return;
      setImporting(true);
      const beforeImport = workspace;
      let next: WorkspaceModel = workspace;
      let imported = 0;
      let failed = 0;
      let lastSheetId: string | undefined;

      for (const file of list) {
        const name = file.name.toLowerCase();
        try {
          if (name.endsWith(".xlsx") || name.endsWith(".xls") || name.endsWith(".csv")) {
            const info = await readWorkbook(file, file.name);
            const source = {
              id: `file-${Date.now()}-${file.name}`,
              name: file.name,
              kind: name.endsWith(".csv") ? ("csv" as const) : ("excel" as const),
              addedAt: new Date().toISOString(),
              sheets: info.sheets,
            };
            const cleaned = info.cleanedSheets.map((s, i) => ({
              ...s,
              id: `${source.id}-clean-${i}`,
            }));
            next = {
              ...next,
              sources: [...next.sources, source],
              sheets: [...next.sheets, ...cleaned],
            };
            lastSheetId = cleaned[0]?.id ?? lastSheetId;
            imported++;
          } else if (name.endsWith(".pdf")) {
            const url = URL.createObjectURL(file);
            const sourceId = `pdf-${Date.now()}-${file.name}`;
            let pageCount = 1;
            let parsedSheet: ReturnType<typeof statementSheet> | undefined;
            try {
              const result = await extractStatementFromPdf(file);
              pageCount = result.pageCount;
              if (result.parsed.transactions.length > 0) {
                parsedSheet = statementSheet(result.parsed, sourceId, file.name);
              }
            } catch {
              try {
                const pdfjs = await import("pdfjs-dist");
                const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
                pageCount = doc.numPages;
              } catch {
                pageCount = 1;
              }
            }
            next = {
              ...next,
              sources: [
                ...next.sources,
                {
                  id: sourceId,
                  name: file.name,
                  kind: "pdf",
                  addedAt: new Date().toISOString(),
                  pdfUrl: url,
                  pageCount,
                },
              ],
              sheets: parsedSheet ? [...next.sheets, parsedSheet] : next.sheets,
            };
            if (parsedSheet) lastSheetId = parsedSheet.id;
            imported++;
          } else if (
            name.endsWith(".png") ||
            name.endsWith(".jpg") ||
            name.endsWith(".jpeg") ||
            file.type.startsWith("image/")
          ) {
            const url = URL.createObjectURL(file);
            const base64 = await fileToBase64(file);
            const extraction = await extractReceiptImage({
              imageBase64: base64,
              mimeType: file.type || "image/jpeg",
              fileName: file.name,
              workspaceId: workspace.id,
            });
            next = appendReceiptToWorkspace(next, extraction, url);
            lastSheetId = "sheet-master";
            imported++;
          } else {
            failed++;
          }
        } catch (error) {
          failed++;
          console.error("upload failed", error);
        }
      }

      if (imported > 0) {
        const beforeReconcile = next;
        const reconciled = reconcileWorkspace(next);
        const beforeFlagged = beforeReconcile.sheets.find(
          (s) => s.name === "Flagged_Discrepancies",
        );
        const afterFlagged = reconciled.sheets.find((s) => s.name === "Flagged_Discrepancies");
        const importedLabels = list.map((file) => file.name).join(", ");
        next = {
          ...reconciled,
          recipe: [
            ...reconciled.recipe,
            {
              id: cryptoRandomId(),
              label: `Imported ${imported} file${imported === 1 ? "" : "s"}: ${importedLabels}`,
              type: "ingest",
              enabled: true,
              createdAt: new Date().toISOString(),
              beforeSheets: beforeImport.sheets,
              afterSheets: reconciled.sheets,
              beforeSources: beforeImport.sources,
              afterSources: reconciled.sources,
            },
            {
              id: cryptoRandomId(),
              label: "Reconciled receipts, cards and bank debits within ±3 days",
              type: "reconciliation",
              enabled: true,
              createdAt: new Date().toISOString(),
              beforeSnapshot: beforeFlagged,
              afterSnapshot: afterFlagged,
              beforeDiscrepancies: beforeReconcile.discrepancies,
              afterDiscrepancies: reconciled.discrepancies,
            },
          ],
        };
        dispatch({
          type: "load",
          workspace: {
            ...next,
            ...(lastSheetId ? { activeSheetId: lastSheetId } : {}),
          },
        });
        setView("workbook");
        toast.success(`${imported} file${imported === 1 ? "" : "s"} imported`, {
          description: "Parsed, repaired and mapped into your ledger.",
        });
      }
      if (failed > 0) {
        toast.error(`${failed} file${failed === 1 ? "" : "s"} could not be imported`, {
          description: "Check the format and try again.",
        });
      }
      setImporting(false);
    },
    [dispatch, workspace],
  );

  const applyCommand = useCallback(
    (prompt: string) => {
      const result = applyNaturalLanguageCommand(workspace, prompt);
      dispatch({ type: "load", workspace: result.workspace });
      setView("workbook");
      toast.success(result.message);
    },
    [dispatch, workspace],
  );

  const openImport = useCallback(() => fileInputRef.current?.click(), []);

  const handleExport = useCallback(() => {
    const safeName = workspace.name.replace(/[^\w-]+/g, "_").replace(/^_+|_+$/g, "");
    void toast.promise(downloadWorkbook(workspace, `${safeName || "Kestrel"}_Workbook.xlsx`), {
      loading: "Preparing formula-intact workbook…",
      success: "Workbook exported",
      error: "Export failed",
    });
  }, [workspace]);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    if (e.dataTransfer.files.length) void handleUpload(e.dataTransfer.files);
  }

  return (
    <div
      className="relative flex min-h-screen flex-col"
      onDragEnter={(e) => {
        if (!e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        dragDepth.current += 1;
        setDragging(true);
      }}
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
      }}
      onDragLeave={(e) => {
        if (!e.dataTransfer.types.includes("Files")) return;
        dragDepth.current = Math.max(0, dragDepth.current - 1);
        if (dragDepth.current === 0) setDragging(false);
      }}
      onDrop={handleDrop}
      onDragEnd={() => {
        dragDepth.current = 0;
        setDragging(false);
      }}
    >
      <CommandHeader
        view={view}
        onView={setView}
        whiteLabel={workspace.whiteLabel}
        onWhiteLabel={setWhiteLabel}
        onSnapReceipt={() => setCameraOpen(true)}
        onImport={openImport}
        onScenario={(id) => {
          const s = findScenario(id);
          if (s) {
            loadScenario(s.workspace);
            setView("overview");
          }
        }}
        onNewEmpty={() => {
          newEmptyWorkspace();
          setView("overview");
        }}
        onPartners={() => setPartnersOpen(true)}
        onExport={handleExport}
        scenarioId={workspace.scenarioId}
      />

      <main
        className={cn(
          "mx-auto w-full max-w-[1800px] flex-1 px-3 pt-4 sm:px-5",
          view === "workbook" ? "pb-3 lg:overflow-hidden" : "pb-6",
        )}
      >
        {view === "overview" && (
          <WorkspaceOverview
            workspace={workspace}
            onOpenWorkbook={() => setView("workbook")}
            onOpenSources={() => setView("sources")}
            onImport={openImport}
            onScan={() => setCameraOpen(true)}
            onExport={handleExport}
            onCommand={applyCommand}
            onToggleStep={(id) => dispatch({ type: "toggleStep", id })}
          />
        )}

        {view === "sources" && (
          <SourcesView
            workspace={workspace}
            onImport={openImport}
            onOpenWorkbook={() => setView("workbook")}
            onToggleStep={(id) => dispatch({ type: "toggleStep", id })}
          />
        )}

        {view === "workbook" && (
          <div className="flex min-h-0 gap-4 lg:h-[calc(100dvh-112px)] lg:min-h-[660px]">
            <div className="hidden shrink-0 lg:block">
              <LeftRail
                workspace={workspace}
                onUpload={(files) => void handleUpload(files)}
                onCamera={() => setCameraOpen(true)}
                onToggleStep={(id) => dispatch({ type: "toggleStep", id })}
                collapsed={leftCollapsed}
                onToggleCollapse={() => setLeftCollapsed((v) => !v)}
              />
            </div>

            <div className="grid min-h-0 flex-1 grid-cols-12 gap-4">
              <div className="col-span-12 min-h-[420px] lg:col-span-5 lg:min-h-0 xl:col-span-4">
                <SourceViewer workspace={workspace} />
              </div>
              <div className="col-span-12 flex min-h-[640px] flex-col lg:col-span-7 lg:min-h-0 xl:col-span-8">
                <BookkeepingGrid
                  sheet={activeSheet}
                  sheets={workspace.sheets}
                  activeTab={workspace.activeTab}
                  onTab={(t: WorkspaceTab) => dispatch({ type: "setTab", tab: t })}
                  statusFilter={workspace.statusFilter}
                  onFilter={(f: StatusFilter) => dispatch({ type: "setFilter", filter: f })}
                  selected={(() => {
                    const sel = workspace.selectedCell;
                    return sel && activeSheet && sel.sheetId === activeSheet.id
                      ? { row: sel.row, col: sel.col, sheetId: activeSheet.id }
                      : undefined;
                  })()}
                  onSelect={(row, col) =>
                    dispatch({ type: "selectCell", sheetId: activeSheet!.id, row, col })
                  }
                  onEdit={(row, col, raw) =>
                    dispatch({ type: "editCell", sheetId: activeSheet!.id, row, col, raw })
                  }
                  flaggedCount={workspace.discrepancies.length}
                />
                <CommandBar onCommand={applyCommand} />
              </div>
            </div>
          </div>
        )}
      </main>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".xlsx,.xls,.csv,.pdf,.png,.jpg,.jpeg,image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) void handleUpload(e.target.files);
          e.target.value = "";
        }}
      />

      {dragging && (
        <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-[oklch(0.1_0.02_275/76%)] p-6 backdrop-blur-md">
          <div className="flex w-full max-w-xl flex-col items-center rounded-[2rem] border-2 border-dashed border-mint/50 bg-mint/[0.06] p-12 text-center shadow-[0_0_100px_-30px_oklch(0.86_0.16_166/50%)]">
            <div className="grid size-16 place-items-center rounded-3xl bg-mint/15 text-mint ring-1 ring-inset ring-mint/25">
              <UploadCloud className="size-7" />
            </div>
            <h2 className="display mt-5 text-3xl font-semibold">Drop it. We will organise it.</h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Excel, CSV, PDF or receipt photos. Multi-file import is supported.
            </p>
          </div>
        </div>
      )}

      {importing && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-full border border-white/12 bg-[oklch(0.18_0.018_275/92%)] px-4 py-2.5 text-xs shadow-2xl backdrop-blur-xl">
          <Loader2 className="size-4 animate-spin text-mint" />
          Parsing and mapping files…
        </div>
      )}

      <ReceiptCameraModal
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        workspaceId={workspace.id}
        onCaptured={(extraction, imageUrl) => {
          dispatch({ type: "addReceipt", extraction, imageUrl });
          setCameraOpen(false);
          setView("workbook");
          toast.success("Receipt captured", {
            description: `${extraction.merchantName} · AED ${extraction.grossAmount.toFixed(2)}`,
          });
        }}
      />
      <ForEngineeringPartnersModal open={partnersOpen} onClose={() => setPartnersOpen(false)} />
    </div>
  );
}
