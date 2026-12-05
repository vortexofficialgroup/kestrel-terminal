import { useCallback, useState } from "react";
import { useWorkspace } from "@/components/workspace/WorkspaceContext";
import { CommandHeader } from "@/components/workspace/CommandHeader";
import { LeftRail } from "@/components/workspace/LeftRail";
import { SourceViewer } from "@/components/workspace/SourceViewer";
import { BookkeepingGrid } from "@/components/workspace/BookkeepingGrid";
import { CommandBar } from "@/components/workspace/CommandBar";
import { ReceiptCameraModal } from "@/components/ReceiptCameraModal";
import { ForEngineeringPartnersModal } from "@/components/workspace/ForEngineeringPartnersModal";
import { readWorkbook } from "@/lib/excelParser";
import { renderPdfPages } from "@/lib/pdfRenderer";
import {
  extractReceiptImage,
  fileToBase64,
  appendReceiptToWorkspace,
} from "@/lib/receiptBookkeeper";
import { downloadWorkbook } from "@/lib/excelExporter";
import { applyNaturalLanguageCommand } from "@/lib/nlCommand";
import { findScenario } from "@/lib/demoScenarios";
import type { StatusFilter, WorkspaceTab } from "@/lib/workspace";

export function Workspace({ initialPartners = false }: { initialPartners?: boolean }) {
  const { workspace, dispatch, loadScenario, newEmptyWorkspace, setWhiteLabel } = useWorkspace();
  const [cameraOpen, setCameraOpen] = useState(false);
  const [partnersOpen, setPartnersOpen] = useState(initialPartners);
  const [leftCollapsed, setLeftCollapsed] = useState(false);

  const activeSheet =
    workspace.sheets.find((s) => s.id === workspace.activeSheetId) ?? workspace.sheets[0];

  const handleUpload = useCallback(
    async (files: FileList) => {
      const list = Array.from(files);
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
            dispatch({
              type: "load",
              workspace: {
                ...workspace,
                sources: [...workspace.sources, source],
                sheets: [...workspace.sheets, ...cleaned],
              },
            });
          } else if (name.endsWith(".pdf")) {
            const url = URL.createObjectURL(file);
            let pageCount = 1;
            try {
              pageCount = (await renderPdfPages(url, 1, 0.3)).length || 1;
            } catch {
              pageCount = 1;
            }
            // get full page count via pdfjs
            try {
              const pdfjs = await import("pdfjs-dist");
              const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
              pageCount = doc.numPages;
            } catch {
              /* keep */
            }
            dispatch({
              type: "load",
              workspace: {
                ...workspace,
                sources: [
                  ...workspace.sources,
                  {
                    id: `pdf-${Date.now()}`,
                    name: file.name,
                    kind: "pdf",
                    addedAt: new Date().toISOString(),
                    pdfUrl: url,
                    pageCount,
                  },
                ],
              },
            });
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
            dispatch({ type: "addReceipt", extraction, imageUrl: url });
          }
        } catch (e) {
          console.error("upload failed", e);
        }
      }
    },
    [dispatch, workspace],
  );

  const applyCommand = useCallback(
    (prompt: string) => {
      const result = applyNaturalLanguageCommand(workspace, prompt);
      dispatch({ type: "load", workspace: result.workspace });
    },
    [dispatch, workspace],
  );

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <CommandHeader
        whiteLabel={workspace.whiteLabel}
        onWhiteLabel={(v) => setWhiteLabel(v)}
        onSnapReceipt={() => setCameraOpen(true)}
        onScenario={(id) => {
          const s = findScenario(id);
          if (s) loadScenario(s.workspace);
        }}
        onNewEmpty={() => newEmptyWorkspace()}
        onPartners={() => setPartnersOpen(true)}
        onExport={() => void downloadWorkbook(workspace)}
        scenarioId={workspace.scenarioId}
      />

      <div className="flex min-h-0 flex-1">
        <LeftRail
          workspace={workspace}
          onUpload={(files) => void handleUpload(files)}
          onCamera={() => setCameraOpen(true)}
          onToggleStep={(id) => dispatch({ type: "toggleStep", id })}
          collapsed={leftCollapsed}
          onToggleCollapse={() => setLeftCollapsed((v) => !v)}
        />

        {/* Zone 2 + Zone 3 */}
        <div className="flex min-h-0 flex-1">
          <div className="min-h-0 w-[38%] shrink-0">
            <SourceViewer workspace={workspace} />
          </div>
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1">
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
            </div>
            <CommandBar onCommand={applyCommand} />
          </div>
        </div>
      </div>

      <ReceiptCameraModal
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        workspaceId={workspace.id}
        onCaptured={(extraction, imageUrl) => {
          dispatch({ type: "addReceipt", extraction, imageUrl });
          setCameraOpen(false);
        }}
      />
      <ForEngineeringPartnersModal open={partnersOpen} onClose={() => setPartnersOpen(false)} />
    </div>
  );
}

void appendReceiptToWorkspace;
