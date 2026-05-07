import React, { memo } from "react";
import DOMPurify from "dompurify";
import { Block } from "@/types/course";
import { cn } from "@/lib/utils";

interface TextPreviewProps {
  block: Block;
}

export const TextPreview = memo(({ block }: TextPreviewProps) => {
  const { type, content } = block;

  switch (type) {
    case "TITLE":
    case "title": {
      const titleContent = typeof content === "string" ? content : "";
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
        typeof content === "string"
          ? content
          : (content as any)?.text || "";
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
      const safeHeading = DOMPurify.sanitize((content as any)?.heading || "");
      const textHtml = (content as any)?.text || "";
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
      const safeHeading = DOMPurify.sanitize((content as any)?.subheading || (content as any)?.heading || "");
      const textHtml = (content as any)?.text || "";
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
      const safeHeading = DOMPurify.sanitize((content as any)?.heading || "");
      return (
        <div className="space-y-4 font-bold">
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHeading }}
          />
        </div>
      );
    }

    case "SUMMARY":
    case "summary": {
      const textContent =
        typeof content === "string"
          ? content
          : (content as any)?.summary || "";
      const safeHtml = DOMPurify.sanitize(textContent);
      return (
        <div
          className="prose prose-sm max-w-none italic text-muted-foreground break-words overflow-hidden"
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />
      );
    }

    case "ANNOUNCEMENT":
    case "announcement": {
      const announcementContent = (typeof content === 'object' && content !== null) ? content : { text: content };
      const text = typeof (announcementContent as any).text === 'string' ? (announcementContent as any).text : (typeof announcementContent === 'string' ? announcementContent : "");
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

    default:
      return null;
  }
});

TextPreview.displayName = "TextPreview";
