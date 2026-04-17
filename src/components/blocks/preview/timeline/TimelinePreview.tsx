"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import DOMPurify from "dompurify";
import { motion } from "framer-motion";

interface TimelineItem {
  id: string;
  date: string;
  title: string;
  description: string;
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
    <div className="relative max-w-6xl mx-auto my-12 px-4 overflow-hidden">
      {/* Central Line (Desktop) / Left Line (Mobile) */}
      <div className="absolute left-8 md:left-1/2 top-4 bottom-4 w-1 bg-gradient-to-b from-transparent via-emerald-500/30 to-transparent transform -translate-x-1/2 hidden sm:block" />
      
      <div className="space-y-12 md:space-y-0 relative">
        {items.map((item, index) => {
          const isEven = index % 2 === 0;
          
          return (
            <motion.div 
              key={item.id || index}
              initial={{ opacity: 0, x: isEven ? -50 : 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className={cn(
                "relative flex flex-col md:flex-row items-center justify-between w-full md:mb-16",
                isEven ? "md:flex-row-reverse" : ""
              )}
            >
              {/* Vertical spacing for alternating layout on desktop */}
              <div className="hidden md:block w-[45%]" />
              
              {/* Connector Dot */}
              <div className="absolute left-4 md:left-1/2 top-6 md:top-1/2 w-8 h-8 rounded-full bg-white border-4 border-emerald-600 shadow-xl z-20 transform -translate-x-1/2 -translate-y-1/2 transition-transform duration-300 group-hover:scale-110">
                 <div className="absolute inset-1 rounded-full bg-emerald-100 animate-pulse" />
              </div>

              {/* Card Container */}
              <div className={cn(
                "w-full md:w-[45%] pl-12 md:pl-0 group",
                isEven ? "md:text-right" : "md:text-left"
              )}>
                <div className={cn(
                  "relative p-6 rounded-2xl bg-white border border-emerald-100 shadow-lg hover:shadow-2xl hover:border-emerald-200 transition-all duration-500 overflow-hidden",
                  "before:absolute before:inset-0 before:bg-gradient-to-br before:from-emerald-50/50 before:to-transparent before:opacity-0 hover:before:opacity-100 before:transition-opacity"
                )}>
                  {/* Glassmorphism accent */}
                  <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-50 rounded-full blur-3xl opacity-50 group-hover:opacity-80 transition-opacity" />
                  
                  <div className="relative z-10 space-y-3">
                    {/* 1. Date (As requested: Option 1) */}
                    <div className={cn(
                       "inline-flex items-center px-3 py-1 rounded-full bg-emerald-600/10 text-emerald-700 text-[10px] font-bold uppercase tracking-widest",
                       isEven ? "md:flex-row-reverse md:ml-auto" : ""
                    )}>
                      {item.date || "Event Date"}
                    </div>

                    {/* 2. Title */}
                    <h3 className="text-xl md:text-2xl font-black text-foreground tracking-tight leading-tight group-hover:text-emerald-700 transition-colors">
                      {item.title || "Untitled Event"}
                    </h3>

                    {/* 3. Description */}
                    {item.description && (
                      <div 
                        className="prose prose-sm max-w-none text-muted-foreground leading-relaxed break-words font-medium [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5"
                        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(item.description) }}
                      />
                    )}
                    {!item.description && <p className="text-muted-foreground/50 italic text-sm">No description provided for this milestone.</p>}
                  </div>
                  
                  {/* Subtle directional arrow for desktop */}
                  <div className={cn(
                    "hidden md:block absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-b border-r border-emerald-100 rotate-[135deg] transform",
                    isEven ? "-right-2 -rotate-45" : "-left-2 rotate-[135deg]"
                  )} />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
