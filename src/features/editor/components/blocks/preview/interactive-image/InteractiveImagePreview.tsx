"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Block } from "@/types/course";
import { 
  Plus, 
  Info, 
  HelpCircle, 
  Check, 
  X, 
  Heart, 
  MapPin, 
  ChevronLeft, 
  ChevronRight, 
  ChevronUp, 
  ChevronDown 
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

interface InteractiveImagePreviewProps {
  block: Block;
}

const MARKER_STYLES: Record<string, any> = {
  plus: { icon: Plus },
  info: { icon: Info },
  help: { icon: HelpCircle },
  check: { icon: Check },
  cross: { icon: X },
  heart: { icon: Heart },
  pin: { icon: MapPin },
  left: { icon: ChevronLeft },
  right: { icon: ChevronRight },
  up: { icon: ChevronUp },
  down: { icon: ChevronDown },
};

const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

const InteractiveImagePreview: React.FC<InteractiveImagePreviewProps> = ({ block }) => {
  const [activeMarkerId, setActiveMarkerId] = useState<string | null>(null);
  const content = block.content || { backgroundImage: {}, markers: [] };
  const backgroundImage = content.backgroundImage || content.image || {};
  const markers = content.markers || [];

  const getMarkerIcon = (marker: any) => {
    const iconId = marker.icon || marker.style || "plus";
    const style = MARKER_STYLES[iconId];
    if (style && style.icon) {
      const Icon = style.icon;
      return <Icon className="h-4 w-4" />;
    }
    // If it's a number style (01-09, 00)
    if (/^[0-9]{2}$/.test(iconId)) {
      const num = iconId === "00" ? "0" : iconId.startsWith("0") ? iconId.slice(1) : iconId;
      return <span className="text-xs font-bold">{num}</span>;
    }
    return <Plus className="h-4 w-4" />;
  };

  const bgUrl = backgroundImage.url || (backgroundImage.fileId ? `${baseUrl}/api/files/${backgroundImage.fileId}` : "");

  const handleNavigate = (direction: "prev" | "next") => {
    const currentIndex = markers.findIndex((m: any) => m.id === activeMarkerId);
    if (currentIndex === -1) return;

    let nextIndex;
    if (direction === "next") {
      nextIndex = (currentIndex + 1) % markers.length;
    } else {
      nextIndex = (currentIndex - 1 + markers.length) % markers.length;
    }
    setActiveMarkerId(markers[nextIndex].id);
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-8 px-4">
      <div className="relative rounded-xl overflow-hidden border bg-muted shadow-lg">
        {bgUrl ? (
          <Image 
            src={bgUrl} 
            alt={backgroundImage.altText || "Labeled Graphic"} 
            className="w-full h-auto block select-none"
            width={1200}
            height={675}
            layout="responsive"
            unoptimized
          />
        ) : (
          <div className="aspect-video flex items-center justify-center bg-muted/50">
            <p className="text-muted-foreground italic">No image provided</p>
          </div>
        )}

        {/* Markers */}
        {markers.map((marker: any) => (
          <Popover 
            key={marker.id} 
            open={activeMarkerId === marker.id} 
            onOpenChange={(open) => setActiveMarkerId(open ? marker.id : null)}
          >
            <PopoverTrigger asChild>
              <button
                className={cn(
                  "absolute h-8 w-8 rounded-full border-2 flex items-center justify-center transition-all shadow-md transform -translate-x-1/2 -translate-y-1/2 hover:scale-110",
                  activeMarkerId === marker.id 
                    ? "bg-primary border-primary text-white z-20" 
                    : "bg-white border-[#F15A24] text-[#F15A24] z-10"
                )}
                style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
              >
                {getMarkerIcon(marker)}
              </button>
            </PopoverTrigger>
            <PopoverContent 
              side="top" 
              className="w-80 p-0 overflow-hidden shadow-2xl border-none rounded-xl bg-background"
              align="center"
              sideOffset={10}
            >
              <div className="flex flex-col">
                {/* Marker Image */}
                {(marker.media?.image?.url || marker.media?.url || (marker.media?.image?.fileId || marker.media?.fileId)) && (
                  <div className="w-full aspect-video overflow-hidden relative">
                    <Image 
                      src={marker.media.image?.url || marker.media.url || (marker.media.image?.fileId || marker.media.fileId ? `${baseUrl}/api/files/${marker.media.image?.fileId || marker.media.fileId}` : "")} 
                      alt={marker.media.image?.altText || marker.media.altText || marker.title} 
                      className="w-full h-full object-cover"
                      fill
                      unoptimized
                    />
                  </div>
                )}
                
                {/* Content */}
                <div className="p-4 space-y-2">
                  <h3 className="font-bold text-lg leading-tight">{marker.title}</h3>
                  {marker.description && (
                    <div 
                      className="text-sm text-muted-foreground rich-text-preview line-clamp-4 overflow-y-auto max-h-32 pr-1"
                      dangerouslySetInnerHTML={{ __html: marker.description }}
                    />
                  )}
                </div>

                {/* Footer Navigation */}
                {markers.length > 1 && (
                  <div className="flex items-center justify-between p-3 border-t bg-muted/30">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => handleNavigate("prev")}
                      className="h-8 gap-1 px-2"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span className="text-xs">Previous</span>
                    </Button>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                       {markers.findIndex((m: any) => m.id === marker.id) + 1} / {markers.length}
                    </span>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => handleNavigate("next")}
                      className="h-8 gap-1 px-2"
                    >
                      <span className="text-xs">Next</span>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </PopoverContent>
          </Popover>
        ))}
      </div>
    </div>
  );
};

export default InteractiveImagePreview;
