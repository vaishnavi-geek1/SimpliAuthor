"use client";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface ScormFlashCardsGridEditorProps {
    block: any;
    originalBlock: any;
    onUpdate: (updatedBlock: any) => void;
}

export default function ScormFlashCardsGridEditor({ block, originalBlock, onUpdate }: ScormFlashCardsGridEditorProps) {
    const cards = Array.isArray(block.content) ? block.content : [];
    const originalCards = Array.isArray(originalBlock?.content) ? originalBlock.content : [];

    const handleUpdateCard = (index: number, field: "front" | "back", value: string) => {
        const updatedCards = [...cards];
        updatedCards[index] = { ...updatedCards[index], [field]: value };
        onUpdate({
            ...block,
            content: updatedCards,
        });
    };

    return (
        <div className="space-y-6">
            {cards.map((card: any, index: number) => {
                const originalCard = originalCards[index];
                const isFrontChanged = originalCard && card.front !== originalCard.front;
                const isBackChanged = originalCard && card.back !== originalCard.back;

                return (
                    <div key={index} className="space-y-4 p-4 border rounded-lg bg-muted/20">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground mb-2">
                            <span>Flashcard {index + 1}</span>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-xs font-semibold">Front Side</Label>
                                <Textarea
                                    value={card.front || ""}
                                    onChange={(e) => {
                                        e.target.style.height = "auto";
                                        e.target.style.height = `${e.target.scrollHeight}px`;
                                        handleUpdateCard(index, "front", e.target.value);
                                    }}
                                    ref={(el) => {
                                        if (el) {
                                            el.style.height = "auto";
                                            el.style.height = `${el.scrollHeight}px`;
                                        }
                                    }}
                                    className={cn(
                                        "min-h-[80px] resize-none overflow-hidden bg-white text-sm font-mono",
                                        isFrontChanged && "border-primary/50 ring-1 ring-primary/10"
                                    )}
                                    placeholder="Front content"
                                />
                                {isFrontChanged && originalCard && (
                                    <div className="mt-2 p-2 bg-slate-50 border rounded text-[11px] text-slate-500 whitespace-pre-wrap max-h-24 overflow-auto">
                                        <span className="font-bold uppercase text-[9px] block mb-1">Original Front:</span>
                                        {originalCard.front}
                                    </div>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label className="text-xs font-semibold">Back Side</Label>
                                <Textarea
                                    value={card.back || ""}
                                    onChange={(e) => {
                                        e.target.style.height = "auto";
                                        e.target.style.height = `${e.target.scrollHeight}px`;
                                        handleUpdateCard(index, "back", e.target.value);
                                    }}
                                    ref={(el) => {
                                        if (el) {
                                            el.style.height = "auto";
                                            el.style.height = `${el.scrollHeight}px`;
                                        }
                                    }}
                                    className={cn(
                                        "min-h-[80px] resize-none overflow-hidden bg-white text-sm font-mono",
                                        isBackChanged && "border-primary/50 ring-1 ring-primary/10"
                                    )}
                                    placeholder="Back content"
                                />
                                {isBackChanged && originalCard && (
                                    <div className="mt-2 p-2 bg-slate-50 border rounded text-[11px] text-slate-500 whitespace-pre-wrap max-h-24 overflow-auto">
                                        <span className="font-bold uppercase text-[9px] block mb-1">Original Back:</span>
                                        {originalCard.back}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
