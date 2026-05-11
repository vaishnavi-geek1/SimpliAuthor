import React, { memo } from "react";
import Image from "next/image";
import DOMPurify from "dompurify";
import { PictureInPicture } from "lucide-react";
import { Block } from "@/types/course";
import { defaultImageAsset, defaultVideoAsset } from "../utils";
import { LibraryAudioPlayer } from "@/features/file-library/components/LibraryAudioPlayer";

interface MediaPreviewProps {
  block: Block;
  loadingBlocks?: Set<string>;
}

export const MediaPreview = memo(({ block, loadingBlocks }: MediaPreviewProps) => {
  const { type, content, id } = block;

  switch (type) {
    case "IMAGE":
    case "image": {
      const isImageLoading = loadingBlocks?.has(id);
      const imageUrl = (content as any)?.url;
      return (
        <div className="relative aspect-video my-2 rounded-md overflow-hidden bg-muted/30">
          {isImageLoading ? (
            <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
              Loading image
            </div>
          ) : imageUrl ? (
            <Image src={imageUrl} alt={(content as any)?.alt || "Image"} fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
          ) : (
            <Image src={defaultImageAsset} alt="Image" fill sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" className="object-contain" unoptimized />
          )}
        </div>
      );
    }

    case "VIDEO":
    case "video": {
      const isVideoLoading = loadingBlocks?.has(id);
      return (
        <div className="my-2 aspect-video relative rounded-md overflow-hidden bg-muted/30">
          {isVideoLoading && (
            <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-[10px] text-muted-foreground">
              Loading video ...
            </div>
          )}
          {(content as any)?.url ? (
            <video src={(content as any).url}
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
      const url = (content as any)?.url;
      const title = (content as any)?.title;
      const caption = (content as any)?.caption;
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
      const { embedUrl, title, description, showMetaData, provider } = (content as any) || {};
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

    case "BANNER_IMAGE": {
      const img = (content as any)?.image || {};
      const isLoading = loadingBlocks?.has(id);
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
          {(content as any)?.caption && (
            <p className="text-[10px] text-muted-foreground italic truncate">{(content as any).caption}</p>
          )}
        </div>
      );
    }

    default:
      return null;
  }
});

MediaPreview.displayName = "MediaPreview";
