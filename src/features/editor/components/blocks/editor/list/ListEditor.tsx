import React, { useMemo } from "react";
import { Block } from "@/types/course";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { SortableItem } from "@/components/ui/sortable-item";

interface ListItem {
  id: string;
  text: string;
  orderIndex: number;
}

interface ListEditorProps {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
}

const MAX_LIST_ITEMS = 50;

const ListEditor: React.FC<ListEditorProps> = ({ block, onBlockUpdate }) => {
  // Normalize items to { id: string, text: string, orderIndex: number }
  const currentItems = useMemo(() => {
    let items: any[] = [];
    const content = block.content;
    if (Array.isArray(content)) {
      items = content;
    } else if (content && typeof content === "object" && Array.isArray(content.items)) {
      items = content.items;
    }

    return items.map((item, index) => {
      if (typeof item === "string") {
        return { id: `item-${index}`, text: item, orderIndex: index + 1 };
      }
      return {
        id: item.id || `item-${index}`,
        text: item.text || "",
        orderIndex: item.orderIndex || index + 1,
      };
    });
  }, [block.content]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const updateList = (items: ListItem[]) => {
    let newType = block.type;
    if (block.type === "bulleted-list") newType = "BULLETED_LIST";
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

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = currentItems.findIndex((item) => item.id === active.id);
      const newIndex = currentItems.findIndex((item) => item.id === over.id);
      if (oldIndex !== -1 && newIndex !== -1) {
        const newItems = arrayMove(currentItems, oldIndex, newIndex);
        updateList(newItems);
      }
    }
  };

  const updateItem = (index: number, value: string) => {
    const newItems = [...currentItems];
    newItems[index] = { ...newItems[index], text: value };
    updateList(newItems);
  };

  const addItem = () => {
    if (currentItems.length >= MAX_LIST_ITEMS) return;
    const newItem = { 
      id: `item-${crypto.randomUUID()}`, 
      text: "", 
      orderIndex: currentItems.length + 1 
    };
    updateList([...currentItems, newItem]);
  };

  const removeItem = (index: number) => {
    const newItems = currentItems.filter((_, i: number) => i !== index);
    updateList(newItems);
  };

  return (
    <div className="space-y-4">
      <Label className="font-semibold required">List Items</Label>
      
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={currentItems.map((item) => item.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {currentItems.map((item, index: number) => (
              <SortableItem key={item.id} id={item.id}>
                <div className="flex gap-2 items-center w-full">
                  <div className="flex-1">
                    <Input
                      value={item.text}
                      onChange={(e) => updateItem(index, e.target.value)}
                      placeholder={`Item ${index + 1}`}
                      className="border-primary/20 focus-visible:ring-primary/20"
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    type="button"
                    onClick={() => removeItem(index)}
                    disabled={currentItems.length <= 1}
                    className="h-10 w-10 text-destructive hover:text-destructive hover:bg-destructive/10 shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </SortableItem>
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <div className="flex items-center justify-between mt-2 pt-2 border-t">
        <Button
          variant="outline"
          size="sm"
          onClick={addItem}
          disabled={currentItems.length >= MAX_LIST_ITEMS}
          className="h-10 px-4 font-semibold border-primary/20 text-primary hover:bg-primary/5"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Item
        </Button>
        <span className="text-sm font-medium text-muted-foreground">
          {currentItems.length} / {MAX_LIST_ITEMS} items
        </span>
      </div>
      
      {currentItems.length >= MAX_LIST_ITEMS && (
        <p className="text-xs text-destructive mt-1 font-medium">Maximum limit of {MAX_LIST_ITEMS} items reached.</p>
      )}
    </div>
  );
};

export default ListEditor;
