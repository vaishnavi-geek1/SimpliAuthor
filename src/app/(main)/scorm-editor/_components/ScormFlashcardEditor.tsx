"use client";

import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

interface ScormFlashcardEditorProps {
    block: any;
    originalBlock: any;
    onUpdate: (newContent: any) => void;
}

export default function ScormFlashcardEditor({ block, originalBlock, onUpdate }: ScormFlashcardEditorProps) {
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
            {cards.length === 0 && (
                <div className="text-center text-sm text-muted-foreground py-8 border border-dashed rounded-md">
                    No flashcards found in this block.
                </div>
            )}

            <div className="space-y-4">
                {cards.map((card: any, index: number) => {
                    const originalCard = originalCards[index];
                    const isFrontChanged = originalCard && card.front !== originalCard.front;
                    const isBackChanged = originalCard && card.back !== originalCard.back;

                    return (
                        <Card key={`card-${index}`} className="border rounded-lg bg-muted/30 overflow-hidden shadow-none">
                            <CardContent className="p-4">
                                <div className="flex items-center gap-2 mb-3 text-xs font-bold uppercase text-muted-foreground">
                                    <span>Flashcard {index + 1}</span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label className="text-sm font-semibold text-primary/80">Front Side</Label>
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
                                            className="min-h-[80px] resize-none overflow-hidden border-slate-200 focus:border-primary focus:ring-primary/10 text-base font-mono bg-white"
                                            placeholder="Flashcard front content"
                                        />
                                        {isFrontChanged && (
                                            <div className="mt-2 p-2 bg-slate-50/50 rounded border border-slate-100">
                                                <p className="text-[10px] font-bold uppercase text-slate-400 mb-1">Original Front:</p>
                                                <p className="text-xs text-slate-500 whitespace-pre-wrap">{originalCard.front}</p>
                                            </div>
                                        )}
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-sm font-semibold text-primary/80">Back Side</Label>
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
                                            className="min-h-[80px] resize-none overflow-hidden border-slate-200 focus:border-primary focus:ring-primary/10 text-base font-mono bg-white"
                                            placeholder="Flashcard back content"
                                        />
                                        {isBackChanged && (
                                            <div className="mt-2 p-2 bg-slate-50/50 rounded border border-slate-100">
                                                <p className="text-[10px] font-bold uppercase text-slate-400 mb-1">Original Back:</p>
                                                <p className="text-xs text-slate-500 whitespace-pre-wrap">{originalCard.back}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}
