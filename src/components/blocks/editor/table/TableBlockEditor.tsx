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

const TableBlockEditor: React.FC<TableBlockEditorProps> = ({
  block,
  onBlockUpdate,
}) => {
  const content = block.content || {
    hasHeader: true,
    columns: ["Column 1", "Column 2"],
    rows: [["", ""]],
  };

  const handleUpdate = (newContent: any) => {
    onBlockUpdate({
      ...block,
      content: { ...content, ...newContent },
    });
  };

  const addRow = () => {
    const newRow = new Array(content.columns.length).fill("");
    handleUpdate({ rows: [...content.rows, newRow] });
  };

  const removeRow = (index: number) => {
    if (content.rows.length <= 1) return;
    const newRows = content.rows.filter((_: any, i: number) => i !== index);
    handleUpdate({ rows: newRows });
  };

  const addColumn = () => {
    if (content.columns.length >= 5) return;
    const newColumns = [...content.columns, `Column ${content.columns.length + 1}`];
    const newRows = content.rows.map((row: string[]) => [...row, ""]);
    handleUpdate({ columns: newColumns, rows: newRows });
  };

  const removeColumn = (index: number) => {
    if (content.columns.length <= 1) return;
    const newColumns = content.columns.filter((_: any, i: number) => i !== index);
    const newRows = content.rows.map((row: string[]) =>
      row.filter((_: any, i: number) => i !== index)
    );
    handleUpdate({ columns: newColumns, rows: newRows });
  };

  const updateCell = (rowIndex: number, colIndex: number, value: string) => {
    const newRows = [...content.rows];
    newRows[rowIndex] = [...newRows[rowIndex]];
    newRows[rowIndex][colIndex] = value;
    handleUpdate({ rows: newRows });
  };

  const updateHeader = (colIndex: number, value: string) => {
    const newColumns = [...content.columns];
    newColumns[colIndex] = value;
    handleUpdate({ columns: newColumns });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between pb-2 border-b">
        <div className="flex items-center gap-4">
          <div className="flex items-center space-x-2">
            <Switch
              id="header-toggle"
              checked={content.hasHeader}
              onCheckedChange={(val) => handleUpdate({ hasHeader: val })}
            />
            <Label htmlFor="header-toggle">Show Header Row</Label>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={addColumn}
            disabled={content.columns.length >= 5}
            className="h-8"
          >
            <Plus className="mr-1 h-3 w-3" /> Add Column
          </Button>
          <Button variant="outline" size="sm" onClick={addRow} className="h-8">
            <Plus className="mr-1 h-3 w-3" /> Add Row
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-md border bg-background">
        <table className="w-full border-collapse min-w-[600px]">
          <thead>
            {content.hasHeader && (
              <tr className="bg-muted/50 border-b">
                {content.columns.map((col: string, i: number) => (
                  <th key={i} className="p-2 border-r last:border-r-0">
                    <div className="flex items-center gap-1 group">
                      <Input
                        value={col}
                        onChange={(e) => updateHeader(i, e.target.value)}
                        className="h-8 text-xs font-bold bg-transparent border-none focus-visible:ring-1 focus-visible:ring-primary"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-destructive"
                        onClick={() => removeColumn(i)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </th>
                ))}
              </tr>
            )}
            {!content.hasHeader && (
              <tr className="bg-muted/20 border-b">
                {content.columns.map((_: any, i: number) => (
                  <th key={i} className="p-1 border-r last:border-r-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-full text-destructive"
                      onClick={() => removeColumn(i)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </th>
                ))}
              </tr>
            )}
          </thead>
          <tbody>
            {content.rows.map((row: string[], rowIndex: number) => (
              <tr key={rowIndex} className="border-b last:border-b-0 hover:bg-muted/5">
                {row.map((cell: string, colIndex: number) => (
                  <td key={colIndex} className="p-2 border-r last:border-r-0">
                    <Input
                      value={cell}
                      onChange={(e) => updateCell(rowIndex, colIndex, e.target.value)}
                      className="h-9 text-sm bg-transparent border-none focus-visible:ring-1 focus-visible:ring-primary"
                    />
                  </td>
                ))}
                <td className="w-10 p-2 text-center">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive"
                    onClick={() => removeRow(rowIndex)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {content.columns.length >= 5 && (
        <p className="text-xs text-muted-foreground italic">
          Maximum limit of 5 columns reached.
        </p>
      )}
    </div>
  );
};

export default TableBlockEditor;
