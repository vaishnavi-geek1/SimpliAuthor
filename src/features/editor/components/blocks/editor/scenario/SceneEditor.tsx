"use client";

import { ImageIcon, Pencil, User2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScenarioScene } from "./types";
import ScenePreview from "./ScenePreview";
import ScenarioToggle from "./ScenarioToggle";
import CharacterCombobox from "./CharacterCombobox";
import { ScenarioCharacterAsset } from "./scenario-assets";

type SceneEditorProps = {
  scene: ScenarioScene;
  onUpdateScene: (patch: Partial<ScenarioScene>) => void;
  /** Reserved for future media picker integrations. */
  onOpenMedia?: (tab: "ai" | "upload" | "library" | "sources") => void;
  onSelectCharacter: (character: ScenarioCharacterAsset) => void;
};

export default function SceneEditor({
  scene,
  onUpdateScene,
  onSelectCharacter,
}: SceneEditorProps) {
  return (
    <div className="space-y-4 px-3 py-4">
      <div className="space-y-0.5">
        <h1 className="text-[18px] font-semibold leading-tight tracking-tight text-foreground">
          {scene.title || `Scene ${scene.orderIndex}`}
        </h1>
        <p className="text-xs text-muted-foreground">
          Background and character for this scene.
        </p>
      </div>

      <ScenePreview scene={scene} characterPosition="left" />

      <div className="grid grid-cols-1 gap-2.5">
        <ConfigCard
          title="Background"
          icon={<ImageIcon className="h-3.5 w-3.5 text-[#6b6b6b]" aria-hidden />}
        >
          <ScenarioToggle
            label="Blur background"
            checked={scene.blurBackground}
            onCheckedChange={(blurBackground) => onUpdateScene({ blurBackground })}
          />
        </ConfigCard>

        <ConfigCard
          title="Character"
          icon={<User2 className="h-3.5 w-3.5 text-[#6b6b6b]" aria-hidden />}
          actions={
            <CharacterCombobox
              selectedUrl={scene.character?.url}
              onSelect={onSelectCharacter}
            >
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 gap-1 px-1.5 text-[12.5px] font-semibold text-muted-foreground hover:bg-muted hover:text-foreground active:bg-muted data-[state=open]:bg-muted data-[state=open]:text-foreground"
                aria-label="Edit character"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </Button>
            </CharacterCombobox>
          }
        >
          <ScenarioToggle
            label="Show character"
            checked={scene.showCharacter}
            onCheckedChange={(showCharacter) => onUpdateScene({ showCharacter })}
          />
        </ConfigCard>
      </div>
    </div>
  );
}

function ConfigCard({
  title,
  icon,
  actions,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="flex h-full flex-col rounded-lg border border-[#e2e2e2] bg-white px-3 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <header className="mb-1.5 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-[12.5px] font-semibold text-foreground">
          {icon}
          {title}
        </span>
        {actions}
      </header>
      <div className="flex-1">{children}</div>
    </section>
  );
}
