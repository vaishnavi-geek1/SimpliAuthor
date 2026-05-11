'use client';

import { useState } from "react";
import Image from 'next/image';
import { Block } from '@/types/course';
import { cn } from "@/lib/utils";
import { ImageIcon, Video, Quote as QuoteIcon, Megaphone, Info, Lock, AlertCircle, HelpCircle, CheckCircle, Lightbulb, MessageSquare, Copy, PictureInPicture } from "lucide-react";
import DOMPurify from "dompurify";
import QuizRenderer from './quiz/QuizRenderer';
import FlashCardsGridPreview from './flash_cards_grid/FlashCardsGridPreview';
import FlashCardsStackPreview from './flash_cards_stack/FlashCardsStackPreview';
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
import BannerImagePreview from './banner-image/BannerImagePreview';
import InteractiveImagePreview from './interactive-image/InteractiveImagePreview';
import ScenarioPreview from './scenario/ScenarioPreview';
import SortAndLearnPreview from './practice/SortAndLearnPreview';
import AttachmentPreview from './media/AttachmentPreview';
import { LibraryAudioPlayer } from "@/features/file-library/components/LibraryAudioPlayer";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
    getCheckpointButtonText,
    normalizeCheckpointContent,
} from "@/lib/checkpointUtils";
import { spacingBlockClassName } from "@/lib/spacingUtils";
import { useToast } from "@/hooks/use-toast";
const defaultImageAsset = "/polar-lights-5858656_1280.jpg";
const defaultVideoAsset = "/283431_tiny.mp4";

const getSafeAltText = (alt?: string, fallback: string = "Lesson image") => {
    const value = typeof alt === "string" ? alt.trim() : "";
    return value.length > 0 ? value : fallback;
};

