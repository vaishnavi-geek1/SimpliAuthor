import React from "react";
import { Block } from "@/types/course";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, ChevronLeft, ChevronRight, Settings2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";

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
    const raw = block.content;
    
    // Check if it's already in the new format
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
          hAlign: "center",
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

    // Default state for new blocks
    const defaultData = Array(5).fill(0).map(() => 
      Array(3).fill(0).map(() => ({ content: "", hAlign: "left", vAlign: "middle" } as TableCell))
    );

    return {
      rows: 5,
      columns: 3,
      data: defaultData,
      config: {
        hasHeaderRow: true,
        hasHeaderColumn: false,
        bordered: true
      }
    };
  }, [block.content]);

  const handleUpdate = (updates: Partial<TableContent>) => {
    const nextContent = { ...content, ...updates };
    // Ensure rows/columns counts are correct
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

  const addRow = () => {
    const colCount = content.columns || 3;
    const newRow: TableCell[] = Array(colCount).fill(0).map(() => ({ 
      content: "", hAlign: "left", vAlign: "middle" 
    }));
    handleUpdate({ data: [...content.data, newRow] });
  };

  const removeRow = (index: number) => {
    if (content.data.length <= 1) return;
    const newData = content.data.filter((_, i) => i !== index);
    handleUpdate({ data: newData });
  };

  const addColumn = () => {
    if (content.columns >= 5) return;
    
    const newData = content.data.map((row) => [
      ...row,
      { content: "", hAlign: "left", vAlign: "middle" } as TableCell,
    ]);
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
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center space-x-2">
            <Switch
              id="header-row-toggle"
              checked={content.config.hasHeaderRow}
              onCheckedChange={(val) => updateConfig({ hasHeaderRow: val })}
            />
            <Label htmlFor="header-row-toggle" className="text-xs font-medium whitespace-nowrap">Header Row</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              id="header-col-toggle"
              checked={content.config.hasHeaderColumn}
              onCheckedChange={(val) => updateConfig({ hasHeaderColumn: val })}
            />
            <Label htmlFor="header-col-toggle" className="text-xs font-medium whitespace-nowrap">Header Column</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              id="bordered-toggle"
              checked={content.config.bordered}
              onCheckedChange={(val) => updateConfig({ bordered: val })}
            />
            <Label htmlFor="bordered-toggle" className="text-xs font-medium whitespace-nowrap">Bordered</Label>
          </div>
        </div>
        <div className="flex gap-2 ml-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={addColumn}
            disabled={content.columns >= 5}
            className="h-8 text-xs"
          >
            <Plus className="mr-1 h-3 w-3" /> Add Column
          </Button>
          <Button variant="outline" size="sm" onClick={addRow} className="h-8 text-xs">
            <Plus className="mr-1 h-3 w-3" /> Add Row
          </Button>
        </div>
      </div>

      <div className={cn(
        "overflow-x-auto rounded-lg bg-background shadow-sm",
        content.config.bordered ? "border" : ""
      )}>
        <table className={cn(
          "w-full border-collapse min-w-[800px]",
          content.config.bordered ? "" : "[&_td]:border-transparent [&_th]:border-transparent"
        )}>
          <tbody>
            {content.data.map((row: TableCell[], rowIndex: number) => {
              const isHeaderRow = content.config.hasHeaderRow && rowIndex === 0;
              return (
                <tr 
                  key={rowIndex} 
                  className={cn(
                    "border-b last:border-b-0 hover:bg-muted/5 transition-colors",
                    isHeaderRow ? "bg-muted/30 font-bold" : ""
                  )}
                >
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
                        <div className="flex flex-col h-full min-h-[60px]">
                          {/* Alignment Toolbar */}
                          <div className="absolute top-1 right-1 flex items-center bg-background/80 backdrop-blur-sm border rounded px-1 opacity-0 group-hover/cell:opacity-100 transition-opacity z-10 scale-75 origin-top-right shadow-sm">
                            <div className="flex gap-0.5">
                              {(['left', 'center', 'right'] as const).map((align) => (
                                <Button
                                  key={align}
                                  variant="ghost"
                                  size="icon"
                                  className={cn("h-6 w-6", cell.hAlign === align && "bg-primary/10 text-primary")}
                                  onClick={() => updateCell(rowIndex, colIndex, { hAlign: align })}
                                >
                                  {align === 'left' ? <ChevronLeft className="h-3 w-3" /> : align === 'right' ? <ChevronRight className="h-3 w-3" /> : <Settings2 className="h-3 w-3" />}
                                </Button>
                              ))}
                            </div>
                          </div>

                          {/* Column Delete Button - Only on first row cells */}
                          {rowIndex === 0 && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="absolute top-1 left-1 h-6 w-6 opacity-0 group-hover/cell:opacity-100 transition-opacity text-destructive hover:bg-destructive/10 z-20"
                              onClick={() => removeColumn(colIndex)}
                              title="Delete Column"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          )}

                          <textarea
                            value={cell.content}
                            onChange={(e) => updateCell(rowIndex, colIndex, { content: e.target.value })}
                            className={cn(
                              "w-full h-full flex-1 p-3 text-sm bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-primary/30 resize-none min-h-[60px]",
                              cell.hAlign === 'center' ? 'text-center' : cell.hAlign === 'right' ? 'text-right' : 'text-left',
                              isHeaderRow ? "font-bold text-center" : ""
                            )}
                            placeholder={isHeaderRow ? "Header..." : "Type here..."}
                          />
                        </div>
                      </td>
                    );
                  })}
                  <td className="w-10 p-0 text-center bg-muted/5 border-l">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-10 w-full text-destructive hover:bg-destructive/10 rounded-none"
                      onClick={() => removeRow(rowIndex)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {content.columns >= 5 && (
        <p className="text-[10px] text-amber-600 font-medium animate-in fade-in slide-in-from-top-1">
          Maximum limit of 5 columns reached for optimal layout.
        </p>
      )}
      <p className="text-[10px] text-muted-foreground italic flex items-center gap-1">
        <Settings2 className="h-3 w-3" />
        Hover over cells to access alignment and formatting controls.
      </p>
    </div>
  );
};

export default TableBlockEditor;
