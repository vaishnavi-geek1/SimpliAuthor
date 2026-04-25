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

const MAX_LIST_ITEMS = 50;

const ListEditor: React.FC<ListEditorProps> = ({ block, onBlockUpdate }) => {
  // Normalize items to { text: string, orderIndex: number }
  const normalizeItems = (content: any): { text: string, orderIndex: number }[] => {
    let items: any[] = [];
    if (Array.isArray(content)) {
      items = content;
    } else if (content && typeof content === "object" && Array.isArray(content.items)) {
      items = content.items;
    }

    return items.map((item, index) => {
      if (typeof item === "string") {
        return { text: item, orderIndex: index + 1 };
      }
      return {
        text: item.text || "",
        orderIndex: item.orderIndex || index + 1,
      };
    });
  };

  const currentItems = normalizeItems(block.content);

  const updateList = (items: { text: string, orderIndex: number }[]) => {
    // Determine the type: if it's already uppercase, keep it; otherwise check lowercase and convert or default to BULLETED_LIST
    let newType = block.type;
    if (block.type === "bulleted-list" || block.type === "list") newType = "BULLETED_LIST";
    else if (block.type === "number-list") newType = "NUMBERED_LIST";
    else if (block.type === "checkbox-list") newType = "CHECKBOX_LIST";

    onBlockUpdate({
      ...block,
      type: newType,
      content: {
        items: items.map((item, idx) => ({ ...item, orderIndex: idx + 1 })),
      },
    });
  };

  const updateItem = (index: number, value: string) => {
    const newItems = [...currentItems];
    newItems[index] = { ...newItems[index], text: value };
    updateList(newItems);
  };

  const addItem = () => {
    if (currentItems.length >= MAX_LIST_ITEMS) return;
    updateList([...currentItems, { text: "", orderIndex: currentItems.length + 1 }]);
  };

  const removeItem = (index: number) => {
    const newItems = currentItems.filter((_, i: number) => i !== index);
    updateList(newItems);
  };

  return (
    <div className="space-y-4">
      <Label className="font-semibold required">List Items</Label>
      <div className="space-y-2">
        {currentItems.map((item, index: number) => (
          <div key={index} className="flex gap-2 items-center">
            <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
            <Input
              value={item.text}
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
      <div className="flex items-center justify-between mt-2">
        <Button
          variant="outline"
          size="sm"
          onClick={addItem}
          disabled={currentItems.length >= MAX_LIST_ITEMS}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Item
        </Button>
        <span className="text-xs text-muted-foreground">
          {currentItems.length} / {MAX_LIST_ITEMS} items
        </span>
      </div>
      {currentItems.length >= MAX_LIST_ITEMS && (
        <p className="text-xs text-destructive mt-1">Maximum limit of {MAX_LIST_ITEMS} items reached.</p>
      )}
    </div>
  );
};

export default ListEditor;
