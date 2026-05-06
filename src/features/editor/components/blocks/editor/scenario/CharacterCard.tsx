"use client";

import Image from "next/image";
import { MockCharacter } from "./character";

type CharacterCardProps = {
  character: MockCharacter;
  selected: boolean;
  onSelect: (character: MockCharacter) => void;
};

export default function CharacterCard({ character, selected, onSelect }: CharacterCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(character)}
      className={`rounded border p-2 text-center transition-all duration-200 ${selected ? "border-black ring-2 ring-black/15" : "border-border hover:border-muted-foreground"}`}
    >
      <div className="relative mx-auto h-28 w-20 overflow-hidden rounded bg-muted/30">
        <Image src={character.image} alt={character.name} fill className="object-contain" unoptimized />
      </div>
      <p className="mt-1 text-xs">{character.name}</p>
    </button>
  );
}

