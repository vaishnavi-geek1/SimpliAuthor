import React from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Link, Unlink } from "lucide-react";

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
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <Label className="text-xs text-muted-foreground">
              {isLinked ? "Top & Bottom" : "Top"}
            </Label>
            <span className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">{topValue}px</span>
          </div>
          <Slider
            value={[topValue]}
            min={0}
            max={200}
            step={1}
            onValueChange={(vals) => {
              const val = vals[0];
              if (isLinked) {
                onLinkedChange(val);
              } else {
                onTopChange(val);
              }
            }}
          />
        </div>

        {!isLinked && (
          <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
            <div className="flex justify-between items-center">
              <Label className="text-xs text-muted-foreground">Bottom</Label>
              <span className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">{bottomValue}px</span>
            </div>
            <Slider
              value={[bottomValue]}
              min={0}
              max={200}
              step={1}
              onValueChange={(vals) => onBottomChange(vals[0])}
            />
          </div>
        )}
      </div>
    </div>
  );
}
