"use client";

import { Block } from "@/types/course";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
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

export default function FlashcardEditor({
    block,
    onBlockUpdate,
}: {
    block: Block;
    onBlockUpdate: (updatedBlock: Block) => void;
}) {
    const cards = Array.isArray(block.content?.cards)
        ? block.content.cards
        : (Array.isArray(block.content) ? block.content : []);

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (over && active.id !== over.id) {
            const oldIndex = cards.findIndex((item: any) => item.id === active.id);
            const newIndex = cards.findIndex((item: any) => item.id === over.id);
            const newCards = arrayMove(cards, oldIndex, newIndex);

            onBlockUpdate({
                ...block,
                content: {
                    ...block.content,
                    cards: newCards,
                },
            });
        }
    };

    const handleAddCard = () => {
        const newCard = {
            id: `card-${Date.now()}`,
            front: "",
            back: "",
        };
        onBlockUpdate({
            ...block,
            content: {
                ...block.content,
                cards: [...cards, newCard],
            },
        });
    };

    const handleUpdateCard = (index: number, field: "front" | "back", value: string) => {
        const updatedCards = [...cards];
        updatedCards[index] = { ...updatedCards[index], [field]: value };
        onBlockUpdate({
            ...block,
            content: {
                ...block.content,
                cards: updatedCards,
            },
        });
    };

    const handleDeleteCard = (index: number) => {
        const updatedCards = cards.filter((_: any, i: number) => i !== index);
        onBlockUpdate({
            ...block,
            content: {
                ...block.content,
                cards: updatedCards,
            },
        });
    };

    return (
        <div className="space-y-4">
            <Label className="text-sm font-medium uppercase text-muted-foreground">
                Flashcard
            </Label>

            {cards.length === 0 && (
                <div className="text-center text-sm text-muted-foreground py-8 border border-dashed rounded-md">
                    No cards yet. Click &quot;Add Card&quot; to create one.
                </div>
            )}

            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
            >
                <SortableContext
                    items={cards.map((c: any) => c.id)}
                    strategy={verticalListSortingStrategy}
                >
                    <div className="space-y-2">
                        {cards.map((card: any, index: number) => (
                            <SortableItem key={card.id || index} id={card.id}>
                                <div className="border rounded-lg p-4 space-y-3 bg-background">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-semibold text-sm">Card {index + 1}</h3>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => handleDeleteCard(index)}
                                            disabled={cards.length <= 2}
                                            className="h-7 w-7 text-destructive hover:text-destructive disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor={`front-${index}`} className="text-sm">
                                            Front
                                        </Label>
                                        <Textarea
                                            id={`front-${index}`}
                                            placeholder="Term or question"
                                            value={card.front || ""}
                                            onChange={(e) => handleUpdateCard(index, "front", e.target.value)}
                                            rows={2}
                                            className="resize-none"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor={`back-${index}`} className="text-sm">
                                            Back
                                        </Label>
                                        <Textarea
                                            id={`back-${index}`}
                                            placeholder="Definition or answer"
                                            value={card.back || ""}
                                            onChange={(e) => handleUpdateCard(index, "back", e.target.value)}
                                            rows={3}
                                            className="resize-none"
                                        />
                                    </div>
                                </div>
                            </SortableItem>
                        ))}
                    </div>
                </SortableContext>
            </DndContext>

            <div className="flex justify-start">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddCard}
                    className="h-8"
                >
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Card
                </Button>
            </div>
        </div>
    );
}
