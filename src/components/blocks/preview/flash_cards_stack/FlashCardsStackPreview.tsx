"use client";

import * as React from "react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import DOMPurify from "dompurify";
import { 
    ChevronLeft, 
    ChevronRight, 
    RotateCw 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    type CarouselApi,
} from "@/components/ui/carousel";

export default function FlashCardsStackPreview({ cards, onInteraction }: { cards: any[]; onInteraction?: () => void }) {
    const [api, setApi] = React.useState<CarouselApi>();
    const [current, setCurrent] = React.useState(0);
    const [flippedCards, setFlippedCards] = useState<Set<number>>(new Set());

    React.useEffect(() => {
        if (!api) return;

        setCurrent(api.selectedScrollSnap() + 1);

        api.on("select", () => {
            setCurrent(api.selectedScrollSnap() + 1);
            // Reset flipping when moving to another card if desired, 
            // but usually it's better to keep it or reset it.
            // Let's reset it for a fresh view of the next card.
            setFlippedCards(new Set());
        });
    }, [api]);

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
            <div className="text-center text-muted-foreground py-8 border rounded-lg bg-muted/10">
                No cards to display
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center space-y-8 my-10 max-w-2xl mx-auto">
            <Carousel setApi={setApi} className="w-full max-w-lg">
                <CarouselContent>
                    {cards.map((card, index) => {
                        const isFlipped = flippedCards.has(index);
                        return (
                            <CarouselItem key={card.id || index}>
                                <div 
                                    className="perspective-1000 w-full h-[450px] relative group cursor-pointer"
                                    onClick={() => toggleCard(index)}
                                >
                                    <div
                                        className={cn(
                                            "relative w-full h-full transition-transform duration-500 transform-style-3d",
                                            isFlipped && "rotate-y-180"
                                        )}
                                    >
                                        {/* Front Side */}
                                        <div
                                            className={cn(
                                                "absolute inset-0 backface-hidden rounded-xl border border-gray-100 bg-secondary shadow-xl flex flex-col p-8 items-center justify-center text-center",
                                                "[backface-visibility:hidden] [transform:rotateY(0deg)]"
                                            )}
                                        >
                                            <div className="absolute top-4 right-4 text-white/70 group-hover:text-white transition-colors">
                                                <RotateCw className="h-6 w-6" />
                                            </div>
                                            <div
                                                className="text-2xl md:text-3xl font-bold text-white break-words w-full uppercase tracking-wider"
                                                dangerouslySetInnerHTML={{
                                                    __html: DOMPurify.sanitize(card.front || "Front side content")
                                                }}
                                            />
                                        </div>

                                        {/* Back Side */}
                                        <div
                                            className={cn(
                                                "absolute inset-0 backface-hidden rounded-xl border border-gray-200 bg-white shadow-xl flex flex-col p-8 items-center justify-center text-center rotate-y-180",
                                                "[backface-visibility:hidden] [transform:rotateY(180deg)]"
                                            )}
                                        >
                                            <div className="absolute top-4 right-4 text-gray-400 group-hover:text-secondary transition-colors">
                                                <RotateCw className="h-6 w-6" />
                                            </div>
                                            <div
                                                className="text-2xl md:text-3xl font-light text-slate-800 break-words w-full"
                                                dangerouslySetInnerHTML={{
                                                    __html: DOMPurify.sanitize(card.back || "Back side content")
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </CarouselItem>
                        );
                    })}
                </CarouselContent>
            </Carousel>

            {/* Pagination Controls */}
            <div className="flex items-center gap-12 w-full max-w-sm justify-center">
                <Button
                    variant="outline"
                    size="icon"
                    className={cn(
                        "rounded-full h-12 w-12 border-2 text-secondary border-secondary hover:bg-secondary hover:text-white transition-all shadow-md",
                        current === 1 && "opacity-30 cursor-not-allowed border-gray-300 text-gray-300 hover:bg-transparent hover:text-gray-300"
                    )}
                    onClick={() => api?.scrollPrev()}
                    disabled={current === 1}
                >
                    <ChevronLeft className="h-6 w-6" />
                </Button>

                <div className="flex flex-col items-center">
                    <span className="text-lg font-serif italic text-slate-700">
                        {current} of {cards.length}
                    </span>
                    <div className="h-0.5 w-32 bg-secondary mt-2 opacity-60" />
                </div>

                <Button
                    variant="outline"
                    size="icon"
                    className={cn(
                        "rounded-full h-12 w-12 border-2 text-secondary border-secondary hover:bg-secondary hover:text-white transition-all shadow-md",
                        current === cards.length && "opacity-30 cursor-not-allowed border-gray-300 text-gray-300 hover:bg-transparent hover:text-gray-300"
                    )}
                    onClick={() => api?.scrollNext()}
                    disabled={current === cards.length}
                >
                    <ChevronRight className="h-6 w-6" />
                </Button>
            </div>
        </div>
    );
}
