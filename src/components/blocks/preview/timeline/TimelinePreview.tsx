"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TimelineItem {
  id: string;
  date: string;
  title: string;
  summary: string;
  media?: {
    type: 'upload' | 'ai' | 'library' | 'web';
    url?: string;
    fileId?: string;
    alt?: string;
    label?: string;
  };
}

export default function TimelinePreview({ items }: { items: TimelineItem[] }) {
  if (!items || items.length === 0) return null;

  return (
    <div className="relative space-y-8 my-8 px-4">
      {/* Vertical Line */}
      <div className="absolute left-[21px] top-4 bottom-4 w-0.5 bg-gradient-to-b from-emerald-600 via-emerald-400 to-transparent opacity-30 hidden md:block" />

      {items.map((item, index) => (
        <div key={item.id || index} className="relative flex flex-col md:flex-row gap-6 group">
          {/* Connector Point */}
          <div className="absolute left-[14px] top-6 w-4 h-4 rounded-full border-2 border-emerald-600 bg-background z-10 hidden md:block group-hover:scale-125 transition-transform duration-300" />
          
          {/* Content Card */}
          <div className="flex-1 ml-0 md:ml-12 p-6 rounded-xl bg-muted/30 border-l-4 border-emerald-600 shadow-sm hover:shadow-md transition-shadow duration-300">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-4">
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-600/10 text-emerald-700 text-xs font-bold uppercase tracking-wider">
                {item.date || "Event Date"}
              </span>
              <h3 className="text-xl font-bold text-foreground">
                {item.title || "Untitled Event"}
              </h3>
            </div>

            <div className="flex flex-col lg:flex-row gap-6">
              <div className="flex-1 space-y-4">
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {item.summary || "No description provided."}
                </p>

                {item.media?.type === 'web' && item.media?.url && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4 border-emerald-600/20 text-emerald-700 hover:bg-emerald-600/5 hover:border-emerald-600"
                    onClick={() => window.open(item.media?.url, '_blank')}
                  >
                    Show More
                    <ExternalLink className="ml-2 h-3 w-3" />
                  </Button>
                )}
              </div>

              {item.media?.url && (item.media.type !== 'web') && (
                <div className="w-full lg:w-72 flex-shrink-0">
                  <div className="relative aspect-video rounded-lg overflow-hidden border bg-background shadow-inner">
                    {item.media.type === 'video' ? (
                      <video src={item.media.url} className="w-full h-full object-cover" controls />
                    ) : (
                      <Image
                        src={item.media.url}
                        alt={item.media.alt || "Timeline media"}
                        fill
                        className="object-contain"
                      />
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
