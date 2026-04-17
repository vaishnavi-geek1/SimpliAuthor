'use client';

import Image from 'next/image';
import { Block } from '@/types/course';
import { cn } from "@/lib/utils";
import { ImageIcon, Video, Quote as QuoteIcon } from "lucide-react";


import DOMPurify from "dompurify";
import QuizRenderer from './quiz/QuizRenderer';
import FlashcardPreview from './flashcard/FlashcardPreview';
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";
import TabPreview from './tab/TabPreview';
import AccordionPreview from './accordion/AccordionPreview';
import TimelinePreview from './timeline/TimelinePreview';
import ProcessPreview from './process/ProcessPreview';
import ChartPreview from './chart/ChartPreview';
const defaultImageAsset = "/polar-lights-5858656_1280.jpg";
const defaultVideoAsset = "/283431_tiny.mp4";

const getSafeAltText = (alt?: string, fallback: string = "Lesson image") => {
    const value = typeof alt === "string" ? alt.trim() : "";
    return value.length > 0 ? value : fallback;
};

export default function BlockRenderer({ block, loadingIds }: { block: Block, loadingIds: Set<string> }) {
    switch (block.type) {
        case 'title':
            return <h1 className="text-xl font-bold text-foreground mb-4 pb-1 border-b border-sky-500/50">{block.content}</h1>;
        case 'text':
            const textHtmlText = block?.content || "";
            const safeHtmlText = DOMPurify.sanitize(textHtmlText);
            return (
                <div className="mb-6 rounded-lg bg-muted/40 border-l-4 border-emerald-600 p-4">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeHtmlText }}
                    />
                </div>
            );
        case 'subheading':
            const subHeading = block?.content?.heading || "";
            const safeSubHeading = DOMPurify.sanitize(subHeading);
            const subTextHtml = block?.content?.text || "";
            const safeSubTextHtml = DOMPurify.sanitize(subTextHtml);
            return (
                <div className="mb-6 rounded-lg bg-muted/40 border-l-4 border-emerald-600 p-4">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground font-bold break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeSubHeading }}
                    />
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeSubTextHtml }}
                    />
                </div>
            );
        case 'heading-text':
            const heading = block?.content?.heading || "";
            const safeHeading = DOMPurify.sanitize(heading);
            const textHtml = block?.content?.text || "";
            const safeHtml = DOMPurify.sanitize(textHtml);
            return (
                <div className="mb-6 rounded-lg bg-muted/40 border-l-4 border-emerald-600 p-4">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground font-bold break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeHeading }}
                    />
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeHtml }}
                    />
                </div>
            );
        case 'heading-only':
            const headingOnly = block?.content?.heading || "";
            const safeHeadingOnly = DOMPurify.sanitize(headingOnly);
            return (
                <div className="mb-6 rounded-lg bg-muted/40 border-l-4 border-emerald-600 p-4">
                    <div className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc" dangerouslySetInnerHTML={{ __html: safeHeadingOnly }} />
                </div>
            );
        case 'quote':
        case 'quote-large-text':
        case 'quote-boxed': {
            const qImgUrl = block.content?.image?.url;
            return (
                <div className={cn(
                    "my-6 rounded-lg bg-muted/40 p-4 border-l-4 border-emerald-600",
                    block.type === 'quote-large-text' && "p-6",
                    block.type === 'quote-boxed' && "border-4"
                )}>
                    <div className="flex flex-col md:flex-row gap-6 items-center md:items-start text-center md:text-left">
                        {qImgUrl && (
                            <div className="relative w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden flex-shrink-0 border-2 border-emerald-600/20">
                                <Image src={qImgUrl} alt={block.content.image?.alt || "Quote image"} fill className="object-cover" />
                            </div>
                        )}
                        <div className="flex-1">
                            <p className={cn(
                                "italic",
                                block.type === 'quote-large-text' ? "text-2xl font-semibold" : "text-base"
                            )}>
                                "{block.content?.text || ''}"
                            </p>
                            {block.content?.author && (
                                <p className={cn(
                                    "text-muted-foreground mt-2",
                                    block.type === 'quote-large-text' ? "text-base mt-4" : "text-sm"
                                )}>
                                    — {block.content.author}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            );
        }
        case 'quote-carousel': {
            const quotes = block.content?.quotes || [];
            if (quotes.length === 0) return null;
            return (
                <div className="my-10 px-12">
                    <Carousel className="w-full max-w-4xl mx-auto">
                        <CarouselContent>
                            {quotes.map((q: any, i: number) => (
                                <CarouselItem key={i}>
                                    <div className="flex flex-col md:flex-row gap-8 items-center md:items-start p-8 bg-muted/40 rounded-2xl border border-emerald-600/10 h-full">
                                        {q.image?.url && (
                                            <div className="relative w-32 h-32 md:w-48 md:h-48 rounded-2xl overflow-hidden flex-shrink-0 shadow-lg ring-4 ring-emerald-600/5">
                                                <Image src={q.image.url} alt={q.image.alt || "Quote image"} fill className="object-cover" />
                                            </div>
                                        )}
                                        <div className="flex-1 text-center md:text-left">
                                            <QuoteIcon className="h-10 w-10 text-emerald-600/20 mb-4 mx-auto md:mx-0" />
                                            <p className="text-xl md:text-2xl font-medium italic leading-relaxed text-foreground">
                                                "{q.text || ''}"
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
        case 'two-column-text':
            const column1 = block?.content?.column1 || "";
            const safeColumn1 = DOMPurify.sanitize(column1);
            const column2 = block?.content?.column2 || "";
            const safeColumn2 = DOMPurify.sanitize(column2);
            return (
                <div className="rounded-lg grid md:grid-cols-2 gap-8 mb-6 bg-muted/40 border-l-4 border-emerald-900/2 p-4">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeColumn1 }}
                    />
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeColumn2 }}
                    />
                </div>
            );
        case 'three-column-text':
            const col1 = block?.content?.column1 || "";
            const safeCol1 = DOMPurify.sanitize(col1);
            const col2 = block?.content?.column2 || "";
            const safeCol2 = DOMPurify.sanitize(col2);
            const col3 = block?.content?.column3 || "";
            const safeCol3 = DOMPurify.sanitize(col3);
            return (
                <div className="grid md:grid-cols-3 gap-8 mb-6 bg-muted/40 border-l-4 border-emerald-600 p-4">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeCol1 }}
                    />
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeCol2 }}
                    />
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeCol3 }}
                    />
                </div>
            );
        case 'summary':
            const summaryHtml = block.content.summary || "";
            const safeSummary = DOMPurify.sanitize(summaryHtml);
            return (
                <div
                    tabIndex={0}
                    role="region"
                    aria-label="Lesson Summary"
                    className="my-6 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border-l-4 border-emerald-600 p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 transition-all"
                >
                    <h3 className="text-2xl font-semibold mb-3">Lesson Summary</h3>
                    <div
                        className="prose prose-sm max-w-none italic text-muted-foreground break-words overflow-hidden"
                        dangerouslySetInnerHTML={{ __html: safeSummary }}
                    />
                </div>
            );
        case 'image': {
            const isLoading = loadingIds.has(block.id);
            const imageUrl = block.content.url;
            return (
                <div className="relative aspect-video my-6 rounded-lg overflow-hidden bg-muted/30">
                    {isLoading ? (
                        <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                            Loading image ...
                        </div>
                    ) : imageUrl ? (
                        <Image src={imageUrl} alt={getSafeAltText(block.content.alt, "Lesson image")} fill className="object-contain" />
                    ) : (
                        <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
                    )}
                </div>
            );
        }
        case 'two-column-image': {
            const isLoading = loadingIds.has(block.id);

            return (
                <div className="grid grid-cols-2 gap-4 my-6 bg-muted/40 border-l-4 rounded-lg border-emerald-600 p-4">
                    {block.content.images.map((img: { url: string; alt: string }, i: number) => (
                        <div key={i} className="relative aspect-video rounded-lg overflow-hidden bg-muted/30">
                            {isLoading ? (
                                // Loader while images are being fetched
                                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                    Loading image ...
                                </div>
                            ) : img.url ? (
                                // Main image when URL exists
                                <Image
                                    src={img.url}
                                    alt={getSafeAltText(img.alt, `Lesson image ${i + 1}`)}
                                    fill
                                    className="object-contain"
                                />
                            ) : (
                                // Fallback default image
                                <Image
                                    src={defaultImageAsset}
                                    alt="Default image"
                                    fill
                                    className="object-contain"
                                />
                            )}
                        </div>
                    ))}
                </div>
            );
        }

        case 'four-column-image':
            const isLoadingFour = loadingIds.has(block.id);
            return (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-6 bg-muted/40 border-l-4 rounded-lg border-emerald-600 p-4">
                    {block.content.images.map((img: { url: string, alt: string }, i: number) => (
                        <div key={i} className="relative aspect-video rounded-lg overflow-hidden bg-muted/30">
                            {isLoadingFour ? (
                                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                    Loading image ...
                                </div>
                            ) : img.url ? (
                                <Image src={img.url} alt={getSafeAltText(img.alt, `Lesson image ${i + 1}`)} fill className="object-contain" />
                            ) : (
                                <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
                            )}
                        </div>
                    ))}
                </div>
            );
        case 'image-carousel': {
            const carouselImages = block.content?.images || [];
            if (carouselImages.length === 0) return null;
            return (
                <div className="my-10 px-12">
                    <Carousel className="w-full max-w-4xl mx-auto">
                        <CarouselContent>
                            {carouselImages.map((img: any, i: number) => (
                                <CarouselItem key={i}>
                                    <div className="relative aspect-video rounded-2xl overflow-hidden shadow-lg border border-emerald-600/10 group">
                                        {img.url ? (
                                            <Image src={img.url} alt={img.alt || "Carousel image"} fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
                                        ) : (
                                            <Image src={defaultImageAsset} alt="Default" fill className="object-cover" />
                                        )}
                                        {img.alt && (
                                            <div className="absolute bottom-0 inset-x-0 bg-black/60 backdrop-blur-sm p-4 text-white">
                                                <p className="text-sm font-medium">{img.alt}</p>
                                            </div>
                                        )}
                                    </div>
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                        {carouselImages.length > 1 && (
                            <>
                                <CarouselPrevious className="-left-6 bg-background hover:bg-emerald-50 hover:text-emerald-700 border-emerald-100" />
                                <CarouselNext className="-right-6 bg-background hover:bg-emerald-50 hover:text-emerald-700 border-emerald-100" />
                            </>
                        )}
                    </Carousel>
                </div>
            );
        }
        case 'three-column-image':
            const isLoading = loadingIds.has(block.id);
            return (
                <div className="grid grid-cols-3 gap-4 my-6 bg-muted/40 border-l-4 rounded-lg border-emerald-600 p-4">
                    {block.content.images.map((img: { url: string, alt: string }, i: number) => (
                        <div key={i} className="relative aspect-video rounded-lg overflow-hidden bg-muted/30">
                            {isLoading ? (
                                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                    Loading image ...
                                </div>
                            ) : img.url ? (
                                <Image src={img.url} alt={getSafeAltText(img.alt, `Lesson image ${i + 1}`)} fill className="object-contain" />
                            ) : (
                                <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
                            )}
                        </div>
                    ))}
                </div>
            );
        case 'image-text-bottom':
            const isLoading1 = loadingIds.has(block.id);
            const textH = block?.content?.text || "";
            const safeText = DOMPurify.sanitize(textH);
            return (
                <div className="my-6 space-y-4 bg-muted/40 border-l-4 rounded-lg border-emerald-600 p-4">
                    <div className="relative aspect-video rounded-lg overflow-hidden bg-muted/30 ">
                        {isLoading1 ? (
                            <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                Loading image ...
                            </div>
                        ) : block.content.image?.url ? (
                            <Image src={block.content.image.url} alt={getSafeAltText(block.content.image.alt, "Lesson image")} fill className="object-contain" />
                        ) : (
                            <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
                        )}
                    </div>
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeText }}
                    />
                </div>
            );
        case 'text-image-bottom':
            const isLoading2 = loadingIds.has(block.id);
            const textHt = block?.content?.text || "";
            const safeTextt = DOMPurify.sanitize(textHt);
            return (
                <div className="my-6 space-y-4 bg-muted/40 border-l-4 rounded-lg border-emerald-600 p-4">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeTextt }}
                    />
                    <div className="relative aspect-video rounded-lg overflow-hidden bg-muted/30">
                        {isLoading2 ? (
                            <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                Loading image ...
                            </div>
                        ) : block.content.image?.url ? (
                            <Image src={block.content.image.url} alt={getSafeAltText(block.content.image.alt, "Lesson image")} fill className="object-contain" />
                        ) : (
                            <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
                        )}
                    </div>
                </div>
            );
        case 'image-text-right':
            const isLoading3 = loadingIds.has(block.id);
            const textHrt = block?.content?.text || "";
            const safeTextrt = DOMPurify.sanitize(textHrt);
            return (
                <div className="grid md:grid-cols-2 gap-8 my-6 items-center bg-muted/40 border-l-4 rounded-lg border-emerald-600 p-4">
                    <div className="relative aspect-square rounded-lg overflow-hidden bg-muted/30">
                        {isLoading3 ? (
                            <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                Loading image ...
                            </div>
                        ) : block.content.image?.url ? (
                            <Image src={block.content.image.url} alt={getSafeAltText(block.content.image.alt, "Lesson image")} fill className="object-contain" />
                        ) : (
                            <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
                        )}
                    </div>
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeTextrt }}
                    />
                </div>
            );
        case 'text-image-left':
            const isLoading4 = loadingIds.has(block.id);
            const textLt = block?.content?.text || "";
            const safeTextlt = DOMPurify.sanitize(textLt);
            return (
                <div className="grid md:grid-cols-2 gap-8 my-6 items-center bg-muted/40 border-l-4 rounded-lg border-emerald-600 p-4">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeTextlt }}
                    />
                    <div className="relative aspect-square rounded-lg overflow-hidden bg-muted/30">
                        {isLoading4 ? (
                            <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                Loading image ...
                            </div>
                        ) : block.content.image?.url ? (
                            <Image src={block.content.image.url} alt={getSafeAltText(block.content.image.alt, "Lesson image")} fill className="object-contain" />
                        ) : (
                            <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
                        )}
                    </div>
                </div>
            );
        case 'video': {
            const isLoading = loadingIds.has(block.id);
            return (
                <div className="my-6 aspect-video relative rounded-lg overflow-hidden bg-muted/30">
                    {isLoading && (
                        <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                            Loading video ...
                        </div>
                    )}
                    {block.content.url ? (
                        <video src={block.content.url} controls className="w-full h-full rounded-lg object-contain" />
                    ) : (
                        <video src={defaultVideoAsset} controls className="w-full h-full rounded-lg object-contain" />
                    )}
                </div>
            );
        }
        case 'two-column-video':
            const isLoading5 = loadingIds.has(block.id);
            return (
                <div className="grid grid-cols-2 gap-4 my-6">
                    {block.content.videos.map((vid: { url: string }, i: number) => (
                        <div key={i} className="relative aspect-video rounded-lg overflow-hidden">
                            {isLoading5 ? (
                                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                    Loading video ...
                                </div>
                            ) : vid.url ? (
                                <video src={vid.url} controls className="w-full h-full object-cover" />
                            ) : (
                                <video src={defaultVideoAsset} controls className="w-full h-full object-cover" />
                            )}
                        </div>
                    ))}
                </div>
            );
        case 'three-column-video':
            const isLoading6 = loadingIds.has(block.id);
            return (
                <div className="grid grid-cols-3 gap-4 my-6">
                    {block.content.videos.map((vid: { url: string }, i: number) => (
                        <div key={i} className="relative aspect-video rounded-lg overflow-hidden">
                            {isLoading6 ? (
                                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                    Loading video ...
                                </div>
                            ) : vid.url ? (
                                <video src={vid.url} controls className="w-full h-full object-cover" />
                            ) : (
                                <video src={defaultVideoAsset} controls className="w-full h-full object-cover" />
                            )}
                        </div>
                    ))}
                </div>
            );
        case 'video-text-bottom':
            const isLoading7 = loadingIds.has(block.id);
            const textBt = block?.content?.text || "";
            const safeTextbt = DOMPurify.sanitize(textBt);
            return (
                <div className="my-6 space-y-4">
                    <div className="relative aspect-video rounded-lg overflow-hidden">
                        {isLoading7 ? (
                            <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                Loading video ...
                            </div>
                        ) : block.content.video.url ? (
                            <video src={block.content.video.url} controls className="w-full h-full object-cover" />
                        ) : (
                            <video src={defaultVideoAsset} controls className="w-full h-full object-cover" />
                        )}
                    </div>
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeTextbt }}
                    />
                </div>
            );
        case 'text-video-bottom':
            const isLoading8 = loadingIds.has(block.id);
            const textBtt = block?.content?.text || "";
            const safeTextbtt = DOMPurify.sanitize(textBtt);
            return (
                <div className="my-6 space-y-4">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeTextbtt }}
                    />
                    <div className="relative aspect-video rounded-lg overflow-hidden">
                        {isLoading8 ? (
                            <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                Loading video ...
                            </div>
                        ) : block.content.video.url ? (
                            <video src={block.content.video.url} controls className="w-full h-full object-cover" />
                        ) : (
                            <video src={defaultVideoAsset} controls className="w-full h-full object-cover" />
                        )}
                    </div>
                </div>
            );
        case 'video-text-right':
            const isLoading9 = loadingIds.has(block.id);
            const textRt = block?.content?.text || "";
            const safeTextrttt = DOMPurify.sanitize(textRt);
            return (
                <div className="grid md:grid-cols-2 gap-8 my-6 items-center">
                    <div className="relative aspect-square rounded-lg overflow-hidden">
                        {isLoading9 ? (
                            <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                Loading video ...
                            </div>
                        ) : block.content.video.url ? (
                            <video src={block.content.video.url} controls className="w-full h-full object-cover" />
                        ) : (
                            <video src={defaultVideoAsset} controls className="w-full h-full object-cover" />
                        )}
                    </div>
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeTextrttt }}
                    />
                </div>
            );
        case 'text-video-left':
            const isLoading10 = loadingIds.has(block.id);
            const textLtt = block?.content?.text || "";
            const safeTextltt = DOMPurify.sanitize(textLtt);
            return (
                <div className="grid md:grid-cols-2 gap-8 my-6 items-center">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeTextltt }}
                    />
                    <div className="relative aspect-square rounded-lg overflow-hidden">
                        {isLoading10 ? (
                            <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                Loading video ...
                            </div>
                        ) : block.content.video.url ? (
                            <video src={block.content.video.url} controls className="w-full h-full object-cover" />
                        ) : (
                            <video src={defaultVideoAsset} controls className="w-full h-full object-cover" />
                        )}
                    </div>
                </div>
            );
        case 'quiz':
            return <QuizRenderer questions={block.content} />;
        case 'flashcard':
            return <FlashcardPreview cards={block.content?.cards || block.content || []} />;
        case 'accordion':
            return (
                <AccordionPreview
                    items={block.content || []}
                />
            );
        case 'tabs':
            return <TabPreview tabs={block.content?.tabs || block.content || []} />;
        case 'timeline':
            return <TimelinePreview items={block.content?.items || []} />;
        case 'process':
            return <ProcessPreview content={block.content} />;
        case 'bar-chart':
        case 'line-chart':
        case 'pie-chart':
            return <ChartPreview type={block.type} content={block.content} />;
        default:
            return null;
    }
}