"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface ScormSortingEditorProps {
    block: any;
    originalBlock: any;
    onUpdate: (updatedBlock: any) => void;
}

export default function ScormSortingEditor({ block, originalBlock, onUpdate }: ScormSortingEditorProps) {
    const categories = Array.isArray(block.content?.categories) ? block.content.categories : [];
    const cards = Array.isArray(block.content?.cards) ? block.content.cards : [];

    const originalCategories = Array.isArray(originalBlock?.content?.categories) ? originalBlock.content.categories : [];
    const originalCards = Array.isArray(originalBlock?.content?.cards) ? originalBlock.content.cards : [];

    const handleUpdateCategory = (index: number, title: string) => {
        const updatedCategories = [...categories];
        updatedCategories[index] = { ...updatedCategories[index], title };
        onUpdate({
            ...block,
            content: {
                ...block.content,
                categories: updatedCategories,
            },
        });
    };

    const handleUpdateCard = (index: number, field: string, value: string) => {
        const updatedCards = [...cards];
        updatedCards[index] = { ...updatedCards[index], [field]: value };
        onUpdate({
            ...block,
            content: {
                ...block.content,
                cards: updatedCards,
            },
        });
    };

    return (
        <div className="space-y-8">
            {/* Categories Section */}
            <div className="space-y-4">
                <h4 className="text-sm font-bold uppercase text-muted-foreground flex items-center gap-2">
                    Categories
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {categories.map((category: any, index: number) => {
                        const originalCategory = originalCategories[index];
                        const isChanged = originalCategory && category.title !== originalCategory.title;

                        return (
                            <div key={category.id || index} className="space-y-2 p-3 border rounded-md bg-muted/10">
                                <Label className="text-[10px] font-bold uppercase text-muted-foreground">Category {index + 1}</Label>
                                <Input
                                    value={category.title || ""}
                                    onChange={(e) => handleUpdateCategory(index, e.target.value)}
                                    className={cn(
                                        "bg-white h-9",
                                        isChanged && "border-primary/50 ring-1 ring-primary/10"
                                    )}
                                    placeholder="Category title"
                                />
                                {isChanged && originalCategory && (
                                    <p className="text-[10px] text-muted-foreground italic">
                                        Original: {originalCategory.title || "Untitled"}
                                    </p>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Cards Section */}
            <div className="space-y-4">
                <h4 className="text-sm font-bold uppercase text-muted-foreground flex items-center gap-2">
                    Cards
                </h4>
                <div className="space-y-3">
                    {cards.map((card: any, index: number) => {
                        const originalCard = originalCards[index];
                        const isTitleChanged = originalCard && card.title !== originalCard.title;
                        const isPileChanged = originalCard && card.pileId !== originalCard.pileId;

                        return (
                            <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-lg bg-muted/5 items-start">
                                <div className="md:col-span-2 space-y-2">
                                    <Label className="text-[10px] font-bold uppercase text-muted-foreground">Card {index + 1} Text</Label>
                                    <Input
                                        value={card.title || ""}
                                        onChange={(e) => handleUpdateCard(index, "title", e.target.value)}
                                        className={cn(
                                            "bg-white h-9",
                                            isTitleChanged && "border-primary/50 ring-1 ring-primary/10"
                                        )}
                                        placeholder="Card text"
                                    />
                                    {isTitleChanged && originalCard && (
                                        <p className="text-[10px] text-muted-foreground italic">
                                            Original: {originalCard.title || "Untitled"}
                                        </p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-bold uppercase text-muted-foreground">Correct Category</Label>
                                    <Select
                                        value={card.pileId}
                                        onValueChange={(value) => handleUpdateCard(index, "pileId", value)}
                                    >
                                        <SelectTrigger className={cn("bg-white h-9", isPileChanged && "border-primary/50 ring-1 ring-primary/10")}>
                                            <SelectValue placeholder="Select category" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {categories.map((cat: any) => (
                                                <SelectItem key={cat.id} value={cat.id}>
                                                    {cat.title}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {isPileChanged && originalCard && (
                                        <p className="text-[10px] text-muted-foreground italic">
                                            Original: {categories.find((c: any) => c.id === originalCard.pileId)?.title || "Unknown"}
                                        </p>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
