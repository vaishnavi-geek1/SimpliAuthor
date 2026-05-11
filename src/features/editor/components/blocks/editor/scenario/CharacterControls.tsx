"use client";

import { ChevronDown } from "lucide-react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { expressionOptions } from "./scenario-utils";
import ScenarioToggle from "./ScenarioToggle";
import ScenarioCharacterImage from "./ScenarioCharacterImage";
import CharacterCombobox from "./CharacterCombobox";
import {
  ScenarioCharacterAsset,
  getCharacterByImage,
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
   * If provided, renders a searchable character picker as the avatar trigger
   * (instead of a static avatar pill). Reports the chosen character.
   */
  onSelectCharacter?: (character: ScenarioCharacterAsset) => void;

  /** "stacked" = label above + toggle row + avatar+expression row.
   *  "row"     = single horizontal row [avatar | expression dropdown | edit]. */
  layout?: "stacked" | "row";

  className?: string;
  /** Merged onto the expression `SelectTrigger` (e.g. `flex-1` for Text step layout). */
  expressionTriggerClassName?: string;
  /**
   * Show the expression dropdown even when the searchable character picker
   * is also rendered. Defaults to `false` (picker-only). Response cards set
   * this to `true` so the per-response expression remains editable.
   */
  forceShowExpression?: boolean;
  /**
   * Disable the character picker + expression dropdown.
   * Typically wired to the "Show character" toggle so that, when the step
   * hides the character, neither control accepts input.
   */
  disabled?: boolean;
};

function ReadOnlyAvatar({ url, alt }: { url?: string; alt?: string }) {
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

function CharacterPickerTrigger({
  url,
  altText,
  onSelectCharacter,
  disabled,
}: {
  url?: string;
  altText?: string;
  onSelectCharacter: (character: ScenarioCharacterAsset) => void;
  disabled?: boolean;
}) {
  const known = getCharacterByImage(url);
  const label = known?.name || altText || "Choose character";

  return (
    <CharacterCombobox selectedUrl={url} onSelect={onSelectCharacter}>
      <button
        type="button"
        aria-label="Choose character"
        disabled={disabled}
        aria-disabled={disabled || undefined}
        className={cn(
          "group flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full border border-[#dcdcdc] bg-background pl-1 pr-3 text-left text-[13px] text-foreground",
          "transition-colors hover:bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-muted",
          disabled && "cursor-not-allowed opacity-60 hover:bg-background",
        )}
      >
        <span className="relative flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#e2e2e2] bg-[#f3f3f3]">
          <ScenarioCharacterImage
            src={resolveAvatarPortraitImage(url)}
            alt={label}
            fallback="badge"
            fill
            className="object-cover"
            unoptimized
          />
        </span>
        <span
          className={cn(
            "min-w-0 flex-1 truncate font-medium",
            !known && "text-muted-foreground",
          )}
        >
          {label}
        </span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
      </button>
    </CharacterCombobox>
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
  expressionTriggerClassName,
  forceShowExpression = false,
  disabled = false,
}: CharacterControlsProps) {
  const expressionSelect = (
    <Select value={expression} onValueChange={onExpressionChange} disabled={disabled}>
      <SelectTrigger
        className={cn(
          "h-9 rounded-full border-[#dcdcdc] bg-background px-3 text-[13px]",
          expressionTriggerClassName ?? "w-[160px] shrink-0",
          disabled && "cursor-not-allowed opacity-60",
        )}
      >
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
  );

  const characterControl = onSelectCharacter ? (
    <CharacterPickerTrigger
      url={avatarUrl}
      altText={avatarAltText}
      onSelectCharacter={onSelectCharacter}
      disabled={disabled}
    />
  ) : (
    <ReadOnlyAvatar url={avatarUrl} alt={avatarAltText} />
  );

  // When the searchable character picker is shown, the per-pose registry
  // already conveys expression (Thinking / Happy / Worried / ...), so by
  // default we don't render the separate expression dropdown to avoid
  // duplication. Callers that need *per-instance* expression (e.g. response
  // cards) pass `forceShowExpression`.
  const showExpression = !onSelectCharacter || forceShowExpression;

  if (layout === "row") {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        {characterControl}
        {showExpression && expressionSelect}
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
        {characterControl}
        {showExpression && expressionSelect}
      </div>

      {/* "Character:" label kept here for legacy; consumer may render their own. */}
      <Label className="sr-only">Character</Label>
    </div>
  );
}
