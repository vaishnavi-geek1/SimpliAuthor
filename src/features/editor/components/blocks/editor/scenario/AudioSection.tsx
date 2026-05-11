"use client";

import { Mic } from "lucide-react";
import { Button } from "@/components/ui/button";

type AudioSectionProps = {
  /** Optional: hooked up later when the audio API arrives. */
  onRecordOrUpload?: () => void;
  label?: string;
  description?: string;
  disabled?: boolean;
};

export default function AudioSection({
  onRecordOrUpload,
  label = "Audio",
  description = "Record or upload audio, or create AI audio.",
  disabled,
}: AudioSectionProps) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="space-y-1">
        <p className="text-[13px] font-semibold text-foreground">{label}</p>
        <p className="text-[12.5px] text-[#6b6b6b]">{description}</p>
      </div>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        onClick={onRecordOrUpload}
        disabled={disabled}
        aria-label="Record or upload audio"
        className="h-9 w-9 shrink-0 text-[#6b6b6b] hover:bg-black/5"
      >
        <Mic className="h-4 w-4" />
      </Button>
    </div>
  );
}
