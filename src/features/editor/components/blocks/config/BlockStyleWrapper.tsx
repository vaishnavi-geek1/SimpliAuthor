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
    switch (padding) {
      case "s": return "py-4 px-4 sm:px-6";
      case "m": return "py-8 px-4 sm:px-8";
      case "l": return "py-12 px-4 sm:px-12";
      case "custom": return ""; // Handled by inline styles
      default: return "";
    }
  };

  const getContentWidthClass = (width?: string) => {
    switch (width) {
      case "s": return "max-w-2xl mx-auto";
      case "m": return "max-w-4xl mx-auto";
      case "l": return "max-w-6xl mx-auto";
      default: return "w-full";
    }
  };

  const bgClass = getBackgroundColorClass(style.backgroundColor);
  const paddingClass = getPaddingClass(config.blockPadding);
  const widthClass = getContentWidthClass(config.contentWidth);

  const customStyle: React.CSSProperties = {};
  
  if (config.blockPadding === "custom") {
    if (config.paddingTop !== undefined) customStyle.paddingTop = `${config.paddingTop}px`;
    if (config.paddingBottom !== undefined) customStyle.paddingBottom = `${config.paddingBottom}px`;
    customStyle.paddingLeft = "1.5rem";
    customStyle.paddingRight = "1.5rem";
  }

  if (style.backgroundColor === "custom" && style.customColor) {
    customStyle.backgroundColor = style.customColor;
  }

  const isCustomBg = bgClass !== "bg-transparent" || !!style.customColor;

  return (
    <div 
      className={cn(
        "w-full transition-all duration-300 rounded-md overflow-hidden", 
        bgClass, 
        paddingClass, 
        // When a custom background is applied, force the immediate inner block wrappers to be transparent
        // so the wrapper background is visible, overriding the hardcoded bg classes in components
        isCustomBg && "[&>div>div]:!bg-transparent [&>div>div>div]:!bg-transparent",
        className
      )}
      style={Object.keys(customStyle).length > 0 ? customStyle : undefined}
    >
      <div className={cn("w-full", widthClass)}>
        {children}
      </div>
    </div>
  );
}
