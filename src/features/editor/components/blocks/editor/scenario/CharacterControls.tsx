"use client";

import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { expressionOptions } from "./scenario-utils";
import ScenarioToggle from "./ScenarioToggle";
import ScenarioCharacterImage from "./ScenarioCharacterImage";
import CharacterCombobox from "./CharacterCombobox";
import {
  ScenarioCharacterAsset,
  resolveAvatarPortraitImage,
} from "./scenario-assets";

type CharacterControlsProps = {
  /** Optional toggle (omit to render the avatar + expression only, e.g. inside a response card). */
  showToggle?: boolean;
  showCharacter?: boolean;
  onToggleShowCharacter?: (next: boolean) => void;

  /** Avatar URL (resolved character image) - falls back to default pose when empty. */
  avatarUrl?: string;
  avatarAltText?: string;

  expression: string;
  onExpressionChange: (value: string) => void;

  /** Customize available expression options (defaults to scenario-utils.expressionOptions). */
  options?: string[];

  /**
   * If provided, the pencil button opens the searchable character combobox
   * and reports the selected character via this handler.
   */
  onSelectCharacter?: (character: ScenarioCharacterAsset) => void;

  /** "stacked" = label above + toggle row + avatar+expression row.
   *  "row"     = single horizontal row [avatar | expression dropdown | edit]. */
  layout?: "stacked" | "row";

  className?: string;
};

function Avatar({ url, alt }: { url?: string; alt?: string }) {
  const resolved = resolveAvatarPortraitImage(url);
  return (
    <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#e2e2e2] bg-[#f3f3f3]">
      <ScenarioCharacterImage
        src={resolved}
        alt={alt || "Character avatar"}
        fallback="badge"
        fill
        className="object-cover"
        unoptimized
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
  onSelectCharacter,
  layout = "stacked",
  className,
}: CharacterControlsProps) {
  const editButton = onSelectCharacter ? (
    <CharacterCombobox selectedUrl={avatarUrl} onSelect={onSelectCharacter}>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        aria-label="Change character"
        className="h-9 w-9 shrink-0 text-muted-foreground hover:bg-muted hover:text-foreground active:bg-muted data-[state=open]:bg-muted data-[state=open]:text-foreground"
      >
        <Pencil className="h-3.5 w-3.5" />
      </Button>
    </CharacterCombobox>
  ) : null;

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
        {editButton}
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
        {editButton}
      </div>

      {/* "Character:" label kept here for legacy; consumer may render their own. */}
      <Label className="sr-only">Character</Label>
    </div>
  );
}
