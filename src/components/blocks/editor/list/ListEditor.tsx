import React from "react";
import { Block } from "@/types/course";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, GripVertical } from "lucide-react";

interface ListEditorProps {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
}

const ListEditor: React.FC<ListEditorProps> = ({ block, onBlockUpdate }) => {
  const listTypeFromBlock =
    block.type === "checkbox-list"
      ? "checkbox"
      : block.type === "number-list"
        ? "number"
        : "bullet";

  const currentItems = Array.isArray(block.content)
    ? block.content
    : Array.isArray(block.content?.items)
      ? block.content.items
      : [];

  const updateList = (items: string[]) => {
    const hasObjectShape =
      block.content && typeof block.content === "object" && !Array.isArray(block.content);
    if (hasObjectShape) {
      onBlockUpdate({
        ...block,
        content: {
          ...block.content,
          listType: block.content?.listType || listTypeFromBlock,
          items,
        },
      });
      return;
    }
    onBlockUpdate({ ...block, content: items });
  };

  const updateItem = (index: number, value: string) => {
    const newItems = [...currentItems];
    newItems[index] = value;
    updateList(newItems);
  };

  const addItem = () => {
    updateList([...currentItems, ""]);
  };

  const removeItem = (index: number) => {
    const newItems = currentItems.filter((_: string, i: number) => i !== index);
    updateList(newItems);
  };

  return (
    <div className="space-y-4">
      <Label className="font-semibold required">List Items</Label>
      <div className="space-y-2">
        {currentItems.map((item: string, index: number) => (
          <div key={index} className="flex gap-2 items-center">
            <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
            <Input
              value={item}
              onChange={(e) => updateItem(index, e.target.value)}
              placeholder={`Item ${index + 1}`}
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => removeItem(index)}
              disabled={currentItems.length <= 1}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))}
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={addItem}
        className="w-full mt-2"
      >
        <Plus className="mr-2 h-4 w-4" />
        Add Item
      </Button>
    </div>
  );
};

export default ListEditor;
