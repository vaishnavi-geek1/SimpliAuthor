"use client";
import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface BannerImagePreviewProps {
  content: {
    image?: {
      altText?: string;
      fileId?: string;
      url?: string;
    };
    caption?: string;
  };
}

export default function BannerImagePreview({ content }: BannerImagePreviewProps) {
  const image = content?.image;
  const imageUrl = image?.url;
  const altText = image?.altText || "Banner image";
  const caption = content?.caption;

  if (!imageUrl) {
    return (
      <div className="my-10 aspect-[21/9] w-full rounded-2xl bg-muted/30 flex items-center justify-center border-2 border-dashed border-emerald-600/20">
        <p className="text-muted-foreground italic font-medium">Please select a banner image</p>
      </div>
    );
  }

  return (
    <div className="my-12 space-y-6">
      <div className="relative aspect-[21/9] w-full rounded-3xl overflow-hidden shadow-2xl shadow-primary/5 ring-1 ring-emerald-600/10 group">
        <Image
          src={imageUrl}
          alt={altText}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          priority
        />
        {/* Subtle overlay Gradient to add depth */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
      </div>
      
      {caption && (
        <div className="max-w-3xl mx-auto px-4">
          <div className="h-px w-12 bg-emerald-600/30 mx-auto mb-4" />
          <p className="text-center text-sm md:text-base text-muted-foreground font-medium italic leading-relaxed">
            {caption}
          </p>
        </div>
      )}
    </div>
  );
}
