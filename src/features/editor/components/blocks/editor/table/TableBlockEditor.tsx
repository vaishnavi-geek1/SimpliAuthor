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
              <Button variant="outline" size="sm" className="h-9 gap-2 font-semibold text-primary border-primary/20 bg-primary/5 hover:bg-primary/10">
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
          )}>
            <thead>
              <tr className="bg-muted/30">
                <th className="w-8 border-b border-r bg-muted/10" />
                {Array(content.columns).fill(0).map((_, colIndex) => (
                  <th key={colIndex} className="relative group/col-header h-10 border-b border-r last:border-r-0 px-4">
                    <div className="flex items-center justify-center opacity-0 group-hover/col-header:opacity-100 transition-opacity">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-6 w-6 rounded-md hover:bg-muted-foreground/10">
                            <MoreHorizontal className="h-3 w-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                          <DropdownMenuItem onClick={() => addColumn(colIndex)}>Add column right</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => addColumn(colIndex - 1)}>Add column left</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => removeColumn(colIndex)} className="text-destructive">Delete column</DropdownMenuItem>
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
                    <td className="w-8 border-r bg-muted/10 text-center relative group/row-action">
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/row-action:opacity-100 transition-opacity">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-primary">
                              <ChevronDown className="h-3 w-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start">
                            <DropdownMenuItem onClick={() => addRow(rowIndex)}>Add row below</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => addRow(rowIndex - 1)}>Add row above</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => removeRow(rowIndex)} className="text-destructive">Delete row</DropdownMenuItem>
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
                          {/* Cell Alignment Toolbar - Appears on Hover */}
                          <div className="absolute top-1 right-1 flex items-center bg-white/90 backdrop-blur-sm border border-primary/10 rounded-lg p-0.5 opacity-0 group-hover/cell:opacity-100 transition-opacity z-20 shadow-sm scale-90 origin-top-right">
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
                                >
                                  {align === 'left' ? <ChevronLeft className="h-4 w-4" /> : 
                                   align === 'right' ? <ChevronRight className="h-4 w-4" /> : 
                                   <Settings2 className="h-4 w-4" />}
                                </Button>
                              );
                            })}
                          </div>

                          <textarea
                            value={cell.content}
                            onChange={(e) => updateCell(rowIndex, colIndex, { content: e.target.value })}
                            className={cn(
                              "w-full h-full min-h-[50px] p-3 text-sm bg-transparent border-none focus:outline-none focus:ring-0 resize-none transition-all",
                              cell.hAlign === 'center' ? 'text-center' : cell.hAlign === 'right' ? 'text-right' : 'text-left',
                              isHeaderRow ? "text-primary uppercase tracking-wider text-xs" : ""
                            )}
                            placeholder={isHeaderRow ? "Header..." : "Type..."}
                          />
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
            <div className="absolute top-0 bottom-0 -right-8 w-8 flex items-center justify-center opacity-0 group-hover/table-container:opacity-100 transition-opacity">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="icon" 
                      onClick={() => addColumn()}
                      className="h-8 w-8 rounded-full border-primary/20 bg-background shadow-md text-primary hover:bg-primary/10"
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
          <div className="flex justify-center py-1 bg-muted/10 border-t opacity-0 group-hover/table-container:opacity-100 transition-opacity">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => addRow()}
                    className="h-8 gap-2 text-xs font-medium text-muted-foreground hover:text-primary hover:bg-primary/5"
                  >
                    <Plus className="h-3 w-3" />
                    Add Row
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Add new row</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 text-[11px] text-muted-foreground bg-muted/20 p-3 rounded-lg border border-dashed">
        <div className="flex items-center gap-1.5 font-medium text-foreground/70">
          <Settings2 className="h-3.5 w-3.5" />
          Quick Tips:
        </div>
        <span>• Hover over column headers or the right-side menu to manage your table.</span>
        <span>• Use the per-cell toolbar to change text alignment.</span>
        {content.columns >= 5 && <span className="text-amber-600 font-semibold">• Max columns reached.</span>}
      </div>
    </div>
  );
};

export default TableBlockEditor;
