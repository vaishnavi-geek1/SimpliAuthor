"use client";

import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

type ScenarioToggleProps = {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** Renders the On/Off label inline with the switch (Articulate Rise style). */
  showStateLabel?: boolean;
  className?: string;
  disabled?: boolean;
  id?: string;
};

export default function ScenarioToggle({
  label,
  checked,
  onCheckedChange,
  showStateLabel = true,
  className,
  disabled,
  id,
}: ScenarioToggleProps) {
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex cursor-pointer select-none items-center justify-between gap-3 py-1",
        disabled && "cursor-not-allowed opacity-60",
        className,
      )}
    >
      <span className="text-[13px] text-[#3d3d3d]">{label}</span>
      <span className="flex items-center gap-2">
        {showStateLabel && (
          <span
            className={cn(
              "min-w-[22px] text-right text-[12px] font-semibold",
              checked ? "text-foreground" : "text-[#9a9a9a]",
            )}
            aria-hidden
          >
            {checked ? "On" : "Off"}
          </span>
        )}
        <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} disabled={disabled} />
      </span>
    </label>
  );
}
