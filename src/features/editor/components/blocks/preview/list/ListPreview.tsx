import React, { memo } from "react";
import DOMPurify from "dompurify";
import { Block } from "@/types/course";
import { cn } from "@/lib/utils";
import { normalizeListItems } from "../utils";

interface ListPreviewProps {
  block: Block;
}

export const ListPreview = memo(({ block }: ListPreviewProps) => {
  const { type, content, id } = block;

  if (type === "TABLE" || type === "table") {
    return <TablePreview content={content} />;
  }

  const items = normalizeListItems(content);
  const normalizedListType = String((content as any)?.listType || "").toLowerCase();
  const renderMode =
    type === "checkbox-list" || type === "CHECKBOX_LIST"
      ? "checkbox"
      : type === "number-list" || type === "NUMBERED_LIST"
        ? "number"
        : type === "bulleted-list" || type === "BULLETED_LIST"
          ? "bullet"
          : normalizedListType === "checkbox"
            ? "checkbox"
            : normalizedListType === "number" || normalizedListType === "numbered"
              ? "number"
              : "bullet";

  return (
    <div className="space-y-1.5">
      <p className="font-semibold text-primary/70 uppercase text-[10px]">
        {renderMode === "checkbox" ? "Checkbox list" : renderMode === "number" ? "Number list" : "Bulleted list"}
      </p>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">No list items</p>
      ) : (
        <>
          {renderMode === "checkbox" ? (
            <div className="space-y-1">
              {items.slice(0, 3).map((item, index) => (
                <div key={`${id}-list-preview-${index}`} className="flex items-start gap-2">
                  <span className="mt-1 inline-block h-3 w-3 rounded-sm border border-muted-foreground/50 shrink-0" />
                  <div
                    className="prose prose-xs max-w-none text-muted-foreground break-words line-clamp-3"
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(item) }}
                  />
                </div>
              ))}
            </div>
          ) : renderMode === "number" ? (
            <ol className="list-decimal pl-4 space-y-1">
              {items.slice(0, 3).map((item, index) => (
                <li
                  key={`${id}-list-preview-${index}`}
                  className="prose prose-xs max-w-none text-muted-foreground break-words line-clamp-3"
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(item) }}
                />
              ))}
            </ol>
          ) : (
            <ul className="list-disc pl-4 space-y-1">
              {items.slice(0, 3).map((item, index) => (
                <li
                  key={`${id}-list-preview-${index}`}
                  className="prose prose-xs max-w-none text-muted-foreground break-words line-clamp-3"
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(item) }}
                />
              ))}
            </ul>
          )}
          {items.length > 3 && (
            <p className="text-xs text-muted-foreground">+{items.length - 3} more item(s)</p>
          )}
        </>
      )}
    </div>
  );
});

ListPreview.displayName = "ListPreview";

function TablePreview({ content }: { content: any }) {
  let tableData: any[][] = [];
  let headerRow: any[] | null = null;
  let hasHeaderRow = false;
  let hasHeaderColumn = false;
  let bordered = true;

  if (content?.data && Array.isArray(content.data)) {
    hasHeaderRow = !!content.config?.hasHeaderRow;
    hasHeaderColumn = !!content.config?.hasHeaderColumn;
    bordered = content.config?.bordered !== false;

    if (hasHeaderRow) {
      headerRow = content.data[0];
      tableData = content.data.slice(1);
    } else {
      tableData = content.data;
    }
  } else {
    hasHeaderRow = !!content?.hasHeader;
    tableData = Array.isArray(content?.rows) ? content.rows : [];
    if (hasHeaderRow && Array.isArray(content?.columns)) {
      headerRow = content.columns;
    }
  }

  return (
    <div className={cn(
      "w-full overflow-hidden rounded-xl bg-background my-6 shadow-md transition-all",
      bordered ? "border border-slate-200" : ""
    )}>
      <table className="w-full border-collapse min-w-[600px] text-sm table-fixed" aria-label="Data Table">
        {hasHeaderRow && headerRow && (
          <thead>
            <tr className="bg-slate-50/50">
              {headerRow.map((cell: any, i: number) => {
                const cellContent = typeof cell === 'string' ? cell : (cell?.content || "");
                const hAlign = typeof cell === 'object' ? (cell?.hAlign || "center") : "center";
                return (
                  <th key={i} scope="col" className={cn(
                    "p-3 font-bold text-primary uppercase tracking-wider text-xs",
                    bordered && "border border-slate-200",
                    hAlign === 'center' ? 'text-center' : hAlign === 'right' ? 'text-right' : 'text-left'
                  )}
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(cellContent) }}
                  />
                );
              })}
            </tr>
          </thead>
        )}
        <tbody>
          {tableData.map((row: any[], rowIndex: number) => (
            <tr key={rowIndex} className="hover:bg-slate-50/30 transition-colors">
              {row.map((cell: any, colIndex: number) => {
                const isObj = cell && typeof cell === 'object';
                const cellContent = isObj ? (cell.content || "") : (cell || "");
                const hAlign = isObj ? (cell.hAlign || "left") : "left";
                const vAlign = isObj ? (cell.vAlign || "middle") : "middle";
                const isHeaderCol = hasHeaderColumn && colIndex === 0;

                const CellTag = isHeaderCol ? "th" : "td";
                return (
                  <CellTag
                    key={colIndex}
                    scope={isHeaderCol ? "row" : undefined}
                    className={cn(
                      "p-3 break-words min-h-[40px]",
                      bordered && "border border-slate-200",
                      hAlign === 'center' ? 'text-center' : hAlign === 'right' ? 'text-right' : 'text-left',
                      vAlign === 'bottom' ? 'align-bottom' : vAlign === 'top' ? 'align-top' : 'align-middle',
                      isHeaderCol ? "bg-slate-50/50 font-bold text-slate-900" : "text-slate-700"
                    )}
                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(cellContent) }}
                  />
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
