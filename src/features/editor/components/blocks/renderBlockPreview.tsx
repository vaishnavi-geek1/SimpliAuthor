import { useState } from "react";
import DOMPurify from "dompurify";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";
import Image from "next/image";
import { ImageIcon, Video, Quote as QuoteIcon, Megaphone, Info, ChevronLeft, ChevronRight, AlertCircle, HelpCircle, CheckCircle, Lightbulb, MessageSquare, PictureInPicture } from "lucide-react";
import { Block, QuizQuestion } from "@/types/course";
import { cn } from "@/lib/utils";
import { resolveChartColor } from "./chart/chartUtils";
import { getCheckpointButtonText, normalizeCheckpointContent } from "@/lib/checkpointUtils";
import { spacingBlockClassName } from "@/lib/spacingUtils";
import InteractiveImagePreview from "./preview/interactive-image/InteractiveImagePreview";
import AttachmentPreview from "./preview/media/AttachmentPreview";
import { LibraryAudioPlayer } from "@/features/file-library/components/LibraryAudioPlayer";
const defaultImageAsset = "/polar-lights-5858656_1280.jpg";
const defaultVideoAsset = "/283431_tiny.mp4";

export default function RenderBlockPreview(block: Block, loadingBlocks?: Set<string>, stepNumber?: number) {
  if (!block) return null;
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
    if (Array.isArray(raw?.items)) return normalizeListItems(raw.items);
    return [];
  };

  switch (block.type) {
    case "TITLE":
    case "title": {
      const titleContent = typeof block.content === "string" ? block.content : "";
      return (
        <h2
          className="text-xl font-bold break-words overflow-hidden"
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
          }}
        >
          {titleContent}
        </h2>
      );
    }

    case "TEXT":
    case "text": {
      const textContent =
        typeof block.content === "string"
          ? block.content
          : block.content?.text || "";
      const safeHtml = DOMPurify.sanitize(textContent);
      return (
        <div
          className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />
      );
    }

    case "HEADING_TEXT":
    case "heading-text": {
      const safeHeading = DOMPurify.sanitize(block?.content?.heading || "");
      const textHtml = block?.content?.text || "";
      const safeHtml = DOMPurify.sanitize(textHtml);
      return (
        <div className="font-bold">
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHeading }}
          />
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
        </div>
      );
    }

    case "SUBHEADING_ONLY":
    case "TEXT_WITH_SUBHEADING":
    case "subheading":
    case "subheading-with-paragraph":
    case "paragraph-with-subheading": {
      const safeHeading = DOMPurify.sanitize(block?.content?.subheading || block?.content?.heading || "");
      const textHtml = block?.content?.text || "";
      const safeHtml = DOMPurify.sanitize(textHtml);
      return (
        <div className="font-bold">
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHeading }}
          />
          {textHtml && (
            <div
              className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 font-normal"
              dangerouslySetInnerHTML={{ __html: safeHtml }}
            />
          )}
        </div>
      );
    }

    case "HEADING_ONLY":
    case "heading-only": {
      const safeHeading = DOMPurify.sanitize(block?.content?.heading || "");
      return (
        <div className="space-y-4 font-bold">
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHeading }}
          />
        </div>
      );
    }
    case "QUOTE":
    case "QUOTE_LARGE_TEXT":
    case "QUOTE_BOXED":
    case "quote":
    case "quote-large-text":
    case "quote-boxed": {
      const imgUrl = block.content?.image?.url;
      return (
        <div className="flex flex-col items-center gap-4 text-center py-2 px-4">
          {imgUrl && (
            <div className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0 border bg-muted">
              <Image src={imgUrl} alt={block.content.image?.alt || "Quote image"} fill sizes="64px" className="object-cover" unoptimized />
            </div>
          )}
          <div className="space-y-3 max-w-xl">
            <p
              className={cn(
                "italic text-muted-foreground break-words",
                block.type === "quote-large-text" ? "text-xl font-semibold" : "text-sm"
              )}
            >
              "{block.content.text || 'Quote text...'}"
            </p>
            {block.content.author && (
              <p className="text-xs font-medium text-foreground">
                - {block.content.author}
              </p>
            )}
          </div>
        </div>
      );
    }
    case "QUOTE_CAROUSEL":
    case "quote-carousel": {
      return <QuoteCarouselPreview quotes={block.content?.quotes || []} />;
    }
    case "QUOTE_WITH_IMAGE":
    case "quote-bg-image": {
      const bgUrl = block.content?.backgroundImage?.url;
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
        <div className="relative rounded-3xl overflow-hidden min-h-[400px] flex items-center justify-center p-8 border shadow-2xl group">
          {bgUrl ? (
            <Image src={bgUrl} alt={block.content.backgroundImage?.altText || "Background"} fill sizes="100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" unoptimized />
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
              "{quoteText || 'Quote text...'}"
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
    case "IMAGE":
    case "image": {
      const isImageLoading = loadingBlocks?.has(block.id);
      const imageUrl = (block as any)?.content?.url;
      return (
        <div className="relative aspect-video my-2 rounded-md overflow-hidden bg-muted/30">
          {isImageLoading ? (
            <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
              Loading image ...
            </div>
          ) : imageUrl ? (
            <Image src={imageUrl} alt={(block as any)?.content?.alt || "Image"} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
          ) : (
            <Image src={defaultImageAsset} alt="Image" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
          )}
        </div>
      );
    }
    case "TABLE":
    case "table": {
      const raw = block.content;
      let tableData: any[][] = [];
      let headerRow: any[] | null = null;
      let hasHeaderRow = false;
      let hasHeaderColumn = false;
      let bordered = true;

      if (raw?.data && Array.isArray(raw.data)) {
        // New format
        hasHeaderRow = !!raw.config?.hasHeaderRow;
        hasHeaderColumn = !!raw.config?.hasHeaderColumn;
        bordered = raw.config?.bordered !== false;
        
        if (hasHeaderRow) {
          headerRow = raw.data[0];
          tableData = raw.data.slice(1);
        } else {
          tableData = raw.data;
        }
      } else {
        // Old format
        hasHeaderRow = !!raw?.hasHeader;
        tableData = Array.isArray(raw?.rows) ? raw.rows : [];
        if (hasHeaderRow && Array.isArray(raw?.columns)) {
          headerRow = raw.columns;
        }
      }

      return (
        <div className={cn(
          "w-full overflow-x-auto rounded-lg bg-background my-4 shadow-sm",
          bordered ? "border" : ""
        )}>
          <table className={cn(
            "w-full border-collapse min-w-[600px] text-sm",
            !bordered && "[&_td]:border-transparent [&_th]:border-transparent"
          )}>
            {hasHeaderRow && headerRow && (
              <thead>
                <tr className={cn("bg-muted/50", bordered && "border-b")}>
                  {headerRow.map((cell: any, i: number) => {
                    const content = typeof cell === 'string' ? cell : (cell?.content || "");
                    const hAlign = typeof cell === 'object' ? (cell?.hAlign || "center") : "center";
                    return (
                      <th key={i} className={cn(
                        "p-3 font-bold",
                        bordered && "border-r last:border-r-0",
                        hAlign === 'center' ? 'text-center' : hAlign === 'right' ? 'text-right' : 'text-left'
                      )}
                      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content) }}
                      />
                    );
                  })}
                </tr>
              </thead>
            )}
            <tbody>
              {tableData.map((row: any[], rowIndex: number) => (
                <tr key={rowIndex} className={cn(
                  "hover:bg-muted/5",
                  bordered && "border-b last:border-b-0"
                )}>
                  {row.map((cell: any, colIndex: number) => {
                    const isObj = cell && typeof cell === 'object';
                    const content = isObj ? (cell.content || "") : (cell || "");
                    const hAlign = isObj ? (cell.hAlign || "left") : "left";
                    const vAlign = isObj ? (cell.vAlign || "middle") : "middle";
                    const isHeaderCol = hasHeaderColumn && colIndex === 0;
                    
                    return (
                      <td 
                        key={colIndex} 
                        className={cn(
                          "p-3 break-words",
                          bordered && "border-r last:border-r-0",
                          hAlign === 'center' ? 'text-center' : hAlign === 'right' ? 'text-right' : 'text-left',
                          vAlign === 'bottom' ? 'align-bottom' : vAlign === 'top' ? 'align-top' : 'align-middle',
                          isHeaderCol ? "bg-muted/10 font-bold" : ""
                        )}
                        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content) }}
                      />
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    case "VIDEO":
    case "video": {
      const isVideoLoading = loadingBlocks?.has(block.id);
      return (
        <div className="my-2 aspect-video relative rounded-md overflow-hidden bg-muted/30">
          {isVideoLoading && (
            <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
              Loading video ...
            </div>
          )}
          {(block as any)?.content?.url ? (
            <video src={(block as any).content.url}
              controls
              playsInline
              disablePictureInPicture
              controlsList="nodownload nofullscreen noremoteplayback"
              className="w-full h-full object-cover video_controls_custom" />
          ) : (
            <video src={defaultVideoAsset} controls
              playsInline
              disablePictureInPicture
              controlsList="nodownload nofullscreen noremoteplayback"
              className="w-full h-full object-cover video_controls_custom" />

          )}

        </div>
      );
    }

    case "AUDIO_PLAYER": {
      const url = block.content?.url;
      const title = block.content?.title;
      const caption = block.content?.caption;
      return (
        <div className="space-y-3 my-4">
          {title && <h4 className="font-bold text-lg text-slate-900 px-1">{title}</h4>}
          <div className="p-4 rounded-xl border bg-slate-50/50">
            <LibraryAudioPlayer url={url} name={title || "Audio"} />
          </div>
          {caption && (
            <div 
              className="prose prose-sm max-w-none text-muted-foreground [&_p]:m-0 px-1"
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(caption) }} 
            />
          )}
        </div>
      );
    }

    case "EMBED": {
      const { embedUrl, title, description, showMetaData, provider } = block.content || {};
      if (!embedUrl) {
        return (
          <div className="my-4 p-8 border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-3 bg-slate-50 text-slate-400">
            <PictureInPicture className="h-10 w-10 opacity-20" />
            <p className="text-sm font-medium">Embed content placeholder</p>
          </div>
        );
      }
      return (
        <div className="space-y-4 my-6">
          {showMetaData && provider && (
            <div className="flex items-center gap-2 px-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{provider}</span>
            </div>
          )}
          <div className="relative aspect-video rounded-xl overflow-hidden border shadow-sm bg-black">
            <iframe
              src={embedUrl}
              className="absolute inset-0 w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
          {showMetaData && (title || description) && (
            <div className="space-y-1 px-1">
              {title && <h4 className="font-bold text-lg text-slate-900 leading-tight">{title}</h4>}
              {description && (
                <p className="text-sm text-slate-500 leading-relaxed">{description}</p>
              )}
            </div>
          )}
        </div>
      );
    }

    case "QUIZ":

    case "quiz": {
      const questions = Array.isArray(block.content) ? block.content : [];
      return (
        <div>
          <p className="text-sm font-semibold">{questions.length} Question(s)</p>
          {questions.slice(0, 2).map((q: QuizQuestion, index: number) => (
            <div key={q.id || index} className="mt-1">
              <p className="text-xs text-muted-foreground uppercase">
                {(q.quizType || "single-choice").replace("-", " ")}
              </p>
              <p
                className="text-sm text-muted-foreground break-words overflow-hidden"
                style={{
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                }}
              >
                {index + 1}. {q.question}
              </p>
            </div>
          ))}
        </div>
      );
    }

    case "SUMMARY":
    case "summary": {
      const textContent =
        typeof block.content === "string"
          ? block.content
          : block.content?.summary || "";
      const safeHtml = DOMPurify.sanitize(textContent);
      return (
        <div
          className="prose prose-sm max-w-none italic text-muted-foreground break-words overflow-hidden"
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />
      );
    }
    //   const summaryText =
    //     typeof block.content === "string"
    //       ? block.content
    //       : block.content?.summary || "";
    //   return (
    //     <p
    //       className="text-sm text-muted-foreground italic break-words overflow-hidden"
    //       style={{
    //         display: "-webkit-box",
    //         WebkitLineClamp: 3,
    //         WebkitBoxOrient: "vertical",
    //       }}
    //     >
    //       {summaryText}
    //     </p>
    //   );
    // }

    // Generic layouts
    case "TWO_COLUMN_TEXT":
    case "two-column-text": {
      const col1 = DOMPurify.sanitize(block?.content?.column1 || "");
      const col2 = DOMPurify.sanitize(block?.content?.column2 || "");
      return (
        <div className="grid grid-cols-2 gap-4">
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: col1 }}
          />
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: col2 }}
          />
        </div>
      );
    }

    case "THREE_COLUMN_TEXT":
    case "three-column-text": {
      const col1 = DOMPurify.sanitize(block?.content?.column1 || "");
      const col2 = DOMPurify.sanitize(block?.content?.column2 || "");
      const col3 = DOMPurify.sanitize(block?.content?.column3 || "");
      return (
        <div className="grid grid-cols-3 gap-4">
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: col1 }}
          />
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: col2 }}
          />
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: col3 }}
          />
        </div>
      );
    }

    case "TWO_COLUMN_IMAGE":
    case "two-column-image": {
      const imgs = Array.isArray((block as any)?.content?.images)
        ? (block as any).content.images
        : [];
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="grid grid-cols-2 gap-2 my-2">
          {imgs.map((it: any, i: number) => (
            <div key={i} className="relative aspect-video rounded-md overflow-hidden bg-muted/30">
              {isLoading ? (
                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                  Loading image ...
                </div>
              ) : it?.url ? (
                <Image src={it.url} alt={it.alt || `Image ${i + 1}`} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
              ) : (
                <Image src={defaultImageAsset} alt="Default image" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
              )}
            </div>
          ))}
        </div>
      );
    }

    case "THREE_COLUMN_IMAGE":
    case "three-column-image": {
      const imgs = Array.isArray((block as any)?.content?.images)
        ? (block as any).content.images
        : [];
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="grid grid-cols-3 gap-2 my-2">
          {imgs.map((it: any, i: number) => (
            <div key={i} className="relative aspect-video rounded-md overflow-hidden bg-muted/30">
              {isLoading ? (
                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                  Loading image ...
                </div>
              ) : it?.url ? (
                <Image src={it.url} alt={it.alt || `Image ${i + 1}`} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
              ) : (
                <Image src={defaultImageAsset} alt="Image" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
              )}
            </div>
          ))}
        </div>
      );
    }

    case "IMAGE_GRID":
    case "four-column-image": {
      const imgs = Array.isArray((block as any)?.content?.images)
        ? (block as any).content.images
        : [];
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="grid grid-cols-4 gap-2 my-2">
          {imgs.map((it: any, i: number) => (
            <div key={i} className="relative aspect-video rounded-md overflow-hidden bg-muted/30">
              {isLoading ? (
                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                  Loading image ...
                </div>
              ) : it?.url ? (
                <Image src={it.url} alt={it.alt || `Image ${i + 1}`} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
              ) : (
                <Image src={defaultImageAsset} alt="Image" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
              )}
            </div>
          ))}
        </div>
      );
    }

    case "IMAGE_CAROUSEL":
    case "image-carousel": {
      return <ImageCarouselPreview items={block.content?.items || []} />;
    }

    case "IMAGE_TEXT_BOTTOM":
    case "image-text-bottom": {
      const img = (block as any)?.content?.image || {};
      const textHtml = (block as any)?.content?.text || "";
      const safeHtml = DOMPurify.sanitize(textHtml);
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="my-2 space-y-2">
          <div className="relative aspect-video rounded-md overflow-hidden bg-muted/30 ">
            {isLoading ? (
              <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                Loading image ...
              </div>
            ) : img?.url ? (
              <Image src={img.url} alt={img.alt || "Image"} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
            ) : (
              <Image src={defaultImageAsset} alt="Image" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
            )}
          </div>
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
        </div>
      );
    }
    case "TEXT_IMAGE_BOTTOM":
    case "text-image-bottom": {
      const img = (block as any)?.content?.image || {};
      const textHtml = (block as any)?.content?.text || "";
      const safeHtml = DOMPurify.sanitize(textHtml);
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="my-2 space-y-2">
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
          <div className="relative aspect-video rounded-md overflow-hidden bg-muted/30">
            {isLoading ? (
              <div className="absolute inset-0 flex items-start justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                Loading image ...
              </div>
            ) : img?.url ? (
              <Image src={img.url} alt={img.alt || "Image"} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
            ) : (
              <Image src={defaultImageAsset} alt="Image" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
            )}
          </div>
        </div>
      );
    }
    case "IMAGE_TEXT_RIGHT":
    case "image-text-right": {
      const img = (block as any)?.content?.image || {};
      const textHtml = (block as any)?.content?.text || "";
      const safeHtml = DOMPurify.sanitize(textHtml);
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="grid grid-cols-2 gap-2 my-2 items-start">
          <div className="relative aspect-square rounded-md overflow-hidden bg-muted/30">
            {isLoading ? (
              <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                Loading image ...
              </div>
            ) : img?.url ? (
              <Image src={img.url} alt={img.alt || "Image"} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
            ) : (
              <Image src={defaultImageAsset} alt="Image" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
            )}
          </div>
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
        </div>
      );
    }
    case "TEXT_IMAGE_LEFT":
    case "text-image-left": {
      const img = (block as any)?.content?.image || {};
      const textHtml = (block as any)?.content?.text || "";
      const safeHtml = DOMPurify.sanitize(textHtml);
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="grid grid-cols-2 gap-2 my-2 items-start">
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
          <div className="relative aspect-square rounded-md overflow-hidden bg-muted/30">
            {isLoading ? (
              <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                Loading image ...
              </div>
            ) : img?.url ? (
              <Image src={img.url} alt={img.alt || "Image"} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
            ) : (
              <Image src={defaultImageAsset} alt="Image" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
            )}
          </div>
        </div>
      );
    }

    case "TWO_COLUMN_VIDEO":
    case "two-column-video": {
      const vids = Array.isArray((block as any)?.content?.videos)
        ? (block as any).content.videos
        : [];
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="grid grid-cols-2 gap-2 my-2">
          {vids.map((it: any, i: number) => (
            <div key={i} className="relative aspect-video rounded-md overflow-hidden">
              {isLoading ? (
                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                  Loading video ...
                </div>
              ) : it?.url ? (
                <video src={it.url}
                  controls
                  playsInline
                  disablePictureInPicture
                  controlsList="nodownload nofullscreen noremoteplayback"
                  className="w-full h-full object-cover video_controls_custom" />
              ) : (
                <video src={defaultVideoAsset} controls
                  playsInline
                  disablePictureInPicture
                  controlsList="nodownload nofullscreen noremoteplayback"
                  className="w-full h-full object-cover video_controls_custom" />
              )}
            </div>
          ))}
        </div>
      );
    }

    case "THREE_COLUMN_VIDEO":
    case "three-column-video": {
      const vids = Array.isArray((block as any)?.content?.videos)
        ? (block as any).content.videos
        : [];
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="grid grid-cols-3 gap-2 my-2">
          {vids.map((it: any, i: number) => (
            <div key={i} className="relative aspect-video rounded-md overflow-hidden">
              {isLoading ? (
                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                  Loading video ...
                </div>
              ) : it?.url ? (
                <video src={it.url} controls
                  playsInline
                  disablePictureInPicture
                  controlsList="nodownload nofullscreen noremoteplayback"
                  className="w-full h-full object-cover video_controls_custom" />
              ) : (
                <video src={defaultVideoAsset} controls
                  playsInline
                  disablePictureInPicture
                  controlsList="nodownload nofullscreen noremoteplayback"
                  className="w-full h-full object-cover video_controls_custom" />
              )}
            </div>
          ))}
        </div>
      );
    }

    case "VIDEO_TEXT_BOTTOM":
    case "video-text-bottom": {
      const vid = (block as any)?.content?.video || {};
      const textHtml = (block as any)?.content?.text || "";
      const safeHtml = DOMPurify.sanitize(textHtml);
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="my-2 space-y-2">
          <div className="relative aspect-video rounded-md overflow-hidden">
            {isLoading ? (
              <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                Loading video ...
              </div>
            ) : vid?.url ? (
              <video src={vid.url} controls
                playsInline
                disablePictureInPicture
                controlsList="nodownload nofullscreen noremoteplayback"
                className="w-full h-full object-cover video_controls_custom" />
            ) : (
              <video src={defaultVideoAsset} controls
                playsInline
                disablePictureInPicture
                controlsList="nodownload nofullscreen noremoteplayback"
                className="w-full h-full object-cover video_controls_custom" />
            )}
          </div>
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
        </div>
      );
    }
    case "TEXT_VIDEO_BOTTOM":
    case "text-video-bottom": {
      const vid = (block as any)?.content?.video || {};
      const textHtml = (block as any)?.content?.text || "";
      const safeHtml = DOMPurify.sanitize(textHtml);
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="my-2 space-y-2">
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
          <div className="relative aspect-video rounded-md overflow-hidden">
            {isLoading ? (
              <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                Loading video ...
              </div>
            ) : vid?.url ? (
              <video src={vid.url} controls
                playsInline
                disablePictureInPicture
                controlsList="nodownload nofullscreen noremoteplayback"
                className="w-full h-full object-cover video_controls_custom" />
            ) : (
              <video src={defaultVideoAsset} controls
                playsInline
                disablePictureInPicture
                controlsList="nodownload nofullscreen noremoteplayback"
                className="w-full h-full object-cover video_controls_custom" />
            )}
          </div>
        </div>
      );
    }
    case "VIDEO_TEXT_RIGHT":
    case "video-text-right": {
      const vid = (block as any)?.content?.video || {};
      const textHtml = (block as any)?.content?.text || "";
      const safeHtml = DOMPurify.sanitize(textHtml);
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="grid grid-cols-2 gap-2 my-2 items-start">
          <div className="relative aspect-square rounded-md overflow-hidden">
            {isLoading ? (
              <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                Loading video ...
              </div>
            ) : vid?.url ? (
              <video src={vid.url} controls
                playsInline
                disablePictureInPicture
                controlsList="nodownload nofullscreen noremoteplayback"
                className="w-full h-full object-cover video_controls_custom" />
            ) : (
              <video src={defaultVideoAsset} controls
                playsInline
                disablePictureInPicture
                controlsList="nodownload nofullscreen noremoteplayback"
                className="w-full h-full object-cover video_controls_custom" />
            )}
          </div>
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
        </div>
      );
    }
    case "TEXT_VIDEO_LEFT":
    case "text-video-left": {
      const vid = (block as any)?.content?.video || {};
      const textHtml = (block as any)?.content?.text || "";
      const safeHtml = DOMPurify.sanitize(textHtml);
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="grid grid-cols-2 gap-2 my-2 items-start">
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
          <div className="relative aspect-square rounded-md overflow-hidden">
            {isLoading ? (
              <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                Loading video ...
              </div>
            ) : vid?.url ? (
              <video src={vid.url}
                playsInline
                disablePictureInPicture
                controls
                controlsList="nodownload nofullscreen noremoteplayback"
                className="w-full h-full object-cover video_controls_custom" />
            ) : (
              <video src={defaultVideoAsset} controls controlsList="nodownload nofullscreen noremoteplayback" className="w-full h-full object-cover" />
            )}
          </div>
        </div>
      );
    }

    case "FLASH_CARDS_GRID":
    case "flash_cards_grid": {
      const cards = Array.isArray(block.content?.cards) ? block.content.cards : [];
      return (
        <div className="text-sm text-muted-foreground">
          {cards.length > 0 ? `${cards.length} flash card(s)` : "No flash cards"}
        </div>
      );
    }

    case "FLASH_CARDS_STACK":
    case "flash_cards_stack": {
      const cards = Array.isArray(block.content?.cards) ? block.content.cards : [];
      return (
        <div className="text-sm text-muted-foreground">
          {cards.length > 0 ? `${cards.length} flash card(s)` : "No flash cards"}
        </div>
      );
    }

    case "ACCORDION":
    case "accordion": {
      const items = Array.isArray(block.content?.items) ? block.content.items : [];
      return (
        <div className="text-sm text-muted-foreground">
          {items.length > 0 ? `${items.length} accordion item(s)` : "No accordion items"}
        </div>
      );
    }
    case "TAB":
    case "tabs": {
      const tabs = Array.isArray(block.content?.tabs) ? block.content.tabs : [];
      return (
        <div className="text-sm text-muted-foreground">
          {tabs.length > 0 ? `${tabs.length} tab(s)` : "No tabs"}
        </div>
      );
    }
    case "STEP_FLOW":
    case "process": {
      const items = Array.isArray(block.content) ? block.content : [];
      const steps = items.filter((it: any) => it.type === 'step');
      return (
        <div className="text-sm text-muted-foreground">
          <p className="font-semibold text-primary/70 uppercase text-[10px] mb-1">Interactive Process</p>
          <p>{items.length} slides ({steps.length} steps + Intro/Summary)</p>
        </div>
      );
    }

    case "timeline":
    case "TIMELINE_VIEW": {
      const items = Array.isArray(block.content) ? block.content : [];
      return (
        <div className="text-sm text-muted-foreground">
          {items.length > 0 ? `${items.length} timeline event(s)` : "No timeline events"}
        </div>
      );
    }

    case "BAR_CHART":
    case "LINE_CHART":
    case "TREND_CHAT":
    case "PIE_CHART":
    case "DISTRIBUTION_CHAT":
    case "bar-chart":
    case "line-chart":
    case "pie-chart": {
      const items = Array.isArray((block as any)?.content?.items) ? (block as any).content.items : [];
      const chartTitle = (block as any)?.content?.chartTitle || (block as any)?.content?.title || "Chart";
      const xAxisLabel = (block as any)?.content?.xAxisLabel || (block as any)?.content?.itemsLabel || "";
      const yAxisLabel = (block as any)?.content?.yAxisLabel || (block as any)?.content?.valuesLabel || "";
      const chartData = items
        .map((it: any, idx: number) => ({
          name: String(it?.title ?? it?.label ?? it?.name ?? `Item ${idx + 1}`),
          value: Number.isFinite(Number(it?.value)) ? Number(it.value) : 0,
          color: resolveChartColor(it?.color, idx),
          orderIndex: Number(it?.orderIndex || idx + 1),
        }))
        .sort((a: any, b: any) => a.orderIndex - b.orderIndex);

      const pieData = chartData.filter((d: any) => d.value > 0);
      const palette = [
        "hsl(var(--chart-1))",
        "hsl(var(--chart-2))",
        "hsl(var(--chart-3))",
        "hsl(var(--chart-4))",
        "hsl(var(--chart-5))",
      ];

      const isPie = block.type === "PIE_CHART" || block.type === "DISTRIBUTION_CHAT" || block.type === "pie-chart";
      const isBar = block.type === "BAR_CHART" || block.type === "bar-chart";

      return (
        <div className="text-sm text-muted-foreground space-y-2">
          <p className="font-semibold text-primary/70 uppercase text-[10px]">
            {block.type.replace(/-/g, " ").replace(/_/g, " ")}
          </p>
          <p className="font-medium text-foreground break-all whitespace-normal">{chartTitle}</p>
          {isPie ? (
            <div className="min-h-56 w-full rounded-md border bg-muted/20 p-4">
              {pieData.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-[350px_1fr] gap-4 items-center justify-items-start h-80">
                  <div className="h-full w-full sm:w-[350px]">
                    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={320}>
                      <PieChart>
                        <Tooltip />
                        <Pie
                          data={pieData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius="80%"
                          innerRadius={0}
                        >
                          {pieData.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={entry.color || palette[index % palette.length]} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2 overflow-y-auto max-h-72 pr-2 w-full max-w-[180px]">
                    {chartData.map((entry: any, index: number) => (
                      <div key={`legend-${entry.name}-${index}`} className="flex items-center gap-2 text-[11px] font-medium text-foreground">
                        <span
                          className="inline-block h-3 w-3 rounded-sm shrink-0 border border-black/5 shadow-sm"
                          style={{ backgroundColor: entry.color || palette[index % palette.length] }}
                        />
                        <span className="truncate" title={entry.name}>{entry.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="h-40 w-full flex items-center justify-center text-xs text-muted-foreground italic border border-dashed rounded">
                  No valid pie data
                </div>
              )}
            </div>
          ) : (
            <div className="flex gap-2">
              {/* Y-axis label — rendered as HTML, vertically rotated */}
              {yAxisLabel && (
                <div className="flex items-center justify-center shrink-0" style={{ width: 22 }}>
                  <span
                    className="text-[10px] font-medium text-muted-foreground text-center whitespace-normal break-words leading-tight"
                    style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', maxHeight: 240 }}
                  >
                    {yAxisLabel}
                  </span>
                </div>
              )}
              <div className="flex-1 min-w-0 flex flex-col">
                {/* Chart */}
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={320}>
                    {isBar ? (
                      <BarChart data={chartData} margin={{ top: 20, right: 20, left: 10, bottom: 60 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 9, angle: -45, textAnchor: 'end', fill: "hsl(var(--muted-foreground))" }}
                          interval={0}
                          height={60}
                          tickFormatter={(val) => val.length > 12 ? `${val.slice(0, 11)}…` : val}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                        <Bar dataKey="value" fill={palette[0]} radius={[4, 4, 0, 0]} barSize={24} />
                      </BarChart>
                    ) : (
                      <LineChart data={chartData} margin={{ top: 20, right: 20, left: 10, bottom: 60 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 9, angle: -45, textAnchor: 'end', fill: "hsl(var(--muted-foreground))" }}
                          interval={0}
                          height={60}
                          tickFormatter={(val) => val.length > 12 ? `${val.slice(0, 11)}…` : val}
                          axisLine={false}
                          tickLine={false}
                          padding={{ left: 20, right: 20 }}
                        />
                        <YAxis
                          tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                        <Line type="linear" dataKey="value" stroke={palette[0]} strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} />
                      </LineChart>
                    )}
                  </ResponsiveContainer>
                </div>
                {/* X-axis label — rendered as HTML, wraps and centers */}
                {xAxisLabel && (
                  <p className="text-[10px] font-medium text-muted-foreground text-center mt-1 break-words whitespace-normal leading-snug px-4">
                    {xAxisLabel}
                  </p>
                )}
              </div>
            </div>
          )}
          <p>{items.length} item(s)</p>
        </div>
      );
    }
    case "bulleted-list":
    case "checkbox-list":
    case "number-list":
    case "BULLETED_LIST":
    case "CHECKBOX_LIST":
    case "NUMBERED_LIST": {
      const items = normalizeListItems(block.content);
      const normalizedListType = String((block as any)?.content?.listType || "").toLowerCase();
      const renderMode =
        block.type === "checkbox-list" || block.type === "CHECKBOX_LIST"
          ? "checkbox"
          : block.type === "number-list" || block.type === "NUMBERED_LIST"
            ? "number"
            : block.type === "bulleted-list" || block.type === "BULLETED_LIST"
              ? "bullet"
              : normalizedListType === "checkbox"
                ? "checkbox"
                : normalizedListType === "number" || normalizedListType === "numbered"
                  ? "number"
                  : "bullet";
      return (
        <div className="space-y-1.5">
          <p className="font-semibold text-primary/70 uppercase text-[10px]">
            {renderMode === "checkbox" ? "Checkbox list" : renderMode === "number" ? "Number list" : "Bulleted list"}
          </p>
          {items.length === 0 ? (
            <p className="text-sm text-muted-foreground">No list items</p>
          ) : (
            <>
              {renderMode === "checkbox" ? (
                <div className="space-y-1">
                  {items.slice(0, 3).map((item, index) => (
                    <div key={`${block.id}-list-preview-${index}`} className="flex items-start gap-2">
                      <span className="mt-1 inline-block h-3 w-3 rounded-sm border border-muted-foreground/50 shrink-0" />
                      <div
                        className="prose prose-xs max-w-none text-muted-foreground break-words line-clamp-3"
                        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(item) }}
                      />
                    </div>
                  ))}
                </div>
              ) : renderMode === "number" ? (
                <ol className="list-decimal pl-4 space-y-1">
                  {items.slice(0, 3).map((item, index) => (
                    <li
                      key={`${block.id}-list-preview-${index}`}
                      className="prose prose-xs max-w-none text-muted-foreground break-words line-clamp-3"
                      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(item) }}
                    />
                  ))}
                </ol>
              ) : (
                <ul className="list-disc pl-4 space-y-1">
                  {items.slice(0, 3).map((item, index) => (
                    <li
                      key={`${block.id}-list-preview-${index}`}
                      className="prose prose-xs max-w-none text-muted-foreground break-words line-clamp-3"
                      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(item) }}
                    />
                  ))}
                </ul>
              )}
              {items.length > 3 && (
                <p className="text-xs text-muted-foreground">+{items.length - 3} more item(s)</p>
              )}
            </>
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
        <div className="py-4 border-y text-left italic rounded-md bg-gray-50">
          <div
            className="prose prose-sm max-w-none break-words px-4"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
        </div>
      );
    }
    case "ANNOUNCEMENT_NOTE":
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
        <div className="p-4 rounded-lg flex gap-3 items-center shadow-sm bg-blue-50/50">
          <IconComp className="h-5 w-5 flex-shrink-0 text-blue-500" />
          <div
            className="prose prose-xs max-w-none break-words leading-relaxed"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
        </div>
      );
    }
    case "SECTION_BREAK":
    case "section-break":
      return <div className="my-2 h-px w-full bg-gray-300" />;
    case "STEP_MARKER":
    case "step-marker":
      return (
        <div className="my-1 flex w-full items-center gap-2 text-emerald-800">
          <div className="h-px flex-1 bg-emerald-200/80" />
          <div
            className="inline-flex h-6 w-6 flex-shrink-0 select-none items-center justify-center self-center rounded-full border border-emerald-300 bg-emerald-50 text-center text-[10px] font-bold leading-none text-emerald-700 tabular-nums shadow-sm"
            aria-label={`Step ${stepNumber || 1}`}
          >
            {stepNumber || 1}
          </div>
          <div className="h-px flex-1 bg-emerald-200/80" />
        </div>
      );
    case "SPACING":
    case "spacing":
      return <div className={cn("w-full", spacingBlockClassName(block.content, "editor"))} />;
    case "CHECKPOINT":
    case "checkpoint": {
      const c = normalizeCheckpointContent(block.content);
      const labelFrom = getCheckpointButtonText(c);
      const shouldShowHint = c.completionType !== "none" && c.hintText.trim().length > 0;
      return (
        <div className="min-w-0 max-w-md rounded border border-amber-200 bg-amber-50 p-2 space-y-1">
          {shouldShowHint ? (
            <p className="text-[10px] text-amber-800/90 line-clamp-2 break-words">{c.hintText}</p>
          ) : null}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] text-amber-700 font-medium">Checkpoint</span>
            <span className="text-[10px] px-2 py-1 rounded bg-orange-500 text-white shrink-0">
              {labelFrom}
            </span>
          </div>
        </div>
      );
    }
    case "BANNER_IMAGE": {
      const img = block.content?.image || {};
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="space-y-2">
          <p className="font-semibold text-primary/70 uppercase text-[10px]">Banner Image</p>
          <div className="relative aspect-[21/9] rounded-md overflow-hidden bg-muted/30">
            {isLoading ? (
              <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                Loading ...
              </div>
            ) : img.url ? (
              <Image src={img.url} alt={img.altText || "Banner"} fill sizes="100vw" className="object-cover" unoptimized />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-[10px] text-muted-foreground">
                No image selected
              </div>
            )}
          </div>
          {block.content?.caption && (
            <p className="text-[10px] text-muted-foreground italic truncate">{block.content.caption}</p>
          )}
        </div>
      );
    }
    case "INTERACTIVE_IMAGE":
    case "interactive-image":
      return <InteractiveImagePreview block={block} />;
    case "ACTION_BUTTON":
      return (
        <div className="flex items-center justify-between gap-4 p-3 bg-muted/20 rounded border border-dashed">
          {block.content?.supportingText ? (
            <p className="text-xs text-muted-foreground break-words min-w-0 flex-1">
              {block.content.supportingText}
            </p>
          ) : (
            <div className="flex-1" />
          )}
          <div className="px-3 py-1 bg-primary text-primary-foreground rounded text-[10px] font-bold shrink-0">
            {block.content?.buttonText || "Click Here"}
          </div>
        </div>
      );
    case "ACTION_BUTTON_GROUP":
      const stackButtons = block.content?.buttons || block.content?.items || [];
      return (
        <div className="space-y-2 p-3 bg-muted/20 rounded border border-dashed">
          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Button Stack</p>
          <div className="space-y-1">
            {stackButtons.slice(0, 3).map((item: any, i: number) => (
              <div key={i} className="flex items-center justify-between gap-2">
                {item.supportingText ? (
                  <span className="text-[10px] text-muted-foreground break-words min-w-0 flex-1">{item.supportingText}</span>
                ) : (
                  <div className="flex-1" />
                )}
                <div className="px-2 py-0.5 bg-primary/20 text-primary rounded text-[8px] font-bold shrink-0">
                  {item.buttonText || "Button"}
                </div>
              </div>
            ))}
            {stackButtons.length > 3 && (
              <p className="text-[8px] text-muted-foreground text-center">+ {stackButtons.length - 3} more buttons</p>
            )}
          </div>
        </div>
      );
    case "SORT_AND_LEARN":
      return (
        <div className="space-y-3 p-3 bg-muted/20 rounded border border-dashed">
          <div className="flex items-center justify-between">
            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Sort & Learn activity</p>
            <div className="flex items-center gap-1.5">
              <span className="flex h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              <span className="text-[10px] text-muted-foreground font-medium">Interactive</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(block.content?.groups || []).map((group: any, i: number) => {
              const cardCount = (block.content?.cards || block.content?.items || []).filter((it: any) => it.groupId === group.id).length;
              return (
                <div key={i} className="bg-background rounded p-2 border border-border/50 shadow-sm">
                  <p className="text-[10px] font-bold truncate mb-1 text-primary">{group.title || `Category ${i + 1}`}</p>
                  <p className="text-[9px] text-muted-foreground">{cardCount} Card{cardCount !== 1 ? 's' : ''}</p>
                </div>
              );
            })}
            {(block.content?.groups?.length || 0) === 0 && (
              <div className="col-span-2 text-center py-2 italic text-[10px] text-muted-foreground">
                No categories added yet.
              </div>
            )}
          </div>
        </div>
      );
    case "RESOURCE_FILE":
      return <AttachmentPreview content={block.content} isAuthoring={true} />;
    case "CODE_EXAMPLE": {
      const code = block.content?.code || "";
      const supportingText = block.content?.supportingText || "";
      const language = block.content?.language || "code";
      return (
        <div className="space-y-2 p-3 bg-slate-900 rounded border border-slate-700 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
            <div className="flex gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-red-500/60" />
              <div className="w-1.5 h-1.5 rounded-full bg-amber-500/60" />
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/60" />
            </div>
            <span className="text-[8px] font-mono text-slate-500 uppercase tracking-tighter">{language}</span>
          </div>
          <pre className="font-mono text-[10px] text-emerald-400/90 leading-tight whitespace-pre-wrap break-words">
            {code}
          </pre>
          {supportingText && (
            <p className="text-[9px] text-slate-400 italic truncate border-t border-slate-800 pt-2 mt-2">
              {supportingText}
            </p>
          )}
        </div>
      );
    }
    default:
      return <p className="text-sm text-muted-foreground">No preview available.</p>;
  }
}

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

