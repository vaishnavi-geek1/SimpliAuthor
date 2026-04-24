"use client";

import * as React from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEFAULT_CHART_PICKER_COLORS } from "../../chart/chartUtils";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface ChartColorPickerProps {
  color: string;
  onChange: (color: string) => void;
  className?: string;
}

export function ChartColorPicker({ color, onChange, className }: ChartColorPickerProps) {
  const [inputValue, setInputValue] = React.useState(color);

  React.useEffect(() => {
    setInputValue(color);
  }, [color]);

  const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
      onChange(val);
    }
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "h-9 w-9 rounded-md border-2 border-background shadow-sm transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
            className
          )}
          style={{ backgroundColor: color }}
          aria-label="Pick color"
        />
      </PopoverTrigger>
      <PopoverContent className="w-64 p-3" align="start">
        <div className="space-y-3">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Preset Colors
          </div>
          <div className="grid grid-cols-6 gap-2">
            {DEFAULT_CHART_PICKER_COLORS.map((preset) => (
              <button
                key={preset}
                type="button"
                className="group relative h-7 w-7 rounded-full border border-black/5 flex items-center justify-center transition-all hover:scale-110 active:scale-95"
                style={{ backgroundColor: preset }}
                onClick={() => onChange(preset)}
              >
                {color.toLowerCase() === preset.toLowerCase() && (
                  <Check className="h-3 w-3 text-white drop-shadow-sm" />
                )}
                <span className="sr-only">{preset}</span>
              </button>
            ))}
          </div>
          
          <div className="space-y-1.5 pt-2 border-t mt-2">
            <label className="text-[10px] font-semibold text-muted-foreground uppercase">Hex Color</label>
            <div className="flex gap-2">
              <div 
                className="h-9 w-9 rounded border shrink-0" 
                style={{ backgroundColor: color }} 
              />
              <Input
                value={inputValue}
                onChange={handleHexChange}
                placeholder="#000000"
                className="h-9 text-xs"
              />
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
