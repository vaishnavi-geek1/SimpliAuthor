"use client";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type AccessibilitySectionProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  rows?: number;
  id?: string;
};

export default function AccessibilitySection({
  value,
  onChange,
  placeholder = "Add description here ...",
  label = "Description (optional)",
  rows = 2,
  id,
}: AccessibilitySectionProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-[13px] font-semibold text-foreground">
        {label}
      </Label>
      <Textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="resize-none"
      />
    </div>
  );
}