export default function BlockRenderer({
    block,
    loadingIds,
    stepNumber,
    onMarkComplete,
    checkpointEnabled,
    onCheckpointContinue,
}: {
    block: Block,
    loadingIds: Set<string>,
    stepNumber?: number,
    onMarkComplete?: (blockId: string) => void,
    checkpointEnabled?: boolean,
    onCheckpointContinue?: (blockId: string) => void,
}) {
    const { toast } = useToast();
    const [checkedItems, setCheckedItems] = useState<Record<string, Set<number>>>({});
    const normalizeListItems = (raw: any): string[] => {
        if (Array.isArray(raw)) {
            return raw
                .map((item: any) => {
                    if (typeof item === "string") return item;
                    if (typeof item?.listItem === "string") return item.listItem;
                    if (typeof item?.content === "string") return item.content;
                    if (typeof item?.text === "string") return item.text;
                    return "";
                })
                .filter((item: string) => item.trim().length > 0);
        }
        if (Array.isArray(raw?.items)) {
            return normalizeListItems(raw.items);
        }
        return [];
    };

    const rawType = String(block.type || "");
    let lookupType = rawType;

    // Auto-normalize UPPERCASE_SNAKE to lowercase-kebab
    if (rawType === rawType.toUpperCase() && rawType.length > 0) {
        lookupType = rawType.toLowerCase().replace(/_/g, '-');
    }

    // Special exact-match fallbacks for BlockRenderer's mixed case statements
    const mapToUppercase: Record<string, string> = {
        'sort-and-learn': 'SORT_AND_LEARN',
        'resource-file': 'RESOURCE_FILE',
        'action-button': 'ACTION_BUTTON',
        'action-button-group': 'ACTION_BUTTON_GROUP',
        'code-example': 'CODE_EXAMPLE',
        'embed': 'EMBED',
        'audio-player': 'AUDIO_PLAYER',
        'banner-image': 'BANNER_IMAGE'
    };

    if (mapToUppercase[lookupType]) {
        lookupType = mapToUppercase[lookupType];
    }

    switch (lookupType) {
        case "section-break":
            return <div className="my-8 h-px w-full bg-border" />;
        case "step-marker":
            return (
                <div className="my-8 flex w-full items-center gap-3 text-emerald-900">
                    <div className="h-px flex-1 bg-emerald-200/90" />
                    <div
                        className="inline-flex h-8 w-8 flex-shrink-0 select-none items-center justify-center self-center rounded-full border border-emerald-300 bg-emerald-50 text-center text-xs font-bold leading-none text-emerald-700 tabular-nums shadow-sm"
                        aria-label={`Step ${stepNumber || 1}`}
                    >
                        {stepNumber || 1}
                    </div>
                    <div className="h-px flex-1 bg-emerald-200/90" />
                </div>
            );
        case "spacing":
            return <div className={cn("w-full", spacingBlockClassName(block.content, "preview"))} />;
        case "checkpoint": {
            const c = normalizeCheckpointContent(block.content);
            const canContinue = checkpointEnabled === true;
            const buttonText = getCheckpointButtonText(c);
            const shouldShowHint = c.completionType !== "none" && c.hintText.trim().length > 0;
            const safeHint = shouldShowHint
                ? DOMPurify.sanitize(c.hintText)
                : "";
            const hintPlainText = c.hintText?.trim() || "Complete the required content above before continuing.";
            if (!canContinue) {
                return (
                    <div className="my-6 sm:my-8 w-full min-w-0">
                        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3 border border-amber-200/80 bg-amber-50/60 px-3 py-2 sm:px-4 sm:py-2.5 rounded-sm">
                            <div className="shrink-0">
                                <Lock className="h-4 w-4 text-amber-700/80" />
                            </div>
                            <p className="text-center text-sm text-amber-900 break-words">
                                {hintPlainText}
                            </p>
                            <div className="h-4 w-4 shrink-0" aria-hidden />
                        </div>
                    </div>
                );
            }
            return (
                <div className="my-6 sm:my-8 w-full min-w-0">
                    <div
                        className="rounded-xl border border-amber-200/80 bg-amber-50/90 shadow-sm 
                        flex flex-col overflow-hidden
                        sm:static sticky bottom-3 z-20
                    "
                    >
                        {safeHint ? (
                            <div className="p-3 sm:p-4 pb-0 sm:pb-2 min-w-0 max-sm:max-h-[min(50vh,14rem)] max-sm:overflow-y-auto">
                                <div
                                    className="prose prose-sm max-w-none text-amber-900/90 break-words [&_p]:my-1"
                                    dangerouslySetInnerHTML={{ __html: safeHint }}
                                />
                            </div>
                        ) : null}
                        <div
                            className="p-3 sm:p-4 border-t border-amber-200/60 bg-amber-50/95
                            flex flex-col sm:flex-row sm:justify-end sm:items-center gap-2"
                        >
                            <Button
                                type="button"
                                className="w-full min-h-11 sm:min-h-9 sm:min-w-[min(100%,10rem)] shrink-0"
                                disabled={!canContinue}
                                aria-disabled={!canContinue}
                                onClick={() => {
                                    if (!canContinue) return;
                                    onCheckpointContinue?.(block.id);
                                }}
                            >
                                {buttonText}
                            </Button>
                        </div>
                    </div>
                </div>
            );
        }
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
        case 'text-with-subheading':
        case 'TEXT_WITH_SUBHEADING':
        case 'subheading-with-paragraph':
            const subHeading = block?.content?.subheading || block?.content?.heading || "";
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
        case 'subheading-only':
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
            const content = (typeof block.content === 'object' && block.content !== null) ? block.content : { text: block.content };
            const text = typeof content.text === 'string' ? content.text : (typeof content === 'string' ? content : "");
            const qImgUrl = content?.image?.url;
            return (
                <div className={cn(
                    "my-6 md:my-10 rounded-2xl bg-muted/30 p-6 md:p-12 border transition-all duration-300",
                    lookupType === 'quote-boxed'
                        ? "border-emerald-600/30 shadow-md"
                        : "border-emerald-600/10 border-l-4 md:border-l-8 border-l-emerald-600 shadow-sm",
                    "flex flex-col items-center text-center gap-6 md:gap-8"
                )}>
                    {content?.author && (
                        <div className="flex flex-col items-center gap-2 md:gap-3">
                            <p className={cn(
                                "font-semibold text-emerald-700 tracking-wide uppercase",
                                lookupType === 'quote-large-text' ? "text-base md:text-lg" : "text-sm md:text-base"
                            )}>
                                {content.author}
                            </p>
                            <div className="h-1 w-8 md:w-12 bg-emerald-600/20 rounded-full" />
                        </div>
                    )}
                    <div className="max-w-4xl space-y-4 md:space-y-6">
                        <QuoteIcon className="h-8 w-8 md:h-12 md:w-12 text-emerald-600/10 mx-auto" />
                        <p className={cn(
                            "italic text-foreground leading-relaxed break-words",
                            lookupType === 'quote-large-text'
                                ? "text-xl md:text-4xl font-bold tracking-tight"
                                : "text-lg md:text-2xl font-medium"
                        )}>
                            "{text}"
                        </p>
                    </div>
                    {qImgUrl && (
                        <div className="relative w-20 h-20 md:w-32 md:h-32 rounded-full overflow-hidden flex-shrink-0 border-4 border-white shadow-xl ring-4 ring-emerald-600/5">
                            <Image src={qImgUrl} alt={content.image?.alt || "Quote image"} fill className="object-cover" unoptimized />
                        </div>
                    )}
                </div>
            );
        }
        case 'quote-carousel':
        case 'QUOTE_CAROUSEL': {
            const quotes = block.content?.quotes || [];
            if (quotes.length === 0) return null;
            return (
                <div className="my-6 md:my-10 px-4 md:px-12">
                    <Carousel className="w-full max-w-4xl mx-auto">
                        <CarouselContent>
                            {quotes.map((q: any, i: number) => (
                                <CarouselItem key={i}>
                                    <div className="flex flex-col items-center text-center gap-6 p-6 md:p-8 bg-muted/40 rounded-2xl border border-emerald-600/10 h-full">
                                        {q.author && (
                                            <div className="flex flex-col items-center gap-2">
                                                <p className="text-sm md:text-lg font-semibold text-emerald-700 tracking-wide uppercase">
                                                    {q.author}
                                                </p>
                                                <div className="h-px w-6 md:w-8 bg-emerald-600/30" />
                                            </div>
                                        )}
                                        <div className="flex-1 max-w-2xl">
                                            <QuoteIcon className="h-8 w-8 md:h-10 md:w-10 text-emerald-600/20 mb-3 md:mb-4 mx-auto" />
                                            <p className="text-lg md:text-2xl font-medium italic leading-relaxed text-foreground break-words">
                                                "{q.text || ''}"
                                            </p>
                                        </div>
                                        {q.image?.url && (
                                            <div className="relative w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden flex-shrink-0 shadow-lg ring-4 ring-emerald-600/5">
                                                <Image src={q.image.url} alt={q.image.alt || "Quote image"} fill className="object-cover" unoptimized />
                                            </div>
                                        )}
                                    </div>
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                        {quotes.length > 1 && (
                            <>
                                <CarouselPrevious className="-left-4 md:-left-6 bg-background/50 backdrop-blur-sm hover:bg-emerald-50 hover:text-emerald-700 border-emerald-100 hidden sm:flex" />
                                <CarouselNext className="-right-4 md:-right-6 bg-background/50 backdrop-blur-sm hover:bg-emerald-50 hover:text-emerald-700 border-emerald-100 hidden sm:flex" />
                            </>
                        )}
                    </Carousel>
                </div>
            );
        }
        case 'quote-bg-image':
        case 'quote-with-image':
        case 'QUOTE_WITH_IMAGE': {
            const bgUrl = block.content?.backgroundImage?.url || block.content?.bgImage?.url;
            const avatarUrl = block.content?.avatar?.url;
            const overlay = block.content?.overlay || { type: "DARK", opacity: 0.5 };
            const quoteText = block.content?.quoteText || block.content?.quote || '';
            const authorName = block.content?.authorName || block.content?.author || '';

            const getOverlayClass = () => {
                switch (overlay.type) {
                    case "LIGHT": return "bg-white";
                    case "COLOR": return "bg-emerald-600";
                    default: return "bg-black";
                }
            };

            return (
                <div className="my-6 md:my-10 relative rounded-3xl overflow-hidden min-h-[320px] md:min-h-[400px] flex items-center justify-center p-4 md:p-8 shadow-2xl group">
                    {bgUrl ? (
                        <Image src={bgUrl} alt={block.content?.backgroundImage?.altText || "Background"} fill className="object-cover transition-transform duration-700 group-hover:scale-105" unoptimized />
                    ) : (
                        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900 to-slate-900" />
                    )}

                    {/* Overlay */}
                    <div
                        className={cn("absolute inset-0 z-0 transition-opacity", getOverlayClass())}
                        style={{ opacity: overlay.opacity }}
                    />

                    <div className={cn(
                        "relative z-10 max-w-2xl w-full backdrop-blur-md border p-6 md:p-12 rounded-2xl shadow-xl text-center mx-2",
                        overlay.type === "LIGHT" ? "bg-white/10 border-black/10" : "bg-white/10 border-white/20"
                    )}>
                        <QuoteIcon className={cn(
                            "h-10 w-10 md:h-12 md:w-12 mb-4 md:mb-6 mx-auto",
                            overlay.type === "LIGHT" ? "text-emerald-600/50" : "text-emerald-400/50"
                        )} />
                        <p className={cn(
                            "text-xl md:text-3xl font-serif italic leading-tight break-words",
                            overlay.type === "LIGHT" ? "text-slate-900" : "text-white"
                        )}>
                            "{quoteText}"
                        </p>

                        <div className="mt-6 md:mt-8 flex flex-col items-center">
                            {avatarUrl && (
                                <div className={cn(
                                    "relative w-12 h-12 md:w-16 md:h-16 rounded-full overflow-hidden border-2 mb-2 md:mb-3 shadow-lg",
                                    overlay.type === "LIGHT" ? "border-emerald-600" : "border-emerald-400"
                                )}>
                                    <Image src={avatarUrl} alt={authorName || "Author"} fill className="object-cover" unoptimized />
                                </div>
                            )}
                            {authorName && (
                                <p className={cn(
                                    "text-base md:text-lg font-bold tracking-tight",
                                    overlay.type === "LIGHT" ? "text-emerald-700" : "text-emerald-400"
                                )}>
                                    {authorName}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            );
        }
        case 'table':
        case 'TABLE': {
            let content = block.content || {};
            if (typeof content === 'string') {
                try {
                    content = JSON.parse(content);
                } catch (e) {
                    console.error("Failed to parse table content:", e);
                    content = {};
                }
            }
            const config = content.config || {};
            const isBordered = config.bordered !== false;
            const hasHeaderColumn = config.hasHeaderColumn === true;

            let tableData: any[][] = [];
            let hasHeaderRow = config.hasHeaderRow ?? content.hasHeader ?? true;

            if (Array.isArray(content.data)) {
                tableData = content.data;
            } else if (Array.isArray(content.rows)) {
                if (Array.isArray(content.columns) && content.columns.length > 0) {
                    tableData = [content.columns, ...content.rows];
                    hasHeaderRow = true;
                } else {
                    tableData = content.rows;
                }
            }

            if (tableData.length === 0) return null;

            const renderCell = (cell: any, isHeader: boolean = false) => {
                const cellContent = typeof cell === 'string' ? cell : (cell?.content || "");
                const hAlign = cell?.hAlign || (isHeader ? 'center' : 'left');
                const vAlign = cell?.vAlign || 'middle';

                return (
                    <div
                        className={cn(
                            "w-full break-words",
                            hAlign === 'center' ? "text-center" : hAlign === 'right' ? "text-right" : "text-left",
                            vAlign === 'top' ? "align-top" : vAlign === 'bottom' ? "align-bottom" : "align-middle"
                        )}
                        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(cellContent) }}
                    />
                );
            };

            const headerRow = hasHeaderRow ? tableData[0] : null;
            const bodyRows = hasHeaderRow ? tableData.slice(1) : tableData;

            return (
                <div className={cn(
                    "my-8 overflow-hidden rounded-xl bg-background shadow-md transition-all",
                    isBordered ? "border border-slate-200" : ""
                )}>
                    <div className="overflow-x-auto">
                        <Table className={cn("w-full border-collapse table-fixed", isBordered && "[&_td]:border [&_td]:border-slate-200 [&_th]:border [&_th]:border-slate-200")} aria-label="Data Table">
                            {headerRow && (
                                <TableHeader className="bg-slate-50/50">
                                    <TableRow className={cn(isBordered && "border-b border-slate-200")}>
                                        {headerRow.map((cell: any, i: number) => (
                                            <TableHead key={i} scope="col" className="h-auto p-4 font-bold text-primary uppercase tracking-wider text-xs">
                                                {renderCell(cell, true)}
                                            </TableHead>
                                        ))}
                                    </TableRow>
                                </TableHeader>
                            )}
                            <TableBody>
                                {bodyRows.map((row: any[], i: number) => (
                                    <TableRow key={i} className={cn("hover:bg-slate-50/30 transition-colors", isBordered && "border-b last:border-b-0 border-slate-200")}>
                                        {row.map((cell: any, j: number) => {
                                            const isHeaderCol = hasHeaderColumn && j === 0;
                                            return (
                                                <TableCell
                                                    key={j}
                                                    scope={isHeaderCol ? "row" : undefined}
                                                    className={cn(
                                                        "p-4 text-sm min-h-[48px]",
                                                        isHeaderCol ? "bg-slate-50/50 font-bold text-slate-900" : "text-slate-700"
                                                    )}
                                                >
                                                    {renderCell(cell)}
                                                </TableCell>
                                            );
                                        })}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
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
                        <Image src={imageUrl} alt={getSafeAltText(block.content.alt, "Lesson image")} fill className="object-contain" unoptimized />
                    ) : (
                        <Image src={defaultImageAsset} alt="Image" fill className="object-contain" unoptimized />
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
                                    unoptimized
                                />
                            ) : (
                                // Fallback default image
                                <Image
                                    src={defaultImageAsset}
                                    alt="Default image"
                                    fill
                                    className="object-contain"
                                    unoptimized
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
                    {block.content.images.map((img: { url: string, alt: string, caption?: string }, i: number) => (
                        <div key={i} className="space-y-3">
                            <div className="relative aspect-video rounded-lg overflow-hidden bg-muted/30">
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
                            {img.caption && (
                                <p className="text-center text-xs text-muted-foreground italic line-clamp-2 px-1">
                                    {img.caption}
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            );
        case 'image-carousel': {
            const carouselItems = Array.isArray(block.content?.items) ? block.content.items : (Array.isArray(block.content?.images) ? block.content.images : []);
            if (carouselItems.length === 0) return null;
            return (
                <div className="my-10 px-12">
                    <Carousel className="w-full max-w-4xl mx-auto">
                        <CarouselContent>
                            {carouselItems.map((img: any, i: number) => (
                                <CarouselItem key={i}>
                                    <div className="relative aspect-video rounded-2xl overflow-hidden shadow-lg border border-emerald-600/10 group">
                                        {img.url ? (
                                            <Image src={img.url} alt={img.alt || img.altText || "Carousel image"} fill className="object-cover transition-transform duration-500 group-hover:scale-105" unoptimized />
                                        ) : (
                                            <Image src={defaultImageAsset} alt="Default" fill className="object-cover" unoptimized />
                                        )}
                                        {img.caption && (
                                            <div className="absolute bottom-0 inset-x-0 bg-black/60 backdrop-blur-sm p-4 text-white">
                                                <p className="text-sm font-medium">{img.caption}</p>
                                            </div>
                                        )}
                                    </div>
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                        {carouselItems.length > 1 && (
                            <>
                                <CarouselPrevious onClick={() => onMarkComplete?.(block.id)} className="-left-6 bg-background hover:bg-emerald-50 hover:text-emerald-700 border-emerald-100" />
                                <CarouselNext onClick={() => onMarkComplete?.(block.id)} className="-right-6 bg-background hover:bg-emerald-50 hover:text-emerald-700 border-emerald-100" />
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
                        <video src={block.content.url} controls onEnded={() => onMarkComplete?.(block.id)} className="w-full h-full rounded-lg object-contain" />
                    ) : (
                        <video src={defaultVideoAsset} controls onEnded={() => onMarkComplete?.(block.id)} className="w-full h-full rounded-lg object-contain" />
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
        case 'quiz-single-choice':
        case 'quiz-multiple-choice':
        case 'quiz-true-false':
        case 'quiz-fill-in-the-blanks':
        case 'quiz-drag-and-drop':
            return <QuizRenderer questions={block.content} onComplete={() => onMarkComplete?.(block.id)} />;
        case 'flash_cards_grid':
        case 'flash-cards-grid':
            return <FlashCardsGridPreview cards={block.content?.cards || block.content || []} onInteraction={() => onMarkComplete?.(block.id)} />;
        case 'flash_cards_stack':
        case 'flash-cards-stack':
            return <FlashCardsStackPreview cards={block.content?.cards || block.content || []} onInteraction={() => onMarkComplete?.(block.id)} />;
        case 'accordion':
            return (
                <AccordionPreview
                    items={block.content || []}
                    onInteraction={() => onMarkComplete?.(block.id)}
                />
            );
        case 'tabs':
        case 'tab':
            return <TabPreview tabs={block.content?.tabs || block.content || []} onInteraction={() => onMarkComplete?.(block.id)} />;
        case 'timeline':
        case 'timeline-view':
        case 'TIMELINE_VIEW':
            return <TimelinePreview items={Array.isArray(block.content) ? block.content : []} />;
        case 'step-flow':
        case 'STEP_FLOW':
            {
                let parsedContent = block.content;
                try {
                    while (typeof parsedContent === 'string') {
                        parsedContent = JSON.parse(parsedContent);
                    }
                } catch (e) {
                    console.error("Failed to parse STEP_FLOW content", e);
                    parsedContent = [];
                }
                const processItems = Array.isArray(parsedContent) ? parsedContent : (Array.isArray(parsedContent?.items) ? parsedContent.items : (Array.isArray(parsedContent?.steps) ? parsedContent.steps : []));
                return <ProcessPreview content={processItems} onComplete={() => onMarkComplete?.(block.id)} />;
            }

        case 'bar-chart':
        case 'line-chart':
        case 'pie-chart':
        case 'BAR_CHART':
        case 'LINE_CHART':
        case 'trend-chat':
        case 'TREND_CHAT':
        case 'PIE_CHART':
        case 'distribution-chat':
        case 'DISTRIBUTION_CHAT': {
            let chartType = lookupType;
            if (lookupType === 'TREND_CHAT') chartType = 'line-chart';
            if (lookupType === 'DISTRIBUTION_CHAT') chartType = 'pie-chart';
            return <ChartPreview type={chartType as any} content={block.content} />;
        }
        case 'bulleted-list':
        case 'checkbox-list':
        case 'number-list':
        case 'BULLETED_LIST':
        case 'NUMBERED_LIST':
        case 'CHECKBOX_LIST': {
            const items = normalizeListItems(block.content);
            const normalizedListType = String((block as any)?.content?.listType || "").toLowerCase();
            const renderMode =
                (lookupType === "checkbox-list" || lookupType === "CHECKBOX_LIST")
                    ? "checkbox"
                    : (lookupType === "number-list" || lookupType === "NUMBERED_LIST")
                        ? "number"
                        : (lookupType === "bulleted-list" || lookupType === "BULLETED_LIST")
                            ? "bullet"
                            : normalizedListType === "checkbox"
                                ? "checkbox"
                                : normalizedListType === "number" || normalizedListType === "numbered"
                                    ? "number"
                                    : "bullet";
            if (items.length === 0) {
                return (
                    <div className="my-6 rounded-lg bg-muted/30 border-l-4 border-emerald-600 p-4 text-sm text-muted-foreground">
                        No list items available.
                    </div>
                );
            }
            return (
                <div className="my-6 rounded-lg bg-muted/40 border-l-4 border-emerald-600 p-4">
                    {renderMode === "checkbox" ? (
                        <div className="space-y-2 text-muted-foreground">
                            {items.map((item, index) => (
                                <div key={`${block.id}-list-${index}`} className="flex items-start gap-2">
                                    <input
                                        type="checkbox"
                                        checked={checkedItems[block.id]?.has(index) || false}
                                        onChange={(e) => {
                                            setCheckedItems((prev) => {
                                                const next = { ...prev };
                                                const current = new Set(next[block.id] || []);
                                                if (e.target.checked) current.add(index);
                                                else current.delete(index);
                                                next[block.id] = current;
                                                if (current.size === items.length) onMarkComplete?.(block.id);
                                                return next;
                                            });
                                        }}
                                        className="mt-1 h-4 w-4 rounded border-gray-300 flex-shrink-0"
                                    />
                                    <div
                                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
                                        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(item) }}
                                    />
                                </div>
                            ))}
                        </div>
                    ) : renderMode === "number" ? (
                        <ol className="list-decimal pl-5 space-y-2 text-muted-foreground">
                            {items.map((item, index) => (
                                <li
                                    key={`${block.id}-list-${index}`}
                                    className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
                                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(item) }}
                                />
                            ))}
                        </ol>
                    ) : (
                        <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                            {items.map((item, index) => (
                                <li
                                    key={`${block.id}-list-${index}`}
                                    className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
                                    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(item) }}
                                />
                            ))}
                        </ul>
                    )}
                </div>
            );
        }
        case "ANNOUNCEMENT":
        case "announcement": {
            const content = (typeof block.content === 'object' && block.content !== null) ? block.content : { text: block.content };
            const text = typeof content.text === 'string' ? content.text : (typeof content === 'string' ? content : "");
            const safeHtml = DOMPurify.sanitize(text);
            return (
                <div
                    className="my-6 md:my-10 py-6 md:py-12 rounded-2xl text-center relative overflow-hidden shadow-sm border border-gray-100 bg-gray-50 px-6 w-full"
                >

                    <div
                        className="prose prose-sm md:prose-lg max-w-full md:max-w-2xl mx-auto relative z-10 font-medium italic break-words w-full [&_*]:break-words"
                        dangerouslySetInnerHTML={{ __html: safeHtml }}
                    />
                </div>
            );
        }
        case "ANNOUNCEMENT_NOTE":
        case "announcement-note":
        case "callout-note": {
            const content = (typeof block.content === 'object' && block.content !== null) ? block.content : { text: block.content };
            const text = typeof content.text === 'string' ? content.text : (typeof content === 'string' ? content : "");
            const safeHtml = DOMPurify.sanitize(text);

            const IconComp = (() => {
                switch (content.icon) {
                    case "alert": return AlertCircle;
                    case "help": return HelpCircle;
                    case "success": return CheckCircle;
                    case "idea": return Lightbulb;
                    case "quote": return MessageSquare;
                    default: return Info;
                }
            })();

            return (
                <div
                    className="my-4 md:my-8 p-4 md:p-6 rounded-xl flex gap-3 md:gap-5 items-start bg-blue-50/40 border border-blue-100/50 shadow-sm w-full overflow-hidden"
                >
                    <div className="p-1.5 md:p-3 bg-white rounded-lg shadow-sm flex-shrink-0">
                        <IconComp className="h-4 w-4 md:h-6 md:w-6 text-blue-500" />
                    </div>
                    <div
                        className="prose prose-xs md:prose-base max-w-none break-words leading-relaxed flex-1 pt-0.5 [&_*]:break-words"
                        dangerouslySetInnerHTML={{ __html: safeHtml }}
                    />
                </div>
            );
        }
        case 'BANNER_IMAGE':
            return <BannerImagePreview content={block.content} />;
        case 'INTERACTIVE_IMAGE':
        case 'interactive-image':
            return <InteractiveImagePreview block={block} />;
        case 'SCENARIO':
        case 'scenario':
            return <ScenarioPreview block={block} />;
        case 'ACTION_BUTTON': {
            const { buttonText, supportingText, actionType, destination } = block.content;
            const displayLabel = buttonText && buttonText.length > 20
                ? `${buttonText.substring(0, 20)}...`
                : (buttonText || "Button Label");

            const handleAction = () => {
                if (!destination && actionType !== 'EXIT_COURSE') return;

                switch (actionType) {
                    case 'WEB_LINK':
                    case 'INTERNAL_LINK':
                        window.open(destination, '_blank');
                        break;
                    case 'EMAIL': {
                        const lessonTitle = typeof document !== 'undefined'
                            ? (document.querySelector('h1')?.textContent || document.title || '')
                            : '';
                        const subjectParam = lessonTitle ? `?subject=${encodeURIComponent(lessonTitle)}` : '';
                        window.location.href = `mailto:${destination}${subjectParam}`;
                        break;
                    }
                    case 'NAVIGATE_LESSON':
                        if (typeof window !== 'undefined') {
                            window.location.hash = `#lesson-${destination}`;
                        }
                        break;
                    case 'EXIT_COURSE':
                        window.close();
                        // Also try LMS exit if available
                        if ((window as any).SCORM) {
                            (window as any).SCORM.terminate();
                        }
                        break;
                    default:
                        break;
                }
            };

            return (
                <div className="my-8 w-full">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-8 rounded-2xl bg-slate-50 border border-slate-200 shadow-sm transition-all hover:shadow-md">
                        {supportingText && (
                            <div className="flex-1 min-w-0">
                                <p className="text-slate-600 text-lg leading-relaxed break-words">
                                    {supportingText}
                                </p>
                            </div>
                        )}
                        <div className={cn(
                            "flex-shrink-0 flex justify-center md:justify-end",
                            !supportingText && "w-full"
                        )}>
                            <Button
                                onClick={handleAction}
                                className={cn(
                                    "h-12 px-8 rounded-xl font-semibold text-lg shadow-lg transition-transform active:scale-95",
                                    !supportingText ? "w-full md:w-auto" : "w-full md:w-auto"
                                )}
                                title={buttonText}
                            >
                                {displayLabel}
                            </Button>
                        </div>
                    </div>
                </div>
            );
        }
        case 'ACTION_BUTTON_GROUP': {
            const stackButtons = (Array.isArray(block.content?.buttons) ? block.content.buttons : (Array.isArray(block.content?.items) ? block.content.items : []))
                .sort((a: any, b: any) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));

            const handleAction = (actionType: string, destination: string) => {
                if (!destination && actionType !== 'EXIT_COURSE') return;

                switch (actionType) {
                    case 'WEB_LINK':
                    case 'INTERNAL_LINK':
                        window.open(destination, '_blank');
                        break;
                    case 'EMAIL': {
                        const lessonTitle = typeof document !== 'undefined'
                            ? (document.querySelector('h1')?.textContent || document.title || '')
                            : '';
                        const subjectParam = lessonTitle ? `?subject=${encodeURIComponent(lessonTitle)}` : '';
                        window.location.href = `mailto:${destination}${subjectParam}`;
                        break;
                    }
                    case 'NAVIGATE_LESSON':
                        if (typeof window !== 'undefined') {
                            window.location.hash = `#lesson-${destination}`;
                        }
                        break;
                    case 'EXIT_COURSE':
                        window.close();
                        if ((window as any).SCORM) {
                            (window as any).SCORM.terminate();
                        }
                        break;
                    default:
                        break;
                }
            };

            return (
                <div className="my-8 w-full space-y-4">
                    {stackButtons.length === 0 ? (
                        <div className="p-8 border-2 border-dashed border-slate-200 rounded-2xl flex items-center justify-center text-slate-400 italic bg-slate-50/50">
                            No buttons added to this group
                        </div>
                    ) : (
                        stackButtons.map((item: any, idx: number) => {
                            const displayLabel = item.buttonText && item.buttonText.length > 20
                                ? `${item.buttonText.substring(0, 20)}...`
                                : (item.buttonText || "Button Label");

                            return (
                                <div key={item.id || idx} className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-8 rounded-2xl bg-slate-50 border border-slate-200 shadow-sm transition-all hover:shadow-md">
                                    {item.supportingText && (
                                        <div className="flex-1 min-w-0">
                                            <p className="text-slate-600 text-lg leading-relaxed break-words">
                                                {item.supportingText}
                                            </p>
                                        </div>
                                    )}
                                    <div className={cn(
                                        "flex-shrink-0 flex justify-center md:justify-end",
                                        !item.supportingText && "w-full"
                                    )}>
                                        <Button
                                            onClick={() => handleAction(item.actionType, item.destination)}
                                            className={cn(
                                                "h-12 px-8 rounded-xl font-semibold text-lg shadow-lg transition-transform active:scale-95",
                                                "w-full md:w-64 truncate"
                                            )}
                                            title={item.buttonText}
                                        >
                                            {displayLabel}
                                        </Button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            );
        }
        case 'RESOURCE_FILE':
            return <AttachmentPreview content={block.content} isAuthoring={false} />;
        case 'AUDIO_PLAYER': {
            const { url, title, caption } = block.content;
            return (
                <div className="my-8 w-full space-y-4">
                    {title && <h4 className="font-bold text-xl text-slate-900 px-1">{title}</h4>}
                    <div className="p-6 rounded-2xl border bg-slate-50 shadow-sm">
                        <LibraryAudioPlayer url={url} name={title || "Audio Track"} />
                    </div>
                    {caption && (
                        <div
                            className="prose prose-base max-w-none text-slate-600 leading-relaxed [&_p]:m-0 px-1"
                            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(caption) }}
                        />
                    )}
                </div>
            );
        }
        case 'EMBED': {
            const { embedUrl, title, description, showMetaData, provider } = block.content;
            if (!embedUrl) return null;
            return (
                <div className="my-10 w-full space-y-6">
                    {showMetaData && provider && (
                        <div className="flex items-center gap-2 px-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{provider}</span>
                        </div>
                    )}
                    <div className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl border border-slate-100 bg-black">
                        <iframe
                            src={embedUrl}
                            className="absolute inset-0 w-full h-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                        />
                    </div>
                    {showMetaData && (title || description) && (
                        <div className="space-y-2 px-1 max-w-4xl">
                            {title && <h3 className="font-bold text-2xl text-slate-900 leading-tight">{title}</h3>}
                            {description && (
                                <p className="text-lg text-slate-600 leading-relaxed">{description}</p>
                            )}
                        </div>
                    )}
                </div>
            );
        }
        case 'CODE_EXAMPLE': {
            const { code, supportingText } = block.content;
            return (
                <div className="my-8 w-full group">
                    <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900 shadow-sm transition-all hover:shadow-md">
                        {/* Header/Utility bar */}
                        <div className="flex items-center justify-between px-4 py-2 bg-slate-800/50 border-b border-slate-700/50">
                            <div className="flex gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-full bg-red-500/80"></div>
                                <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80"></div>
                                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80"></div>
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => {
                                        navigator.clipboard.writeText(code);
                                        toast({ title: "Copied to clipboard", description: "Code has been copied successfully." });
                                    }}
                                    className="text-[10px] font-mono text-slate-400 hover:text-emerald-400 transition-colors uppercase tracking-widest flex items-center gap-1.5"
                                >
                                    <Copy className="h-3 w-3" />
                                    Copy
                                </button>
                                <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Code Example</div>
                            </div>
                        </div>

                        {/* Code Container */}
                        <div className="relative">
                            <pre className="p-6 overflow-x-auto font-mono text-sm leading-relaxed text-slate-100 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
                                <code className="block whitespace-pre-wrap break-words">
                                    {code}
                                </code>
                            </pre>
                        </div>
                    </div>

                    {supportingText && (
                        <div className="mt-3 px-1">
                            <p className="text-slate-500 text-sm italic leading-relaxed break-words">
                                {supportingText}
                            </p>
                        </div>
                    )}
                </div>
            );
        }
        case 'RESOURCE_FILE':
            return <AttachmentPreview content={block.content} isAuthoring={true} />;
        case 'SORT_AND_LEARN':
            return <SortAndLearnPreview block={block} />;
        default:
            return null;
    }
}