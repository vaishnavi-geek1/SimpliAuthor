import React from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";

interface LinkedSpacingInputProps {
  label?: string;
  isLinked: boolean;
  onLinkChange: (linked: boolean) => void;
  topValue: number;
  bottomValue: number;
  onTopChange: (val: number) => void;
  onBottomChange: (val: number) => void;
  onLinkedChange: (val: number) => void;
}

export function LinkedSpacingInput({
  label = "Vertical Spacing",
  isLinked,
  onLinkChange,
  topValue,
  bottomValue,
  onTopChange,
  onBottomChange,
  onLinkedChange,
}: LinkedSpacingInputProps) {
  const MAX_SPACING = 120;

  const handleTopChange = (val: number) => {
    const safeVal = Math.min(Math.max(0, val), MAX_SPACING);
    if (isLinked) {
      onLinkedChange(safeVal);
    } else {
      onTopChange(safeVal);
    }
  };

  const handleBottomChange = (val: number) => {
    const safeVal = Math.min(Math.max(0, val), MAX_SPACING);
    onBottomChange(safeVal);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-semibold">{label}</Label>
        <div className="flex items-center gap-2">
          <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
            {isLinked ? "Linked" : "Independent"}
          </span>
          <Switch
            checked={isLinked}
            onCheckedChange={onLinkChange}
            aria-label="Link top and bottom spacing"
            className="scale-75"
          />
        </div>
      </div>

      <div className="space-y-6 pt-2">
        {/* Top / Linked Slider Section */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <Label className="text-xs text-muted-foreground">
              {isLinked ? "Top & Bottom" : "Top"}
            </Label>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                value={topValue}
                onChange={(e) => handleTopChange(parseInt(e.target.value) || 0)}
                className="h-7 w-16 text-xs font-mono px-2"
                min={0}
                max={MAX_SPACING}
              />
              <span className="text-[10px] text-muted-foreground font-mono">px</span>
            </div>
          </div>
          <Slider
            value={[topValue]}
            min={0}
            max={MAX_SPACING}
            step={1}
            onValueChange={(vals) => handleTopChange(vals[0])}
          />
        </div>

        {/* Bottom Slider Section (Only if not linked) */}
        {!isLinked && (
          <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
            <div className="flex justify-between items-center">
              <Label className="text-xs text-muted-foreground">Bottom</Label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={bottomValue}
                  onChange={(e) => handleBottomChange(parseInt(e.target.value) || 0)}
                  className="h-7 w-16 text-xs font-mono px-2"
                  min={0}
                  max={MAX_SPACING}
                />
                <span className="text-[10px] text-muted-foreground font-mono">px</span>
              </div>
            </div>
            <Slider
              value={[bottomValue]}
              min={0}
              max={MAX_SPACING}
              step={1}
              onValueChange={(vals) => handleBottomChange(vals[0])}
            />
          </div>
        )}
      </div>
    </div>
  );
}
