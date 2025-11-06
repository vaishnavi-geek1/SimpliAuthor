import DOMPurify from "dompurify";
import Image from "next/image";
import { ImageIcon, Video } from "lucide-react";
import { Block, QuizQuestion } from "@/types/course";
const defaultImageAsset = "/polar-lights-5858656_1280.jpg";
const defaultVideoAsset = "/283431_tiny.mp4";
export default function RenderBlockPreview(block: Block, loadingBlocks?: Set<string>) {
  if (!block) return null;

  switch (block.type) {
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

    case "heading-text": {
      let heading = block?.content?.heading || "";
      if (!heading.includes("<strong>")) {
        heading = `<p><strong>${heading.replace(/<[^>]*>?/gm, "")}</strong></p>`;
      }
      const safeHeading = DOMPurify.sanitize(heading);
      const textHtml = block?.content?.text || "";
      const safeHtml = DOMPurify.sanitize(textHtml);
      return (
        <div>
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

    case "heading-only": {
      let heading = block?.content?.heading || "";
      if (!heading.includes("<strong>")) {
        heading = `<p><strong>${heading.replace(/<[^>]*>?/gm, "")}</strong></p>`;
      }
      const safeHeading = DOMPurify.sanitize(heading);
      return (
        <div className="space-y-4">
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHeading }}
          />
        </div>
      );
    }
    case "quote":
      return (
        <blockquote className="pl-2 border-l-2">
          <p
            className="text-sm text-muted-foreground italic break-words overflow-hidden"
            style={{
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
            }}
          >
            "{block.content.text}"
          </p>
        </blockquote>
      );
      case "quote-large-text":
        return (
          <blockquote className="pl-2 border-l-2">
            <p
              className="text-2xl font-semibolds text-muted-foreground italic break-words overflow-hidden"
              style={{
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
              }}
            >
              "{block.content.text}"
            </p>
          </blockquote>
        );
        case "quote-boxed":
          return (
            <blockquote className="pl-2 border-l-2">
              <p
                className="text-base text-muted-foreground italic break-words overflow-hidden"
                style={{
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                }}
              >
                "{block.content.text}"
              </p>
            </blockquote>
          );
    case "image": {
        console.log(block.content, 'block.content');
      const isImageLoading = loadingBlocks?.has(block.id);
      if (isImageLoading) {
        return (
          <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
            <div className="text-xs text-muted-foreground">Loading...</div>
          </div>
        );
      }
      return block?.content?.url ? (
        <Image
          src={block.content.url}
          alt={block.content.alt || "Image"}
          width={80}
          height={45}
          className="rounded-sm object-cover"
        />
      ) : (
        <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
          <Image src={defaultImageAsset} alt="Image" width={80} height={45} className="rounded-sm object-cover" />
        </div>
      );
    }

    case "video": {
      const isVideoLoading = loadingBlocks?.has(block.id);
      if (isVideoLoading) {
        return (
          <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
            <div className="text-xs text-muted-foreground">Loading...</div>
          </div>
        );
      }
      return block?.content?.url ? (
        <video
          src={block.content.url}
          className="w-20 h-12 rounded-sm object-cover"
          muted
          preload="metadata"
        />
      ) : (
        <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
          <video src={defaultVideoAsset} className="w-20 h-12 rounded-sm object-cover" muted preload="metadata" />
        </div>
      );
    }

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

    case "summary": {
      const summaryText =
        typeof block.content === "string"
          ? block.content
          : block.content?.summary || "";
      return (
        <p
          className="text-sm text-muted-foreground italic break-words overflow-hidden"
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
          }}
        >
          {summaryText}
        </p>
      );
    }

    // Generic layouts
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

    case "two-column-image": {
      const imgs = Array.isArray((block as any)?.content?.images)
        ? (block as any).content.images
        : [];
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="grid grid-cols-2 gap-2">
          {[0, 1].map((i) => {
            const it = imgs[i] || {};
            return isLoading ? (
              <div key={i} className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
                <div className="text-xs text-muted-foreground">Loading...</div>
              </div>
            ) : it?.url ? (
              <Image
                key={i}
                src={it.url}
                alt={it.alt || `Image ${i + 1}`}
                width={80}
                height={45}
                className="rounded-sm object-contain w-20 h-12"
              />
            ) : (
              <div key={i} className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
                <Image src={defaultImageAsset} alt="Image" width={80} height={45} className="rounded-sm object-cover" />
              </div>
            );
          })}
        </div>
      );
    }

    case "three-column-image": {
      const imgs = Array.isArray((block as any)?.content?.images)
        ? (block as any).content.images
        : [];
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="grid grid-cols-3 gap-2">
          {[0, 1, 2].map((i) => {
            const it = imgs[i] || {};
            return isLoading ? (
              <div key={i} className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
                <div className="text-xs text-muted-foreground">Loading...</div>
              </div>
            ) : it?.url ? (
              <Image
                key={i}
                src={it.url}
                alt={it.alt || `Image ${i + 1}`}
                width={80}
                height={45}
                className="rounded-sm object-contain w-20 h-12"
              />
            ) : (
              <div key={i} className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
                <Image src={defaultImageAsset} alt="Image" width={80} height={45} className="rounded-sm object-cover" />
              </div>
            );
          })}
        </div>
      );
    }

    case "image-text-bottom": {
      const img = (block as any)?.content?.image || {};
      const textHtml = (block as any)?.content?.text || "";
      const safeHtml = DOMPurify.sanitize(textHtml);
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="space-y-2">
          {isLoading ? (
            <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
              <div className="text-xs text-muted-foreground">Loading...</div>
            </div>
          ) : img?.url ? (
            <Image src={img.url} alt={img.alt || "Image"} width={80} height={45} className="rounded-sm object-contain w-20 h-12" />
          ) : (
            <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
              <Image src={defaultImageAsset} alt="Image" width={80} height={45} className="rounded-sm object-cover" />
            </div>
          )}
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
        </div>
      );
    }
    case "text-image-bottom": {
      const img = (block as any)?.content?.image || {};
      const textHtml = (block as any)?.content?.text || "";
      const safeHtml = DOMPurify.sanitize(textHtml);
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="space-y-2">
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
          {isLoading ? (
            <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
              <div className="text-xs text-muted-foreground">Loading...</div>
            </div>
          ) : img?.url ? (
            <Image src={img.url} alt={img.alt || "Image"} width={80} height={45} className="rounded-sm object-contain w-20 h-12" />
          ) : (
            <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
              <Image src={defaultImageAsset} alt="Image" width={80} height={45} className="rounded-sm object-cover" />
            </div>
          )}
        </div>
      );
    }
    case "image-text-right": {
      const img = (block as any)?.content?.image || {};
      const textHtml = (block as any)?.content?.text || "";
      const safeHtml = DOMPurify.sanitize(textHtml);
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="grid grid-cols-2 gap-2 items-start">
          {isLoading ? (
            <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
              <div className="text-xs text-muted-foreground">Loading...</div>
            </div>
          ) : img?.url ? (
            <Image src={img.url} alt={img.alt || "Image"} width={80} height={45} className="rounded-sm object-contain w-20 h-12" />
          ) : (
            <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
              <Image src={defaultImageAsset} alt="Image" width={80} height={45} className="rounded-sm object-cover" />
            </div>
          )}
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
        </div>
      );
    }
    case "text-image-left": {
      const img = (block as any)?.content?.image || {};
      const textHtml = (block as any)?.content?.text || "";
      const safeHtml = DOMPurify.sanitize(textHtml);
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="grid grid-cols-2 gap-2 items-start">
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
          {isLoading ? (
            <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
              <div className="text-xs text-muted-foreground">Loading...</div>
            </div>
          ) : img?.url ? (
            <Image src={img.url} alt={img.alt || "Image"} width={80} height={45} className="rounded-sm object-contain w-20 h-12" />
          ) : (
            <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
              <Image src={defaultImageAsset} alt="Image" width={80} height={45} className="rounded-sm object-cover" />
            </div>
          )}
        </div>
      );
    }

    case "two-column-video": {
      const vids = Array.isArray((block as any)?.content?.videos)
        ? (block as any).content.videos
        : [];
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="grid grid-cols-2 gap-2">
          {[0, 1].map((i) => {
            const it = vids[i] || {};
            return isLoading ? (
              <div key={i} className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
                <div className="text-xs text-muted-foreground">Loading...</div>
              </div>
            ) : it?.url ? (
              <video
                key={i}
                src={it.url}
                className="w-20 h-12 rounded-sm object-cover"
                muted
                preload="metadata"
              />
            ) : (
              <div key={i} className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
                <video src={defaultVideoAsset} className="w-20 h-12 rounded-sm object-cover" muted preload="metadata" />
              </div>
            );
          })}
        </div>
      );
    }

    case "three-column-video": {
      const vids = Array.isArray((block as any)?.content?.videos)
        ? (block as any).content.videos
        : [];
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="grid grid-cols-3 gap-2">
          {[0, 1, 2].map((i) => {
            const it = vids[i] || {};
            return isLoading ? (
              <div key={i} className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
                <div className="text-xs text-muted-foreground">Loading...</div>
              </div>
            ) : it?.url ? (
              <video
                key={i}
                src={it.url}
                muted
                preload="metadata"
                className="w-20 h-12 rounded-sm object-cover"
              />
            ) : (
              <div key={i} className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
                <video src={defaultVideoAsset} className="w-20 h-12 rounded-sm object-cover" muted preload="metadata" />
              </div>
            );
          })}
        </div>
      );
    }

    case "video-text-bottom": {
      const vid = (block as any)?.content?.video || {};
      const textHtml = (block as any)?.content?.text || "";
      const safeHtml = DOMPurify.sanitize(textHtml);
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="space-y-2">
          {isLoading ? (
            <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
              <div className="text-xs text-muted-foreground">Loading...</div>
            </div>
          ) : vid?.url ? (
            <video src={vid.url} className="w-20 h-12 rounded-sm object-cover" muted preload="metadata" />
          ) : (
            <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
              <video src={defaultVideoAsset} className="w-20 h-12 rounded-sm object-cover" muted preload="metadata" />
            </div>
          )}
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
        </div>
      );
    }
    case "text-video-bottom": {
      const vid = (block as any)?.content?.video || {};
      const textHtml = (block as any)?.content?.text || "";
      const safeHtml = DOMPurify.sanitize(textHtml);
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="space-y-2">
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
          {isLoading ? (
            <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
              <div className="text-xs text-muted-foreground">Loading...</div>
            </div>
          ) : vid?.url ? (
            <video src={vid.url} className="w-20 h-12 rounded-sm object-cover" muted preload="metadata" />
          ) : (
            <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
              <video src={defaultVideoAsset} className="w-20 h-12 rounded-sm object-cover" muted preload="metadata" />
            </div>
          )}
        </div>
      );
    }
    case "video-text-right": {
      const vid = (block as any)?.content?.video || {};
      const textHtml = (block as any)?.content?.text || "";
      const safeHtml = DOMPurify.sanitize(textHtml);
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="grid grid-cols-2 gap-2 items-start">
          {isLoading ? (
            <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
              <div className="text-xs text-muted-foreground">Loading...</div>
            </div>
          ) : vid?.url ? (
            <video src={vid.url} className="w-20 h-12 rounded-sm object-cover" muted preload="metadata" />
          ) : (
            <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
              <video src={defaultVideoAsset} className="w-20 h-12 rounded-sm object-cover" muted preload="metadata" />
            </div>
          )}
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
        </div>
      );
    }
    case "text-video-left": {
      const vid = (block as any)?.content?.video || {};
      const textHtml = (block as any)?.content?.text || "";
      const safeHtml = DOMPurify.sanitize(textHtml);
      const isLoading = loadingBlocks?.has(block.id);
      return (
        <div className="grid grid-cols-2 gap-2 items-start">
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
          {isLoading ? (
            <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
              <div className="text-xs text-muted-foreground">Loading...</div>
            </div>
          ) : vid?.url ? (
            <video src={vid.url} className="w-20 h-12 rounded-sm object-cover" muted preload="metadata" />
          ) : (
            <div className="w-20 h-12 bg-muted/20 rounded-sm flex items-center justify-center">
              <video src={defaultVideoAsset} className="w-20 h-12 rounded-sm object-cover" muted preload="metadata" />
            </div>
          )}
        </div>
      );
    }

    default:
      return <p className="text-sm text-muted-foreground">No preview available.</p>;
  }
}
