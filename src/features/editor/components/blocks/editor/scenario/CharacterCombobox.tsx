"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import {
  CHARACTER_REGISTRY,
  ScenarioCharacterAsset,
  resolveCharacterImage,
} from "./scenario-assets";
import ScenarioCharacterImage from "./ScenarioCharacterImage";

type CharacterComboboxProps = {
  /** Current `scene.character.url` (or any URL — legacy paths are resolved). */
  selectedUrl?: string | null;
  onSelect: (character: ScenarioCharacterAsset) => void;
  /** Trigger element (e.g. an "Edit" button or pencil icon). */
  children: React.ReactNode;
  /** Tailwind classes for the popover content. */
  contentClassName?: string;
  /** Popover alignment (defaults to `end`). */
  align?: "start" | "center" | "end";
};

/**
 * Searchable character picker.
 *
 * Reads the central `CHARACTER_REGISTRY`, supports text search across name /
 * gender / clothing / pose label, and reports the picked character via
 * `onSelect`. Replaces the heavier modal flow with an inline dropdown.
 */
export default function CharacterCombobox({
  selectedUrl,
  onSelect,
  children,
  contentClassName,
  align = "end",
}: CharacterComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  const resolvedSelection = selectedUrl ? resolveCharacterImage(selectedUrl) : "";

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CHARACTER_REGISTRY;
    return CHARACTER_REGISTRY.filter((c) =>
      [c.name, c.gender, c.clothing, c.slug]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [query]);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    } else {
      setQuery("");
    }
  }, [open]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent
        align={align}
        className={cn(
          "w-[300px] p-0",
          contentClassName,
        )}
      >
        <div className="flex items-center gap-2 border-b border-border px-3 py-2">
          <Search className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />
          <Input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search characters"
            className="h-8 border-0 bg-transparent p-0 text-[13px] shadow-none focus-visible:ring-0"
          />
        </div>

        <div className="max-h-[280px] overflow-y-auto py-1">
          {items.length === 0 ? (
            <p className="px-3 py-6 text-center text-[12.5px] text-muted-foreground">
              No characters match &quot;{query}&quot;.
            </p>
          ) : (
            items.map((c) => {
              const isSelected = Boolean(resolvedSelection) && resolvedSelection === c.image;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    onSelect(c);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center gap-2.5 px-2.5 py-1.5 text-left text-[13px] transition-colors",
                    "hover:bg-accent hover:text-accent-foreground",
                    isSelected && "bg-accent/60 text-accent-foreground",
                  )}
                >
                  <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted/40">
                    <ScenarioCharacterImage
                      src={c.image}
                      alt={c.name}
                      fill
                      className="object-contain"
                      unoptimized
                    />
                  </span>
                  <span className="min-w-0 flex-1 truncate">{c.name}</span>
                  {isSelected && (
                    <Check className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
                  )}
                </button>
              );
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
