"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import DOMPurify from "dompurify";

export default function FlashCardsGridPreview({ cards, onInteraction }: { cards: any[]; onInteraction?: () => void }) {
    const [flippedCards, setFlippedCards] = useState<Set<number>>(new Set());

    const toggleCard = (index: number) => {
        onInteraction?.();
        setFlippedCards((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(index)) {
                newSet.delete(index);
            } else {
                newSet.add(index);
            }
            return newSet;
        });
    };

    if (!cards || cards.length === 0) {
        return (
            <div className="text-center text-muted-foreground py-8">
                No cards to display
            </div>
        );
    }

    return (
        <div className="flex flex-wrap gap-2 my-4 py-4">
            {cards.map((card: any, index: number) => {
                const isFlipped = flippedCards.has(index);
                return (
                    <div
                        key={card.id || index}
                        tabIndex={0}
                        role="button"
                        aria-label={`Flashcard ${index + 1}: ${isFlipped ? 'Back' : 'Front'}`}
                        className="perspective-1000 cursor-pointer h-64 w-64 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-lg transition-all"
                        onClick={() => toggleCard(index)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                toggleCard(index);
                            }
                        }}
                    >
                        <div
                            className={cn(
                                "relative w-full h-full transition-transform duration-500 transform-style-3d",
                                isFlipped && "rotate-y-180"
                            )}
                        >
                            {/* Front */}
                            <div
                                className={cn(
                                    "absolute w-full h-full backface-hidden rounded-lg border-2 flex items-center justify-center p-6 text-center h-64 w-64 shadow-sm",
                                    isFlipped
                                        ? "bg-white text-foreground border-border"
                                        : "bg-secondary text-white border-secondary",
                                    "[backface-visibility:hidden] [transform:rotateY(0deg)]"
                                )}
                            >
                                <div
                                    className="text-lg font-medium antialiased prose prose-sm max-w-none text-inherit dark:prose-invert break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                                    dangerouslySetInnerHTML={{
                                        __html: DOMPurify.sanitize(card.front || "Front side")
                                    }}
                                />
                            </div>

                            {/* Back */}
                            <div
                                className={cn(
                                    "absolute w-full h-full backface-hidden rounded-lg border-2 flex items-center justify-center p-6 text-center rotate-y-180 h-64 w-64 shadow-sm",
                                    !isFlipped
                                        ? "bg-white text-foreground border-border"
                                        : "bg-white text-foreground border-border",
                                    "[backface-visibility:hidden] [transform:rotateY(180deg)]"
                                )}
                            >
                                <div
                                    className="text-lg font-medium antialiased prose prose-sm max-w-none text-inherit dark:prose-invert break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                                    dangerouslySetInnerHTML={{
                                        __html: DOMPurify.sanitize(card.back || "Back side")
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