function ImageCarouselPreview({ items = [] }: { items: any[] }) {
  console.log("items", items);
  const [activeIndex, setActiveIndex] = useState(0);

  if (!Array.isArray(items) || items.length === 0) {
    return (
      <div className="flex items-center justify-center p-8 border rounded-lg bg-muted/20 italic text-muted-foreground text-sm">
        <ImageIcon className="h-4 w-4 mr-2 opacity-50" />
        No images added yet
      </div>
    );
  }

  const currentImage = items[activeIndex] || items[0];
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "";
  const imageUrl = currentImage.url || (currentImage.fileId ? `${baseUrl}/api/files/${currentImage.fileId}` : "");

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center px-2">
        <p className="text-[10px] font-bold uppercase text-emerald-600">
          Image {activeIndex + 1} of {items.length}
        </p>
        <div className="flex gap-1.5 focus:outline-none">
          {items.map((_: any, i: number) => (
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

      <div className="relative group border rounded-xl overflow-hidden aspect-video bg-muted/5 transition-all hover:bg-muted/10">
        {/* Navigation Arrows */}
        {items.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex((prev) => (prev > 0 ? prev - 1 : items.length - 1));
              }}
              className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/50 backdrop-blur-sm shadow-sm hover:bg-background/80 transition-colors opacity-0 group-hover:opacity-100 focus:outline-none z-10"
            >
              <ChevronLeft className="h-4 w-4 text-muted-foreground" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveIndex((prev) => (prev < items.length - 1 ? prev + 1 : 0));
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-background/50 backdrop-blur-sm shadow-sm hover:bg-background/80 transition-colors opacity-0 group-hover:opacity-100 focus:outline-none z-10"
            >
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
          </>
        )}

        <div className="relative w-full h-full">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={currentImage.alt || currentImage.altText || `Image ${activeIndex + 1}`}
              fill
              className="object-contain"
              unoptimized
            />
          ) : (
            <Image
              src={defaultImageAsset}
              alt="Default image"
              fill
              className="object-contain"
              unoptimized
            />
          )}
        </div>

        {(currentImage.caption) && (
          <div className="absolute bottom-0 left-0 right-0 bg-black/40 backdrop-blur-[2px] p-2">
            <p className="text-white text-[10px] text-center truncate">{currentImage.caption}</p>
          </div>
        )}
      </div>
    </div>
  );
}
