import React, { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

interface AdvancedColorPickerProps {
  color: string;
  onChange: (color: string) => void;
  onDone?: () => void;
}

export function AdvancedColorPicker({ color, onChange, onDone }: AdvancedColorPickerProps) {
  // We'll use HSL for easier slider logic
  const [h, setH] = useState(0);
  const [s, setS] = useState(100);
  const [l, setL] = useState(50);
  const [hex, setHex] = useState(color);

  // Helper to convert HEX to HSL
  const hexToHsl = (hex: string) => {
    let r = 0, g = 0, b = 0;
    if (hex.length === 4) {
      r = parseInt(hex[1] + hex[1], 16);
      g = parseInt(hex[2] + hex[2], 16);
      b = parseInt(hex[3] + hex[3], 16);
    } else if (hex.length === 7) {
      r = parseInt(hex.slice(1, 3), 16);
      g = parseInt(hex.slice(3, 5), 16);
      b = parseInt(hex.slice(5, 7), 16);
    }
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s, l = (max + min) / 2;
    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
  };

  // Helper to convert HSL to HEX
  const hslToHex = (h: number, s: number, l: number) => {
    l /= 100;
    const a = s * Math.min(l, 1 - l) / 100;
    const f = (n: number) => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color).toString(16).padStart(2, "0");
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  };

  useEffect(() => {
    if (color.startsWith("#")) {
      const { h, s, l } = hexToHsl(color);
      setH(h);
      setS(s);
      setL(l);
      setHex(color);
    }
  }, [color]);

  const updateColor = (newH: number, newS: number, newL: number) => {
    setH(newH);
    setS(newS);
    setL(newL);
    const newHex = hslToHex(newH, newS, newL);
    setHex(newHex);
    onChange(newHex);
  };

  const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setHex(val);
    if (/^#[0-9A-Fa-f]{6}$/.test(val) || /^#[0-9A-Fa-f]{3}$/.test(val)) {
      onChange(val);
    }
  };

  const presets = ["#3b82f6", "#1e40af", "#7c3aed", "#dc2626", "#f97316", "#10b981"];

  return (
    <div className="p-4 bg-background border rounded-lg shadow-xl space-y-4 w-[280px]">
      {/* Top Swatches */}
      <div className="flex items-center justify-between">
        <div className="grid grid-cols-3 gap-2">
          {presets.map(p => (
            <button
              key={p}
              className="w-6 h-6 rounded-full border border-border shadow-sm"
              style={{ backgroundColor: p }}
              onClick={() => onChange(p)}
            />
          ))}
        </div>
        <div className="flex flex-col gap-1">
           <div className="flex items-center gap-2 text-[10px] font-medium text-muted-foreground">
             <div className="w-5 h-5 rounded-full bg-primary" /> Theme
           </div>
           <div className="flex items-center gap-2 text-[10px] font-medium text-muted-foreground">
             <div className="w-5 h-5 rounded-full border border-border bg-white" /> Custom
           </div>
        </div>
      </div>

      {/* Saturation/Lightness Square (Simplified with Sliders) */}
      <div className="space-y-4">
        <div 
          className="h-32 w-full rounded-md relative overflow-hidden"
          style={{ backgroundColor: `hsl(${h}, 100%, 50%)` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-white to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
          
          {/* We'll use actual sliders below instead of a drag handle for simplicity/accessibility in this turn */}
        </div>

        <div className="space-y-3">
           <div className="space-y-1">
             <div className="flex justify-between text-[10px] uppercase text-muted-foreground font-bold">
               <span>Hue</span>
               <span>{h}°</span>
             </div>
             <div className="h-4 rounded-full bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 via-blue-500 to-red-500 relative">
               <Slider 
                value={[h]} 
                min={0} 
                max={360} 
                step={1} 
                onValueChange={(vals) => updateColor(vals[0], s, l)}
                className="absolute inset-0 opacity-0"
               />
               <Slider 
                value={[h]} 
                min={0} 
                max={360} 
                step={1} 
                onValueChange={(vals) => updateColor(vals[0], s, l)}
                className="[&>span:first-child]:hidden" // Hide track, keep thumb
               />
             </div>
           </div>

           <div className="space-y-1">
             <div className="flex justify-between text-[10px] uppercase text-muted-foreground font-bold">
               <span>Saturation</span>
               <span>{s}%</span>
             </div>
             <Slider 
              value={[s]} 
              min={0} 
              max={100} 
              step={1} 
              onValueChange={(vals) => updateColor(h, vals[0], l)}
             />
           </div>

           <div className="space-y-1">
             <div className="flex justify-between text-[10px] uppercase text-muted-foreground font-bold">
               <span>Brightness</span>
               <span>{l}%</span>
             </div>
             <Slider 
              value={[l]} 
              min={0} 
              max={100} 
              step={1} 
              onValueChange={(vals) => updateColor(h, s, vals[0])}
             />
           </div>
        </div>
      </div>

      {/* Hex Input & Done */}
      <div className="pt-4 border-t space-y-3">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-muted-foreground uppercase">Hex</span>
            <div className="flex items-center gap-2">
              <Input 
                value={hex}
                onChange={handleHexChange}
                className="h-8 w-24 text-xs font-mono"
              />
              <button 
                onClick={() => onChange("#ffffff")}
                className="text-[10px] text-muted-foreground hover:text-primary transition-colors"
              >
                Reset
              </button>
            </div>
          </div>
          <div 
            className="w-10 h-10 rounded border shadow-inner" 
            style={{ backgroundColor: hslToHex(h, s, l) }}
          />
        </div>
        
        <Button 
          onClick={onDone}
          className="w-full h-8 text-xs font-bold uppercase tracking-widest"
        >
          Done
        </Button>
      </div>
    </div>
  );
}
