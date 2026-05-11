import React from "react";
import { Block } from "@/types/course";
import { Check, Palette, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StyleConfigProps {
  block: Block;
  onUpdate: (block: Block) => void;
}

export function StyleConfig({ block, onUpdate }: StyleConfigProps) {
  const style = block.style || {};

  const updateStyle = (updates: Partial<typeof style>) => {
    onUpdate({
      ...block,
      style: {
        ...style,
        ...updates
      }
    });
  };

  const colors = [
    { id: "light", label: "Light", className: "bg-white text-black border border-border" },
    { id: "gray", label: "Gray", className: "bg-muted text-foreground" },
    { id: "theme", label: "Theme", className: "bg-primary text-primary-foreground" },
    { id: "theme-tint", label: "Theme tint", className: "bg-primary/10 text-primary" },
    { id: "dark", label: "Dark", className: "bg-zinc-800 text-white" },
    { id: "black", label: "Black", className: "bg-black text-white" },
    { id: "custom", label: "Custom", className: "bg-white text-black border border-border" },
    { id: "image", label: "Image", className: "bg-muted text-foreground relative overflow-hidden" },
  ];

  const currentColor = style.backgroundColor || "light";

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <label className="text-sm font-medium text-muted-foreground">Color</label>
        <div className="flex flex-col gap-2">
          {colors.map((color) => (
            <button
              key={color.id}
              onClick={() => updateStyle({ backgroundColor: color.id })}
              className={cn(
                "w-full flex items-center justify-between px-4 py-3 rounded-md text-sm font-semibold transition-all shadow-sm",
                color.className,
                currentColor === color.id ? "ring-2 ring-primary ring-offset-1" : "hover:opacity-90"
              )}
            >
              <div className="flex items-center gap-2 relative z-10">
                {color.label}
                {color.id === "custom" && <Palette className="w-4 h-4 ml-2 text-muted-foreground" />}
              </div>
              {currentColor === color.id && (
                <div className="bg-foreground/20 rounded-full p-0.5 z-10">
                  <Check className="w-3 h-3 text-current" />
                </div>
              )}
              {color.id === "image" && (
                <div className="absolute inset-0 z-0 opacity-40">
                  {/* Placeholder for an image background */}
                  <div className="w-full h-full bg-gradient-to-r from-gray-300 to-gray-500" />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
