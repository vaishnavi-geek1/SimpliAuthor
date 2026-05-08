"use client";

import Image from "next/image";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { expressionOptions } from "./scenario-utils";
import ScenarioToggle from "./ScenarioToggle";

type CharacterControlsProps = {
  /** Optional toggle (omit to render the avatar + expression only, e.g. inside a response card). */
  showToggle?: boolean;
  showCharacter?: boolean;
  onToggleShowCharacter?: (next: boolean) => void;

  /** Avatar URL (resolved character image) - falls back to a neutral placeholder. */
  avatarUrl?: string;
  avatarAltText?: string;

  expression: string;
  onExpressionChange: (value: string) => void;

  /** Customize available expression options (defaults to scenario-utils.expressionOptions). */
  options?: string[];

  /** Show "Edit" pencil that opens the character picker. */
  onEditCharacter?: () => void;

  /** "stacked" = label above + toggle row + avatar+expression row.
   *  "row"     = single horizontal row [avatar | expression dropdown | edit]. */
  layout?: "stacked" | "row";

  className?: string;
};

const DEFAULT_AVATAR =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='32' fill='%23e6e6e6'/><circle cx='32' cy='26' r='10' fill='%23a3a3a3'/><path d='M14 56c0-9 8-16 18-16s18 7 18 16' fill='%23a3a3a3'/></svg>`,
  );

function Avatar({ url, alt }: { url?: string; alt?: string }) {
  return (
    <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#e2e2e2] bg-[#f3f3f3]">
      <Image
        src={url || DEFAULT_AVATAR}
        alt={url ? alt || "Character avatar" : ""}
        fill
        className="object-cover"
        unoptimized
        aria-hidden={!url}
      />
    </span>
  );
}

export default function CharacterControls({
  showToggle = true,
  showCharacter = true,
  onToggleShowCharacter,
  avatarUrl,
  avatarAltText,
  expression,
  onExpressionChange,
  options = expressionOptions,
  onEditCharacter,
  layout = "stacked",
  className,
}: CharacterControlsProps) {
  if (layout === "row") {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <Avatar url={avatarUrl} alt={avatarAltText} />
        <Select value={expression} onValueChange={onExpressionChange}>
          <SelectTrigger className="h-9 min-w-0 flex-1 rounded-full border-[#dcdcdc] bg-white px-3 text-[13px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {options.map((exp) => (
              <SelectItem key={exp} value={exp}>
                {exp[0].toUpperCase() + exp.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {onEditCharacter && (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={onEditCharacter}
            aria-label="Change character"
            className="h-9 w-9 shrink-0 text-muted-foreground hover:bg-muted hover:text-foreground active:bg-muted"
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className={className}>
      {showToggle && (
        <div className="mb-3">
          <ScenarioToggle
            label="Show character"
            checked={showCharacter}
            onCheckedChange={(next) => onToggleShowCharacter?.(next)}
          />
        </div>
      )}

      <div className="flex items-center gap-2">
        <Avatar url={avatarUrl} alt={avatarAltText} />
        <Select value={expression} onValueChange={onExpressionChange}>
          <SelectTrigger className="h-9 min-w-0 flex-1 rounded-full border-[#dcdcdc] bg-white px-3 text-[13px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {options.map((exp) => (
              <SelectItem key={exp} value={exp}>
                {exp[0].toUpperCase() + exp.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {onEditCharacter && (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={onEditCharacter}
            aria-label="Change character"
            className="h-9 w-9 shrink-0 text-muted-foreground hover:bg-muted hover:text-foreground active:bg-muted"
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>

      {/* "Character:" label kept here for legacy; consumer may render their own. */}
      <Label className="sr-only">Character</Label>
    </div>
  );
}
