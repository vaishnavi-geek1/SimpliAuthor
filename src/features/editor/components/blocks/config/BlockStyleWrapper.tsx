import React from "react";
import { Block } from "@/types/course";
import { cn } from "@/lib/utils";

interface BlockStyleWrapperProps {
  block: Block;
  children: React.ReactNode;
  className?: string;
}

export function BlockStyleWrapper({ block, children, className }: BlockStyleWrapperProps) {
  const style = block.style || {};
  const config = block.config || {};

  const getBackgroundColorClass = (color?: string) => {
    switch (color) {
      case "light": return "bg-white text-slate-900 border border-slate-200";
      case "gray": return "bg-slate-100 text-slate-900";
      case "theme": return "bg-primary text-primary-foreground";
      case "theme-tint": return "bg-primary/10 text-primary border border-primary/20";
      case "dark": return "bg-slate-800 text-slate-100";
      case "black": return "bg-black text-white";
      default: return "bg-transparent";
    }
  };

  const getPaddingClass = (padding?: string) => {
    // Map sectionSpacing from TextBlockConfig if blockPadding is missing
    const resolvedPadding = padding || config.sectionSpacing;
    switch (resolvedPadding) {
      case "s":
      case "narrow": return "py-4 px-4 sm:px-6";
      case "m":
      case "regular": return "py-8 px-4 sm:px-8";
      case "l":
      case "wide": return "py-12 px-4 sm:px-12";
      default: return "";
    }
  };

  const getContentWidthClass = (width?: string) => {
    // Map contentArea from TextBlockConfig if contentWidth is missing
    const resolvedWidth = width || config.contentArea;
    switch (resolvedWidth) {
      case "s":
      case "compact": return "max-w-2xl mx-auto";
      case "m":
      case "regular": return "max-w-4xl mx-auto";
      case "l":
      case "large": return "max-w-6xl mx-auto";
      default: return "w-full";
    }
  };

  const bgClass = getBackgroundColorClass(style.backgroundColor);
  const paddingClass = getPaddingClass(config.blockPadding);
  const widthClass = getContentWidthClass(config.contentWidth);

  const customStyle: React.CSSProperties = {};
  
  // Always apply vertical spacing if present, or if blockPadding is custom
  const topPadding = config.paddingTop ?? config.verticalSpacingTop ?? config.verticalSpacing;
  const bottomPadding = config.paddingBottom ?? config.verticalSpacingBottom ?? config.verticalSpacing;

  if (topPadding !== undefined) customStyle.paddingTop = `${topPadding}px`;
  if (bottomPadding !== undefined) customStyle.paddingBottom = `${bottomPadding}px`;
  
  if (config.blockPadding === "custom" || config.verticalSpacing !== undefined) {
    customStyle.paddingLeft = "1.5rem";
    customStyle.paddingRight = "1.5rem";
  }

  if (style.backgroundColor === "custom" && style.customColor) {
    customStyle.backgroundColor = style.customColor;
  }

  if (style.backgroundColor === "image" && style.backgroundImage?.url) {
    customStyle.backgroundImage = `url(${style.backgroundImage.url})`;
    customStyle.backgroundSize = "cover";
    customStyle.backgroundPosition = "center";
    customStyle.backgroundRepeat = "no-repeat";
  }

  const isCustomBg = bgClass !== "bg-transparent" || !!style.customColor || (style.backgroundColor === "image" && !!style.backgroundImage?.url);

  return (
    <div 
      className={cn(
        "w-full transition-all duration-300 rounded-md overflow-hidden relative", 
        bgClass, 
        paddingClass, 
        // When a custom background is applied, force the immediate inner block wrappers to be transparent
        // so the wrapper background is visible, overriding the hardcoded bg classes in components
        isCustomBg && "[&>div>div]:!bg-transparent [&>div>div>div]:!bg-transparent",
        className
      )}
      style={Object.keys(customStyle).length > 0 ? customStyle : undefined}
    >
      <div className={cn("w-full relative z-10", widthClass)}>
        {children}
      </div>
    </div>
  );
}
