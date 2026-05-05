import React from "react";
import { Block } from "@/types/course";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Trash2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  MoreHorizontal,
  ChevronDown,
  Settings2,
  Check,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface TableBlockEditorProps {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
}

interface TableCell {
  content: string;
  hAlign: "left" | "center" | "right" | "justify";
  vAlign: "top" | "middle" | "bottom";
}

interface TableConfig {
  hasHeaderRow: boolean;
  hasHeaderColumn: boolean;
  bordered: boolean;
}

interface TableContent {
  rows: number;
  columns: number;
  data: TableCell[][];
  config: TableConfig;
}

const TableBlockEditor: React.FC<TableBlockEditorProps> = ({
  block,
  onBlockUpdate,
}) => {
  const [activeCol, setActiveCol] = React.useState<number | null>(null);

  // Migration logic and Initialization
  const content: TableContent = React.useMemo(() => {
    let raw = block.content;

    if (typeof raw === 'string') {
      try {
        raw = JSON.parse(raw);
      } catch (e) {
        console.error("Failed to parse table content in editor:", e);
      }
    }

    if (raw?.data && Array.isArray(raw.data) && raw.config) {
      return {
        rows: raw.rows || raw.data.length,
        columns: raw.columns || (raw.data[0]?.length || 0),
        data: raw.data,
        config: {
          hasHeaderRow: raw.config.hasHeaderRow ?? true,
          hasHeaderColumn: raw.config.hasHeaderColumn ?? false,
          bordered: raw.config.bordered ?? true,
        }
      };
    }

    // Migrate from old format
    if (raw?.rows && Array.isArray(raw.rows)) {
      const oldRows = raw.rows as any[][];
      const oldHasHeader = !!raw.hasHeader;
      const oldColumns = (raw.columns || []) as string[];

      let newData: TableCell[][] = oldRows.map(row =>
        row.map(cell => {
          if (typeof cell === 'string') return { content: cell, hAlign: "left", vAlign: "middle" };
          return {
            content: cell?.content || "",
            hAlign: cell?.hAlign || "left",
            vAlign: cell?.vAlign || "middle"
          };
        })
      );

      if (oldHasHeader && oldColumns.length > 0) {
        const headerRow: TableCell[] = oldColumns.map(col => ({
          content: col,
          hAlign: "left",
          vAlign: "middle"
        }));
        newData = [headerRow, ...newData];
      }

      return {
        rows: newData.length,
        columns: newData[0]?.length || 0,
        data: newData,
        config: {
          hasHeaderRow: oldHasHeader,
          hasHeaderColumn: false,
          bordered: true,
        }
      };
    }

    // Default state
    const defaultData = Array(3).fill(0).map(() =>
      Array(3).fill(0).map(() => ({ content: "", hAlign: "left", vAlign: "middle" } as TableCell))
    );

    return {
      rows: 3,
      columns: 3,
      data: defaultData,
      config: {
        hasHeaderRow: true,
        hasHeaderColumn: false,
        bordered: true,
      }
    };
  }, [block.content]);

  const handleUpdate = (updates: Partial<TableContent>) => {
    const nextContent = { ...content, ...updates };
    nextContent.rows = nextContent.data.length;
    nextContent.columns = nextContent.data[0]?.length || 0;

    onBlockUpdate({
      ...block,
      content: nextContent,
    });
  };

  const updateConfig = (configUpdates: Partial<TableConfig>) => {
    handleUpdate({
      config: { ...content.config, ...configUpdates }
    });
  };

  const addRow = (index?: number) => {
    const colCount = content.columns || 3;
    const newRow: TableCell[] = Array(colCount).fill(0).map(() => ({
      content: "", hAlign: "left", vAlign: "middle"
    }));

    const newData = [...content.data];
    if (typeof index === 'number') {
      newData.splice(index + 1, 0, newRow);
    } else {
      newData.push(newRow);
    }
    handleUpdate({ data: newData });
  };

  const removeRow = (index: number) => {
    if (content.data.length <= 1) return;
    const newData = content.data.filter((_, i) => i !== index);
    handleUpdate({ data: newData });
  };

  const addColumn = (index?: number) => {
    if (content.columns >= 5) return;

    const newData = content.data.map((row) => {
      const newCell: TableCell = { content: "", hAlign: "left", vAlign: "middle" };
      const newRow = [...row];
      if (typeof index === 'number') {
        newRow.splice(index + 1, 0, newCell);
      } else {
        newRow.push(newCell);
      }
      return newRow;
    });
    handleUpdate({ data: newData });
  };

  const removeColumn = (index: number) => {
    if (content.columns <= 1) return;
    const newData = content.data.map((row) =>
      row.filter((_, i) => i !== index)
    );
    handleUpdate({ data: newData });
  };

  const updateCell = (rowIndex: number, colIndex: number, updates: Partial<TableCell>) => {
    const newData = [...content.data];
    newData[rowIndex] = [...newData[rowIndex]];
    newData[rowIndex][colIndex] = { ...newData[rowIndex][colIndex], ...updates };
    handleUpdate({ data: newData });
  };

  return (
    <div className="space-y-6">
      {/* Table Toolbar */}
      <div className="flex items-center justify-between pb-4 border-b">
        <div className="flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-9 gap-2 font-semibold text-primary border-primary/20 bg-primary/5 hover:bg-primary/10" aria-label="Table options">
                <Settings2 className="h-4 w-4" />
                Table options
                <ChevronDown className="h-3 w-3 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              <DropdownMenuLabel>Settings</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => updateConfig({ hasHeaderRow: !content.config.hasHeaderRow })} className="justify-between">
                Header row
                {content.config.hasHeaderRow && <Check className="h-4 w-4 text-primary" />}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => updateConfig({ hasHeaderColumn: !content.config.hasHeaderColumn })} className="justify-between">
                Header column
                {content.config.hasHeaderColumn && <Check className="h-4 w-4 text-primary" />}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => updateConfig({ bordered: !content.config.bordered })} className="justify-between">
                Bordered
                {content.config.bordered && <Check className="h-4 w-4 text-primary" />}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="relative group/table-container">
        {/* Scrollable Table Wrapper */}
        <div className={cn(
          "overflow-x-auto rounded-xl bg-background transition-all",
          content.config.bordered ? "border shadow-sm" : ""
        )}>
          <table className={cn(
            "w-full border-collapse min-w-[600px] table-fixed",
            content.config.bordered ? "" : "[&_td]:border-transparent [&_th]:border-transparent"
          )} aria-label="Table editor">
            <thead>
              <tr className="bg-muted/30">
                <th className="w-8 border-b border-r bg-muted/10" aria-label="Row actions header" />
                {Array(content.columns).fill(0).map((_, colIndex) => (
                  <th key={colIndex} scope="col" className="relative group/col-header h-10 border-b border-r last:border-r-0 px-4" aria-label={`Column ${colIndex + 1} actions`}>
                    <div className={cn(
                      "flex items-center justify-center transition-opacity",
                      activeCol === colIndex ? "opacity-100" : "opacity-0 group-hover/col-header:opacity-100"
                    )}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-6 w-6 rounded-md hover:bg-muted-foreground/10" aria-label="Column actions">
                            <MoreHorizontal className="h-3 w-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onClick={() => addColumn(colIndex)}>Add column right</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => addColumn(colIndex - 1)}>Add column left</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => removeColumn(colIndex)} className="text-destructive" disabled={content.columns <= 1}>Delete column</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {content.data.map((row: TableCell[], rowIndex: number) => {
                const isHeaderRow = content.config.hasHeaderRow && rowIndex === 0;
                return (
                  <tr
                    key={rowIndex}
                    className={cn(
                      "group/row border-b last:border-b-0 hover:bg-muted/5 transition-colors",
                      isHeaderRow ? "bg-muted/40 font-bold" : ""
                    )}
                  >
                    {/* Row Action Handle (on the left) */}
                    <td className="w-8 border-r bg-muted/10 text-center relative group/row-action" aria-label={`Row ${rowIndex + 1} actions`}>
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/row:opacity-100 group-focus-within/row:opacity-100 transition-opacity">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground" aria-label="Row actions">
                              <ChevronDown className="h-3 w-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start">
                            <DropdownMenuItem onClick={() => addRow(rowIndex)}>Add row below</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => addRow(rowIndex - 1)}>Add row above</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => removeRow(rowIndex)} className="text-destructive" disabled={content.data.length <= 1}>Delete row</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>

                    {row.map((cell: TableCell, colIndex: number) => {
                      const isHeaderCol = content.config.hasHeaderColumn && colIndex === 0;
                      return (
                        <td
                          key={colIndex}
                          className={cn(
                            "p-0 border-r last:border-r-0 relative group/cell",
                            cell.vAlign === 'middle' ? 'align-middle' : cell.vAlign === 'bottom' ? 'align-bottom' : 'align-top',
                            isHeaderCol && !isHeaderRow ? "bg-muted/10 font-semibold" : ""
                          )}
                        >
                          <textarea
                            id={`cell-${rowIndex}-${colIndex}`}
                            value={cell.content}
                            onChange={(e) => updateCell(rowIndex, colIndex, { content: e.target.value })}
                            onMouseEnter={() => setActiveCol(colIndex)}
                            onMouseLeave={() => setActiveCol(null)}
                            onFocus={() => setActiveCol(colIndex)}
                            onBlur={() => setActiveCol(null)}
                            onKeyDown={(e) => {
                              if (e.key === 'Tab') {
                                const isShift = e.shiftKey;
                                let targetRow = rowIndex;
                                let targetCol = isShift ? colIndex - 1 : colIndex + 1;

                                if (targetCol >= content.columns) {
                                  targetCol = 0;
                                  targetRow++;
                                } else if (targetCol < 0) {
                                  targetCol = content.columns - 1;
                                  targetRow--;
                                }

                                if (targetRow >= 0 && targetRow < content.rows) {
                                  e.preventDefault();
                                  const nextId = `cell-${targetRow}-${targetCol}`;
                                  document.getElementById(nextId)?.focus();
                                }
                              }
                            }}
                            aria-label={`Cell Row ${rowIndex + 1}, Column ${colIndex + 1}`}
                            className={cn(
                              "w-full h-full min-h-[50px] p-3 text-sm bg-transparent border-none focus:outline-none focus:ring-0 resize-none transition-all",
                              cell.hAlign === 'center' ? 'text-center' : cell.hAlign === 'right' ? 'text-right' : 'text-left',
                              isHeaderRow ? "text-primary uppercase tracking-wider text-xs" : ""
                            )}
                            placeholder={isHeaderRow ? "Header" : "Type"}
                          />

                          {/* Cell Alignment Toolbar - Appears on Hover or Focus */}
                          <div className="absolute top-1 right-1 flex items-center bg-white/90 backdrop-blur-sm border border-primary/10 rounded-lg p-0.5 opacity-0 group-hover/cell:opacity-100 group-focus-within/cell:opacity-100 focus-within:opacity-100 transition-opacity z-20 shadow-sm scale-90 origin-top-right">
                            {(['left', 'center', 'right'] as const).map((align) => {
                              const isSelected = cell.hAlign === align;
                              return (
                                <Button
                                  key={align}
                                  variant="ghost"
                                  size="icon"
                                  className={cn(
                                    "h-7 w-7 rounded-md transition-all",
                                    isSelected ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted/50"
                                  )}
                                  onClick={() => updateCell(rowIndex, colIndex, { hAlign: align })}
                                  aria-label={`Align ${align}`}
                                  tabIndex={-1}
                                >
                                  {align === 'left' ? <AlignLeft className="h-4 w-4" /> :
                                    align === 'right' ? <AlignRight className="h-4 w-4" /> :
                                      <AlignCenter className="h-4 w-4" />}
                                </Button>
                              );
                            })}

                            <div className="w-[1px] h-4 bg-border mx-1" />

                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-7 w-7 rounded-md text-muted-foreground hover:bg-muted/50" aria-label="Row options">
                                  <ChevronDown className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Row Options</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => addRow(rowIndex)}>Add row below</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => addRow(rowIndex - 1)}>Add row above</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => removeRow(rowIndex)} className="text-destructive" disabled={content.data.length <= 1}>Delete row</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>

                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-7 w-7 rounded-md text-muted-foreground hover:bg-muted/50" aria-label="Column options">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Column Options</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => addColumn(colIndex)}>Add column right</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => addColumn(colIndex - 1)}>Add column left</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => removeColumn(colIndex)} className="text-destructive" disabled={content.columns <= 1}>Delete column</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Add Column Button (Side) */}
          {content.columns < 5 && (
            <div className="absolute top-0 bottom-0 -right-3 w-8 flex items-center justify-center opacity-0 group-hover/table-container:opacity-100 transition-opacity">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => addColumn()}
                      className="h-8 w-8 rounded-full border-primary/20 bg-background shadow-md text-primary hover:bg-primary/10"
                      aria-label="Add Column"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Add Column</TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          )}

          {/* Add Row Button (Bottom) */}
          <div className="absolute -bottom-3 left-0 w-full flex items-center justify-center opacity-0 group-hover/table-container:opacity-100 transition-opacity">

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => addRow()}
                    className="h-8 w-8 rounded-full border-primary/20 bg-background shadow-md text-primary hover:bg-primary/10"
                    aria-label="Add Row"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Add Row</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      </div>


      {content.columns >= 5 && <div className="flex items-center gap-4 text-[11px] text-muted-foreground bg-muted/20 p-3 rounded-lg border border-dashed">
        <span className="text-amber-600 font-semibold">• Max columns reached.</span>
      </div>}
    </div>
  );
};

export default TableBlockEditor;
