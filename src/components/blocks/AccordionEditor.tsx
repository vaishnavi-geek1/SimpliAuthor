"use client";

import { Block } from "@/types/course";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Trash2, PlusCircle } from "lucide-react";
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

export default function AccordionEditor({
    block,
    onBlockUpdate,
}: {
    block: Block;
    onBlockUpdate: (updatedBlock: Block) => void;
}) {
    const iconStyle = block.content?.iconStyle || "arrow-up-down";
    const iconPosition = block.content?.iconPosition || "left";
    const items = Array.isArray(block.content?.items) ? block.content.items : [];

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (over && active.id !== over.id) {
            const oldIndex = items.findIndex((item: any) => item.id === active.id);
            const newIndex = items.findIndex((item: any) => item.id === over.id);
            const newItems = arrayMove(items, oldIndex, newIndex);

            onBlockUpdate({
                ...block,
                content: {
                    ...block.content,
                    items: newItems,
                },
            });
        }
    };

    const handleAddItem = () => {
        const newItem = {
            id: `item-${Date.now()}`,
            title: "",
            description: "",
        };
        onBlockUpdate({
            ...block,
            content: {
                ...block.content,
                iconStyle,
                iconPosition,
                items: [...items, newItem],
            },
        });
    };

    const handleUpdateItem = (
        index: number,
        field: "title" | "description",
        value: string
    ) => {
        const updatedItems = [...items];
        updatedItems[index] = { ...updatedItems[index], [field]: value };
        onBlockUpdate({
            ...block,
            content: {
                ...block.content,
                iconStyle,
                iconPosition,
                items: updatedItems,
            },
        });
    };

    const handleDeleteItem = (index: number) => {
        const updatedItems = items.filter((_: any, i: number) => i !== index);
        onBlockUpdate({
            ...block,
            content: {
                ...block.content,
                iconStyle,
                iconPosition,
                items: updatedItems,
            },
        });
    };

    const handleIconStyleChange = (value: string) => {
        onBlockUpdate({
            ...block,
            content: {
                ...block.content,
                iconStyle: value,
                iconPosition,
                items,
            },
        });
    };

    const handleIconPositionChange = (value: string) => {
        onBlockUpdate({
            ...block,
            content: {
                ...block.content,
                iconStyle,
                iconPosition: value,
                items,
            },
        });
    };

    return (
        <div className="space-y-4">
            <Label className="text-sm font-medium uppercase text-muted-foreground">
                Accordion
            </Label>

            {/* Icon Settings */}
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="icon-style" className="text-sm">
                        Icon Style
                    </Label>
                    <Select value={iconStyle} onValueChange={handleIconStyleChange}>
                        <SelectTrigger id="icon-style">
                            <SelectValue placeholder="Select icon style" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="arrow-up-down">Arrow Up / Down</SelectItem>
                            <SelectItem value="plus-minus">Plus / Minus</SelectItem>
                            <SelectItem value="chevron">Chevron</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="icon-position" className="text-sm">
                        Icon Position
                    </Label>
                    <Select value={iconPosition} onValueChange={handleIconPositionChange}>
                        <SelectTrigger id="icon-position">
                            <SelectValue placeholder="Select position" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="left">Left</SelectItem>
                            <SelectItem value="right">Right</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {/* Add Item Button */}
            <div className="flex justify-end">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddItem}
                    className="h-8"
                >
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Item
                </Button>
            </div>

            {/* Accordion Items */}
            {items.length === 0 && (
                <div className="text-center text-sm text-muted-foreground py-8 border border-dashed rounded-md">
                    No items yet. Click &quot;Add Item&quot; to create one.
                </div>
            )}

            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
            >
                <SortableContext
                    items={items.map((i: any) => i.id)}
                    strategy={verticalListSortingStrategy}
                >
                    <div className="space-y-2">
                        {items.map((item: any, index: number) => (
                            <SortableItem key={item.id || index} id={item.id}>
                                <div className="border rounded-lg p-4 space-y-3 bg-muted/30">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-semibold text-sm">Item {index + 1}</h3>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => handleDeleteItem(index)}
                                            className="h-7 w-7 text-destructive hover:text-destructive"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor={`title-${index}`} className="text-sm">
                                            Title
                                        </Label>
                                        <Input
                                            id={`title-${index}`}
                                            placeholder="Item title"
                                            value={item.title || ""}
                                            onChange={(e) => handleUpdateItem(index, "title", e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor={`description-${index}`} className="text-sm">
                                            Description
                                        </Label>
                                        <Textarea
                                            id={`description-${index}`}
                                            placeholder="Item description"
                                            value={item.description || ""}
                                            onChange={(e) =>
                                                handleUpdateItem(index, "description", e.target.value)
                                            }
                                            rows={4}
                                            className="resize-none"
                                        />
                                    </div>
                                </div>
                            </SortableItem>
                        ))}
                    </div>
                </SortableContext>
            </DndContext>
        </div>
    );
}
