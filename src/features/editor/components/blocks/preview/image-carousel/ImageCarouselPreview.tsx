"use client";

import Image from "next/image";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";

interface CarouselImage {
    url?: string;
    alt?: string;
    caption?: string;
}

const defaultImageAsset = "/polar-lights-5858656_1280.jpg";

export default function ImageCarouselPreview({ images }: { images: CarouselImage[] }) {
    if (!images || images.length === 0) return null;

    return (
        <div className="my-10 px-12">
            <Carousel className="w-full max-w-4xl mx-auto">
                <CarouselContent>
                    {images.map((img, i) => (
                        <CarouselItem key={i}>
                            <div className="relative aspect-video rounded-2xl overflow-hidden shadow-lg border border-emerald-600/10 group">
                                {img.url ? (
                                    <Image
                                        src={img.url}
                                        alt={img.alt || img.caption || "Carousel image"}
                                        fill
                                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                                        unoptimized
                                    />
                                ) : (
                                    <Image
                                        src={defaultImageAsset}
                                        alt="Default"
                                        fill
                                        className="object-cover"
                                        unoptimized
                                    />
                                )}
                                {(img.caption || img.alt) && (
                                    <div className="absolute bottom-0 inset-x-0 bg-black/60 backdrop-blur-sm p-4 text-white">
                                        <p className="text-sm font-medium">{img.caption || img.alt}</p>
                                    </div>
                                )}
                            </div>
                        </CarouselItem>
                    ))}
                </CarouselContent>
                {images.length > 1 && (
                    <>
                        <CarouselPrevious className="-left-6 bg-background hover:bg-emerald-50 hover:text-emerald-700 border-emerald-100" />
                        <CarouselNext className="-right-6 bg-background hover:bg-emerald-50 hover:text-emerald-700 border-emerald-100" />
                    </>
                )}
            </Carousel>
        </div>
    );
}
