"use client";

import { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import CharacterCard from "./CharacterCard";
import { CharacterAgeGroup, CharacterClothing, CharacterFilters, CharacterGender, MockCharacter } from "./character";
import { resolveCharacterImage } from "./scenario-assets";

type CharacterSelectionModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  characters: MockCharacter[];
  selectedCharacterUrl?: string;
  onSelect: (character: MockCharacter) => void;
};

const clothingOptions: CharacterClothing[] = ["Business Casual", "Casual", "Corporate", "Industry", "Medical"];
const genderOptions: CharacterGender[] = ["Male", "Female"];
const ageOptions: CharacterAgeGroup[] = ["20s-30s", "40s-50s", "60s+"];

const toggleOption = <T extends string>(arr: T[], value: T) => (arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value]);

export default function CharacterSelectionModal({ open, onOpenChange, characters, selectedCharacterUrl, onSelect }: CharacterSelectionModalProps) {
  const resolvedSelection = selectedCharacterUrl ? resolveCharacterImage(selectedCharacterUrl) : "";

  const [filters, setFilters] = useState<CharacterFilters>({
    clothing: [],
    gender: [],
    ageGroup: [],
  });

  const filtered = useMemo(() => {
    return characters.filter((c) => {
      const matchClothing = filters.clothing.length === 0 || filters.clothing.includes(c.clothing);
      const matchGender = filters.gender.length === 0 || filters.gender.includes(c.gender);
      const matchAge = filters.ageGroup.length === 0 || filters.ageGroup.includes(c.ageGroup);
      return matchClothing && matchGender && matchAge;
    });
  }, [characters, filters]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] max-w-5xl overflow-hidden">
        <DialogHeader>
          <DialogTitle>SELECT CHARACTER</DialogTitle>
        </DialogHeader>
        <div className="grid h-[68vh] grid-cols-[220px_1fr] gap-6">
          <div className="overflow-y-auto border-r pr-4 text-sm">
            <div className="space-y-5">
              <div>
                <p className="mb-2 font-semibold">Clothing</p>
                <div className="space-y-1">
                  {clothingOptions.map((opt) => (
                    <label key={opt} className="flex items-center gap-2">
                      <Checkbox checked={filters.clothing.includes(opt)} onCheckedChange={() => setFilters((f) => ({ ...f, clothing: toggleOption(f.clothing, opt) }))} />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 font-semibold">Gender</p>
                <div className="space-y-1">
                  {genderOptions.map((opt) => (
                    <label key={opt} className="flex items-center gap-2">
                      <Checkbox checked={filters.gender.includes(opt)} onCheckedChange={() => setFilters((f) => ({ ...f, gender: toggleOption(f.gender, opt) }))} />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 font-semibold">Age</p>
                <div className="space-y-1">
                  {ageOptions.map((opt) => (
                    <label key={opt} className="flex items-center gap-2">
                      <Checkbox checked={filters.ageGroup.includes(opt)} onCheckedChange={() => setFilters((f) => ({ ...f, ageGroup: toggleOption(f.ageGroup, opt) }))} />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
              <button
                type="button"
                className="text-xs text-muted-foreground underline"
                onClick={() => setFilters({ clothing: [], gender: [], ageGroup: [] })}
              >
                Clear filters
              </button>
            </div>
          </div>

          <div className="overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded border text-sm text-muted-foreground">No characters match selected filters.</div>
            ) : (
              <div className="grid grid-cols-4 gap-4">
                {filtered.map((character) => (
                  <CharacterCard
                    key={character.id}
                    character={character}
                    selected={Boolean(resolvedSelection) && resolvedSelection === character.image}
                    onSelect={(picked) => {
                      onSelect(picked);
                      onOpenChange(false);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

