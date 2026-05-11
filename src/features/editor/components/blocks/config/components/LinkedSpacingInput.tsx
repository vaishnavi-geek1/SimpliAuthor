import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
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
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label>{label}</Label>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {isLinked ? <Link className="h-3 w-3" /> : <Unlink className="h-3 w-3" />}
          </span>
          <Switch
            checked={isLinked}
            onCheckedChange={onLinkChange}
            aria-label="Link top and bottom spacing"
          />
        </div>
      </div>
      <div className="flex gap-4">
        <div className="flex-1 space-y-1">
          <Label className="text-xs text-muted-foreground">{isLinked ? "Spacing" : "Top"}</Label>
          <Input
            type="number"
            min={0}
            max={150}
            value={isLinked ? topValue : topValue}
            onChange={(e) => {
              const val = parseInt(e.target.value) || 0;
              if (isLinked) {
                onLinkedChange(val);
              } else {
                onTopChange(val);
              }
            }}
          />
        </div>
        {!isLinked && (
          <div className="flex-1 space-y-1">
            <Label className="text-xs text-muted-foreground">Bottom</Label>
            <Input
              type="number"
              min={0}
              max={150}
              value={bottomValue}
              onChange={(e) => {
                const val = parseInt(e.target.value) || 0;
                onBottomChange(val);
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
