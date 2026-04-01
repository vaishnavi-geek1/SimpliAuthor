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
      const isImageLoading = loadingBlocks?.has(block.id);
      const imageUrl = (block as any)?.content?.url;
      return (
        <div className="relative aspect-video my-2 rounded-md overflow-hidden bg-muted/30">
          {isImageLoading ? (
            <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
              Loading image ...
            </div>
          ) : imageUrl ? (
            <Image src={imageUrl} alt={(block as any)?.content?.alt || "Image"} fill className="object-contain" />
          ) : (
            <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
          )}
        </div>
      );
    }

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
        <div className="grid grid-cols-2 gap-2 my-2">
          {imgs.map((it: any, i: number) => (
            <div key={i} className="relative aspect-video rounded-md overflow-hidden bg-muted/30">
              {isLoading ? (
                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                  Loading image ...
                </div>
              ) : it?.url ? (
                <Image src={it.url} alt={it.alt || `Image ${i + 1}`} fill className="object-contain" />
              ) : (
                <Image src={defaultImageAsset} alt="Default image" fill className="object-contain" />
              )}
            </div>
          ))}
        </div>
      );
    }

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
                <Image src={it.url} alt={it.alt || `Image ${i + 1}`} fill className="object-contain" />
              ) : (
                <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
              )}
            </div>
          ))}
        </div>
      );
    }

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
              <Image src={img.url} alt={img.alt || "Image"} fill className="object-contain" />
            ) : (
              <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
            )}
          </div>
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
              <Image src={img.url} alt={img.alt || "Image"} fill className="object-contain" />
            ) : (
              <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
            )}
          </div>
        </div>
      );
    }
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
              <Image src={img.url} alt={img.alt || "Image"} fill className="object-contain" />
            ) : (
              <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
            )}
          </div>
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
              <Image src={img.url} alt={img.alt || "Image"} fill className="object-contain" />
            ) : (
              <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
            )}
          </div>
        </div>
      );
    }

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

    case "flashcard": {
      const cards = Array.isArray(block.content?.cards) ? block.content.cards : [];
      return (
        <div className="text-sm text-muted-foreground">
          {cards.length > 0 ? `${cards.length} flashcard(s)` : "No flashcards"}
        </div>
      );
    }

    case "accordion": {
      const items = Array.isArray(block.content?.items) ? block.content.items : [];
      return (
        <div className="text-sm text-muted-foreground">
          {items.length > 0 ? `${items.length} accordion item(s)` : "No accordion items"}
        </div>
      );
    }
    case "tabs": {
      const tabs = Array.isArray(block.content?.tabs) ? block.content.tabs : [];
      return (
        <div className="text-sm text-muted-foreground">
          {tabs.length > 0 ? `${tabs.length} tab(s)` : "No tabs"}
        </div>
      );
    }

    case "audio": {
      const audioUrl = (block.content as any)?.url || "";
      return (
        <div className="flex items-center gap-3 p-3 rounded-lg border bg-muted/30">
          <div className="w-10 h-10 rounded-full bg-emerald-600/10 flex items-center justify-center">
            <Music className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="flex-1">
            <div className="text-sm font-medium">Audio Block</div>
            {audioUrl ? (
              <div className="text-xs text-muted-foreground truncate max-w-[200px]">
                {audioUrl}
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">No audio selected</div>
            )}
          </div>
          {audioUrl && (
            <audio src={audioUrl} controls className="h-6 w-32" />
          )}
        </div>
      );
    }
    default:
      return <p className="text-sm text-muted-foreground">No preview available.</p>;
  }
}
