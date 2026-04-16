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
  const items = Array.isArray(block.content) ? block.content : [];

  const updateItem = (index: number, value: string) => {
    const newItems = [...items];
    newItems[index] = value;
    onBlockUpdate({ ...block, content: newItems });
  };

  const addItem = () => {
    onBlockUpdate({ ...block, content: [...items, ""] });
  };

  const removeItem = (index: number) => {
    const newItems = items.filter((_, i) => i !== index);
    onBlockUpdate({ ...block, content: newItems });
  };

  return (
    <div className="space-y-4">
      <Label className="font-semibold required">List Items</Label>
      <div className="space-y-2">
        {items.map((item, index) => (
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
              disabled={items.length <= 1}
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
