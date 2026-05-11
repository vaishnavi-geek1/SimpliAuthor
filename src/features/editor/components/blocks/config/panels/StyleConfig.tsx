import React, { useState } from "react";
import { Block } from "@/types/course";
import { Check, Palette, Image as ImageIcon, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import ImageLibrary from "@/features/file-library/components/ImageLibrary";

interface StyleConfigProps {
  block: Block;
  onUpdate: (block: Block) => void;
}

export function StyleConfig({ block, onUpdate }: StyleConfigProps) {
  const style = block.style || {};
  const [showLibrary, setShowLibrary] = useState(false);
  const pendingAsset = React.useRef<{ url?: string; id?: string }>({});

  const updateStyle = (updates: Partial<typeof style>) => {
    onUpdate({
      ...block,
      style: {
        ...style,
        ...updates
      }
    });
  };

  const presetColors = [
    "#ef4444", "#f97316", "#f59e0b", "#10b981", "#3b82f6", "#6366f1", "#a855f7", "#ec4899",
    "#000000", "#4b5563", "#9ca3af", "#e5e7eb", "#ffffff"
  ];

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
    <div className="space-y-6">
      <div className="space-y-3">
        <label className="text-sm font-medium text-muted-foreground">Background Style</label>
        <div className="flex flex-col gap-2">
          {colors.map((color) => (
            <div key={color.id} className="space-y-2">
              <button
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
                  {color.id === "image" && <ImageIcon className="w-4 h-4 ml-2 text-muted-foreground" />}
                </div>
                {currentColor === color.id && (
                  <div className="bg-foreground/20 rounded-full p-0.5 z-10">
                    <Check className="w-3 h-3 text-current" />
                  </div>
                )}
                {color.id === "image" && style.backgroundImage?.url && (
                   <div 
                    className="absolute inset-0 z-0 opacity-40 bg-cover bg-center"
                    style={{ backgroundImage: `url(${style.backgroundImage.url})` }}
                   />
                )}
              </button>

              {/* Custom Color Palette */}
              {color.id === "custom" && currentColor === "custom" && (
                <div className="p-3 bg-background border rounded-md shadow-inner space-y-3 animate-in fade-in slide-in-from-top-2">
                  <div className="grid grid-cols-7 gap-2">
                    {presetColors.map((hex) => (
                      <button
                        key={hex}
                        onClick={() => updateStyle({ customColor: hex })}
                        className={cn(
                          "w-6 h-6 rounded-full border border-border shadow-sm transition-transform hover:scale-110",
                          style.customColor === hex && "ring-2 ring-primary ring-offset-2"
                        )}
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded border border-border shrink-0" style={{ backgroundColor: style.customColor || "#ffffff" }} />
                    <Input
                      value={style.customColor || ""}
                      onChange={(e) => updateStyle({ customColor: e.target.value })}
                      placeholder="#000000"
                      className="h-8 text-xs font-mono"
                    />
                  </div>
                </div>
              )}

              {/* Image Selection */}
              {color.id === "image" && currentColor === "image" && (
                <div className="p-3 bg-background border rounded-md shadow-inner space-y-3 animate-in fade-in slide-in-from-top-2">
                  {style.backgroundImage?.url ? (
                    <div className="space-y-2">
                      <div className="relative aspect-video rounded-md overflow-hidden border bg-muted">
                        <img 
                          src={style.backgroundImage.url} 
                          alt="Background" 
                          className="w-full h-full object-cover"
                        />
                        <button 
                          onClick={() => setShowLibrary(true)}
                          className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity"
                        >
                          <span className="text-white text-xs font-medium">Change Image</span>
                        </button>
                      </div>
                      <button 
                        onClick={() => updateStyle({ backgroundImage: undefined })}
                        className="text-[10px] text-destructive hover:underline"
                      >
                        Remove Image
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowLibrary(true)}
                      className="w-full h-24 border-2 border-dashed rounded-md flex flex-col items-center justify-center gap-2 text-muted-foreground hover:bg-muted/50 transition-colors"
                    >
                      <Plus className="w-5 h-5" />
                      <span className="text-xs font-medium">Choose Background Image</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <ImageLibrary
        isAssetLibraryOpen={showLibrary}
        setIsAssetLibraryOpen={setShowLibrary}
        setNewCourseAssetURL={(url) => {
          pendingAsset.current.url = url;
          if (pendingAsset.current.id) {
            updateStyle({
              backgroundImage: { url, fileId: pendingAsset.current.id }
            });
            pendingAsset.current = {};
          }
        }}
        setNewCourseAssetId={(id) => {
          pendingAsset.current.id = id;
          if (pendingAsset.current.url) {
            updateStyle({
              backgroundImage: { url: pendingAsset.current.url, fileId: id }
            });
            pendingAsset.current = {};
          }
          setShowLibrary(false);
        }}
        type="image"
      />
    </div>
  );
}
