import DOMPurify from "dompurify";
import Image from "next/image";
import { ImageIcon, Video } from "lucide-react";
import { Block, QuizQuestion } from "@/types/course";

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

    case "heading-text":
      return (
        <div>
          <h3 className="font-semibold truncate">{block.content.heading}</h3>
          <p className="text-sm text-muted-foreground truncate">
            {block.content.text}
          </p>
        </div>
      );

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
          <ImageIcon className="h-6 w-6 text-muted-foreground" />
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
          <Video className="h-6 w-6 text-muted-foreground" />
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
                {(q.questionType || "single-choice").replace("-", " ")}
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
    case "two-column-text":
      return <p className="text-sm text-muted-foreground truncate">[Two column text]</p>;

    case "three-column-text":
      return <p className="text-sm text-muted-foreground truncate">[Three column text]</p>;

    case "two-column-image":
      return <p className="text-sm text-muted-foreground truncate">[Two column image]</p>;

    case "three-column-image":
      return <p className="text-sm text-muted-foreground truncate">[Three column image]</p>;

    case "image-text-bottom":
    case "text-image-bottom":
    case "image-text-right":
    case "text-image-left":
      return <p className="text-sm text-muted-foreground truncate">[Image & Text]</p>;

    case "two-column-video":
      return <p className="text-sm text-muted-foreground truncate">[Two column video]</p>;

    case "three-column-video":
      return <p className="text-sm text-muted-foreground truncate">[Three column video]</p>;

    case "video-text-bottom":
    case "text-video-bottom":
    case "video-text-right":
    case "text-video-left":
      return <p className="text-sm text-muted-foreground truncate">[Video & Text]</p>;

    default:
      return <p className="text-sm text-muted-foreground">No preview available.</p>;
  }
}
