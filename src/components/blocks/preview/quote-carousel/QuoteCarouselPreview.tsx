"use client";

import Image from "next/image";
import { Quote as QuoteIcon } from "lucide-react";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";

interface Quote {
    text: string;
    author?: string;
    image?: {
        url?: string;
        alt?: string;
    };
}

export default function QuoteCarouselPreview({ quotes }: { quotes: Quote[] }) {
    if (!quotes || quotes.length === 0) return null;

    return (
        <div className="my-10 px-12">
            <Carousel className="w-full max-w-4xl mx-auto">
                <CarouselContent>
                    {quotes.map((q, i) => (
                        <CarouselItem key={i}>
                            <div className="flex flex-col md:flex-row gap-8 items-center md:items-start p-8 bg-muted/40 rounded-2xl border border-emerald-600/10 h-full">
                                {q.image?.url && (
                                    <div className="relative w-32 h-32 md:w-48 md:h-48 rounded-2xl overflow-hidden flex-shrink-0 shadow-lg ring-4 ring-emerald-600/5">
                                        <Image
                                            src={q.image.url}
                                            alt={q.image.alt || "Quote image"}
                                            fill
                                            className="object-cover"
                                        />
                                    </div>
                                )}
                                <div className="flex-1 text-center md:text-left">
                                    <QuoteIcon className="h-10 w-10 text-emerald-600/20 mb-4 mx-auto md:mx-0" />
                                    <p className="text-xl md:text-2xl font-medium italic leading-relaxed text-foreground">
                                        "{q.text || ""}"
                                    </p>
                                    {q.author && (
                                        <div className="mt-6 flex items-center justify-center md:justify-start gap-3">
                                            <div className="h-px w-8 bg-emerald-600/30" />
                                            <p className="text-base md:text-lg font-semibold text-emerald-700">
                                                {q.author}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </CarouselItem>
                    ))}
                </CarouselContent>
                {quotes.length > 1 && (
                    <>
                        <CarouselPrevious className="-left-6 bg-background hover:bg-emerald-50 hover:text-emerald-700 border-emerald-100" />
                        <CarouselNext className="-right-6 bg-background hover:bg-emerald-50 hover:text-emerald-700 border-emerald-100" />
                    </>
                )}
            </Carousel>
        </div>
    );
}
