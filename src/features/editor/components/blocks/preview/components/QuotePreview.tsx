import React, { memo, useState } from "react";
import Image from "next/image";
import { Quote as QuoteIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { Block } from "@/types/course";
import { cn } from "@/lib/utils";

interface QuotePreviewProps {
  block: Block;
}

export const QuotePreview = memo(({ block }: QuotePreviewProps) => {
  const { type, content } = block;

  switch (type) {
    case "QUOTE":
    case "QUOTE_LARGE_TEXT":
    case "QUOTE_BOXED":
    case "quote":
    case "quote-large-text":
    case "quote-boxed": {
      const imgUrl = (content as any)?.image?.url;
      return (
        <div className="flex flex-col items-center gap-4 text-center py-2 px-4">
          {imgUrl && (
            <div className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0 border bg-muted">
              <Image src={imgUrl} alt={(content as any).image?.alt || "Quote image"} fill sizes="64px" className="object-cover" unoptimized />
            </div>
          )}
          <div className="space-y-3 max-w-xl">
            <p
              className={cn(
                "italic text-muted-foreground break-words",
                type === "quote-large-text" ? "text-xl font-semibold" : "text-sm"
              )}
            >
              "{(content as any).text || 'Quote text'}"
            </p>
            {(content as any).author && (
              <p className="text-xs font-medium text-foreground">
                - {(content as any).author}
              </p>
            )}
          </div>
        </div>
      );
    }

    case "QUOTE_CAROUSEL":
    case "quote-carousel": {
      return <QuoteCarouselPreview quotes={(content as any)?.quotes || []} />;
    }

    case "QUOTE_WITH_IMAGE":
    case "quote-bg-image": {
      const bgUrl = (content as any)?.backgroundImage?.url;
      const avatarUrl = (content as any)?.avatar?.url;
      const overlay = (content as any)?.overlay || { type: "DARK", opacity: 0.5 };
      const quoteText = (content as any)?.quoteText || (content as any)?.quote || '';
      const authorName = (content as any)?.authorName || (content as any)?.author || '';

      const getOverlayClass = () => {
        switch (overlay.type) {
          case "LIGHT": return "bg-white";
          case "COLOR": return "bg-emerald-600";
          default: return "bg-black";
        }
      };

      return (
        <div className="relative rounded-3xl overflow-hidden min-h-[400px] flex items-center justify-center p-8 border shadow-2xl group">
          {bgUrl ? (
            <Image src={bgUrl} alt={(content as any).backgroundImage?.altText || "Background"} fill sizes="100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" unoptimized />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-900 to-slate-900" />
          )}

          {/* Overlay */}
          <div
            className={cn("absolute inset-0 z-0 transition-opacity", getOverlayClass())}
            style={{ opacity: overlay.opacity }}
          />

          <div className={cn(
            "relative z-10 max-w-2xl w-full backdrop-blur-md border p-8 md:p-12 rounded-2xl shadow-xl text-center",
            overlay.type === "LIGHT" ? "bg-white/10 border-black/10" : "bg-white/10 border-white/20"
          )}>
            <QuoteIcon className={cn(
              "h-12 w-12 mb-6 mx-auto",
              overlay.type === "LIGHT" ? "text-emerald-600/50" : "text-emerald-400/50"
            )} />
            <p className={cn(
              "text-2xl md:text-3xl font-serif italic leading-tight",
              overlay.type === "LIGHT" ? "text-slate-900" : "text-white"
            )}>
              "{quoteText || 'Quote text'}"
            </p>

            <div className="mt-8 flex flex-col items-center">
              {avatarUrl && (
                <div className={cn(
                  "relative w-16 h-16 rounded-full overflow-hidden border-2 mb-3 shadow-lg",
                  overlay.type === "LIGHT" ? "border-emerald-600" : "border-emerald-400"
                )}>
                  <Image src={avatarUrl} alt={authorName || "Author"} fill sizes="64px" className="object-cover" unoptimized />
                </div>
              )}
              {authorName && (
                <p className={cn(
                  "text-lg font-bold tracking-tight",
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

    default:
      return null;
  }
});

QuotePreview.displayName = "QuotePreview";

function QuoteCarouselPreview({ quotes }: { quotes: any[] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!Array.isArray(quotes) || quotes.length === 0) {
    return (
      <div className="flex items-center justify-center p-8 border rounded-lg bg-muted/20 italic text-muted-foreground text-sm">
        <QuoteIcon className="h-4 w-4 mr-2 opacity-50" />
        No quotes added yet
      </div>
    );
  }

  const currentQuote = quotes[activeIndex] || quotes[0];

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center px-2">
        <p className="text-[10px] font-bold uppercase text-emerald-600">
          Quote {activeIndex + 1} of {quotes.length}
        </p>
        <div className="flex gap-1.5 focus:outline-none">
          {quotes.map((_: any, i: number) => (
            <button
              key={i}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex(i);
              }}
              className={cn(
                "w-1.5 h-1.5 rounded-full transition-all focus:outline-none",
                i === activeIndex ? "bg-emerald-600 w-3" : "bg-emerald-600/20"
              )}
            />
          ))}
        </div>
      </div>

      <div className="relative group border border-emerald-600/10 rounded-2xl p-6 bg-muted/40 min-h-[200px] flex flex-col justify-center transition-all hover:bg-muted/30 shadow-sm">
        {/* Navigation Arrows */}
        {quotes.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex((prev) => (prev > 0 ? prev - 1 : quotes.length - 1));
              }}
              className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/50 backdrop-blur-sm shadow-sm hover:bg-background/80 transition-colors opacity-0 group-hover:opacity-100 focus:outline-none z-10"
            >
              <ChevronLeft className="h-4 w-4 text-muted-foreground" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex((prev) => (prev < quotes.length - 1 ? prev + 1 : 0));
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/50 backdrop-blur-sm shadow-sm hover:bg-background/80 transition-colors opacity-0 group-hover:opacity-100 focus:outline-none z-10"
            >
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
          </>
        )}

        <div className="flex flex-col items-center gap-5 text-center p-2">
          {currentQuote.author && (
            <div className="flex flex-col items-center gap-1.5">
              <p className="text-[10px] font-bold text-emerald-700 tracking-wider uppercase">
                {currentQuote.author}
              </p>
              <div className="h-px w-6 bg-emerald-600/30" />
            </div>
          )}

          <div className="max-w-xl px-4">
            <QuoteIcon className="h-6 w-6 text-emerald-600/20 mb-2 mx-auto" />
            <p className="text-sm italic text-foreground break-words leading-relaxed font-medium">
              "{currentQuote.text || 'Quote text...'}"
            </p>
          </div>

          {currentQuote.image?.url && (
            <div className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0 shadow-md ring-4 ring-emerald-600/5">
              <Image
                src={currentQuote.image.url}
                alt={currentQuote.image.alt || "Quote image"}
                fill
                sizes="64px"
                className="object-cover"
                unoptimized
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
