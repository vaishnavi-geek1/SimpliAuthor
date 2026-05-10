import React, { memo } from "react";
import Image from "next/image";
import DOMPurify from "dompurify";
import { Block } from "@/types/course";
import { defaultImageAsset, defaultVideoAsset } from "../utils";

interface LayoutPreviewProps {
  block: Block;
  loadingBlocks?: Set<string>;
}

export const LayoutPreview = memo(({ block, loadingBlocks }: LayoutPreviewProps) => {
  const { type, content, id } = block;

  switch (type) {
    case "TWO_COLUMN_TEXT":
    case "two-column-text": {
      const col1 = DOMPurify.sanitize((content as any)?.column1 || "");
      const col2 = DOMPurify.sanitize((content as any)?.column2 || "");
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
      const col1 = DOMPurify.sanitize((content as any)?.column1 || "");
      const col2 = DOMPurify.sanitize((content as any)?.column2 || "");
      const col3 = DOMPurify.sanitize((content as any)?.column3 || "");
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
    case "two-column-image":
    case "THREE_COLUMN_IMAGE":
    case "three-column-image":
    case "IMAGE_GRID":
    case "four-column-image": {
      const imgs = Array.isArray((content as any)?.images) ? (content as any).images : [];
      const isLoading = loadingBlocks?.has(id);
      const gridCols = type.includes("TWO") ? "grid-cols-2" : type.includes("THREE") ? "grid-cols-3" : "grid-cols-4";
      
      return (
        <div className={`grid ${gridCols} gap-2 my-2`}>
          {imgs.map((it: any, i: number) => (
            <div key={i} className="relative aspect-video rounded-md overflow-hidden bg-muted/30">
              {isLoading ? (
                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                  Loading image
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

    case "IMAGE_TEXT_BOTTOM":
    case "image-text-bottom":
    case "TEXT_IMAGE_BOTTOM":
    case "text-image-bottom": {
      const img = (content as any)?.image || {};
      const textHtml = (content as any)?.text || "";
      const safeHtml = DOMPurify.sanitize(textHtml);
      const isLoading = loadingBlocks?.has(id);
      const isImageTop = type.includes("IMAGE_TEXT");
      
      return (
        <div className="my-2 space-y-2">
          {isImageTop && (
            <div className="relative aspect-video rounded-md overflow-hidden bg-muted/30 ">
              {isLoading ? (
                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                  Loading image
                </div>
              ) : img?.url ? (
                <Image src={img.url} alt={img.alt || "Image"} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
              ) : (
                <Image src={defaultImageAsset} alt="Image" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
              )}
            </div>
          )}
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
          {!isImageTop && (
            <div className="relative aspect-video rounded-md overflow-hidden bg-muted/30">
              {isLoading ? (
                <div className="absolute inset-0 flex items-start justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                  Loading image
                </div>
              ) : img?.url ? (
                <Image src={img.url} alt={img.alt || "Image"} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
              ) : (
                <Image src={defaultImageAsset} alt="Image" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
              )}
            </div>
          )}
        </div>
      );
    }

    case "IMAGE_TEXT_RIGHT":
    case "image-text-right":
    case "TEXT_IMAGE_LEFT":
    case "text-image-left": {
      const img = (content as any)?.image || {};
      const textHtml = (content as any)?.text || "";
      const safeHtml = DOMPurify.sanitize(textHtml);
      const isLoading = loadingBlocks?.has(id);
      const isImageLeft = type.includes("IMAGE_TEXT");
      
      return (
        <div className="grid grid-cols-2 gap-2 my-2 items-start">
          {isImageLeft && (
            <div className="relative aspect-square rounded-md overflow-hidden bg-muted/30">
              {isLoading ? (
                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                  Loading image
                </div>
              ) : img?.url ? (
                <Image src={img.url} alt={img.alt || "Image"} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
              ) : (
                <Image src={defaultImageAsset} alt="Image" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
              )}
            </div>
          )}
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
          {!isImageLeft && (
            <div className="relative aspect-square rounded-md overflow-hidden bg-muted/30">
              {isLoading ? (
                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                  Loading image
                </div>
              ) : img?.url ? (
                <Image src={img.url} alt={img.alt || "Image"} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
              ) : (
                <Image src={defaultImageAsset} alt="Image" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
              )}
            </div>
          )}
        </div>
      );
    }

    case "TWO_COLUMN_VIDEO":
    case "two-column-video":
    case "THREE_COLUMN_VIDEO":
    case "three-column-video": {
      const vids = Array.isArray((content as any)?.videos) ? (content as any).videos : [];
      const isLoading = loadingBlocks?.has(id);
      const gridCols = type.includes("TWO") ? "grid-cols-2" : "grid-cols-3";
      
      return (
        <div className={`grid ${gridCols} gap-2 my-2`}>
          {vids.map((it: any, i: number) => (
            <div key={i} className="relative aspect-video rounded-md overflow-hidden">
              {isLoading ? (
                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                  Loading video
                </div>
              ) : it?.url ? (
                <video src={it.url} controls playsInline disablePictureInPicture controlsList="nodownload nofullscreen noremoteplayback" className="w-full h-full object-cover video_controls_custom" />
              ) : (
                <video src={defaultVideoAsset} controls playsInline disablePictureInPicture controlsList="nodownload nofullscreen noremoteplayback" className="w-full h-full object-cover video_controls_custom" />
              )}
            </div>
          ))}
        </div>
      );
    }

    case "VIDEO_TEXT_BOTTOM":
    case "video-text-bottom":
    case "TEXT_VIDEO_BOTTOM":
    case "text-video-bottom": {
      const vid = (content as any)?.video || {};
      const textHtml = (content as any)?.text || "";
      const safeHtml = DOMPurify.sanitize(textHtml);
      const isLoading = loadingBlocks?.has(id);
      const isVideoTop = type.includes("VIDEO_TEXT");

      return (
        <div className="my-2 space-y-2">
          {isVideoTop && (
            <div className="relative aspect-video rounded-md overflow-hidden">
              {isLoading ? (
                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                  Loading video
                </div>
              ) : vid?.url ? (
                <video src={vid.url} controls playsInline disablePictureInPicture controlsList="nodownload nofullscreen noremoteplayback" className="w-full h-full object-cover video_controls_custom" />
              ) : (
                <video src={defaultVideoAsset} controls playsInline disablePictureInPicture controlsList="nodownload nofullscreen noremoteplayback" className="w-full h-full object-cover video_controls_custom" />
              )}
            </div>
          )}
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
          {!isVideoTop && (
            <div className="relative aspect-video rounded-md overflow-hidden">
              {isLoading ? (
                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                  Loading video
                </div>
              ) : vid?.url ? (
                <video src={vid.url} controls playsInline disablePictureInPicture controlsList="nodownload nofullscreen noremoteplayback" className="w-full h-full object-cover video_controls_custom" />
              ) : (
                <video src={defaultVideoAsset} controls playsInline disablePictureInPicture controlsList="nodownload nofullscreen noremoteplayback" className="w-full h-full object-cover video_controls_custom" />
              )}
            </div>
          )}
        </div>
      );
    }

    case "VIDEO_TEXT_RIGHT":
    case "video-text-right":
    case "TEXT_VIDEO_LEFT":
    case "text-video-left": {
      const vid = (content as any)?.video || {};
      const textHtml = (content as any)?.text || "";
      const safeHtml = DOMPurify.sanitize(textHtml);
      const isLoading = loadingBlocks?.has(id);
      const isVideoLeft = type.includes("VIDEO_TEXT");

      return (
        <div className="grid grid-cols-2 gap-2 my-2 items-start">
          {isVideoLeft && (
            <div className="relative aspect-square rounded-md overflow-hidden">
              {isLoading ? (
                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                  Loading video
                </div>
              ) : vid?.url ? (
                <video src={vid.url} controls playsInline disablePictureInPicture controlsList="nodownload nofullscreen noremoteplayback" className="w-full h-full object-cover video_controls_custom" />
              ) : (
                <video src={defaultVideoAsset} controls playsInline disablePictureInPicture controlsList="nodownload nofullscreen noremoteplayback" className="w-full h-full object-cover video_controls_custom" />
              )}
            </div>
          )}
          <div
            className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
          {!isVideoLeft && (
            <div className="relative aspect-square rounded-md overflow-hidden">
              {isLoading ? (
                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
                  Loading video
                </div>
              ) : vid?.url ? (
                <video src={vid.url} playsInline disablePictureInPicture controls controlsList="nodownload nofullscreen noremoteplayback" className="w-full h-full object-cover video_controls_custom" />
              ) : (
                <video src={defaultVideoAsset} controls controlsList="nodownload nofullscreen noremoteplayback" className="w-full h-full object-cover" />
              )}
            </div>
          )}
        </div>
      );
    }

    default:
      return null;
  }
});

LayoutPreview.displayName = "LayoutPreview";
