"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  ScenarioContent,
  ScenarioContentType,
  ScenarioResponse,
  ScenarioScene,
} from "./types";
import { defaultAction, defaultResponse } from "./scenario-utils";
import ScenePreview from "./ScenePreview";
import ScenarioToggle from "./ScenarioToggle";
import CharacterControls from "./CharacterControls";
import AccessibilitySection from "./AccessibilitySection";
import AudioSection from "./AudioSection";
import NavigationActionSelect from "./NavigationActionSelect";
import ResponseCard from "./ResponseCard";

const MAX_RESPONSES = 4;

type ContentEditorProps = {
  scene: ScenarioScene;
  content: ScenarioContent;
  scenes: ScenarioScene[];
  onUpdateContent: (patch: Partial<ScenarioContent>) => void;
  onResponseUpdate: (responseId: string, patch: Partial<ScenarioResponse>) => void;
  onOpenCharacterPicker?: () => void;
};

type TabId = "content" | "character" | "branching";

export default function ContentEditor({
  scene,
  content,
  scenes,
  onUpdateContent,
  onResponseUpdate,
  onOpenCharacterPicker,
}: ContentEditorProps) {
  const isDialogue = content.type === "dialogue";
  const responses = content.responses || [];
  const characterAvatarUrl = scene.character?.url || undefined;

  const [tab, setTab] = useState<TabId>("content");

  const handleTypeChange = (next: ScenarioContentType) => {
    if (next === content.type) return;
    if (content.type === "dialogue" && next === "text") {
      const ok = window.confirm("Switching Dialogue to Text will remove responses. Continue?");
      if (!ok) return;
    }
    onUpdateContent(
      next === "dialogue"
        ? {
            type: "dialogue",
            responses: responses.length ? responses : [defaultResponse(1)],
            nextAction: undefined,
          }
        : {
            type: "text",
            responses: undefined,
            nextAction: content.nextAction || defaultAction(),
          },
    );
  };

  const addResponse = () =>
    onUpdateContent({
      responses: [...responses, defaultResponse(responses.length + 1)],
    });

  const deleteResponse = (responseId: string) =>
    onUpdateContent({
      responses: responses.filter((r) => r.id !== responseId).map((r, i) => ({ ...r, orderIndex: i + 1 })),
    });

  return (
    <div>
      {/* anchored preview + identity strip */}
      <div className="space-y-3 px-3 pt-3">
        <ScenePreview scene={scene} characterPosition="left" />
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12.5px] font-semibold tabular-nums text-foreground">
            {scene.orderIndex}.{content.orderIndex}
          </span>
          <Select value={content.type} onValueChange={(v) => handleTypeChange(v as ScenarioContentType)}>
            <SelectTrigger className="h-9 w-[120px] text-[13px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="text">Text</SelectItem>
              <SelectItem value="dialogue">Dialogue</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* sticky compact tabs */}
      <Tabs value={tab} onValueChange={(v) => setTab(v as TabId)} className="mt-3">
        <div className="sticky top-0 z-10 border-b border-border bg-background px-3 pb-2">
          <TabsList className="h-9 w-full justify-start gap-0.5 rounded-md border border-border bg-muted/50 p-0.5">
            <CompactTab value="content">Content</CompactTab>
            <CompactTab value="character">Character</CompactTab>
            <CompactTab value="branching">
              {isDialogue ? `Responses (${responses.length}/${MAX_RESPONSES})` : "Next"}
            </CompactTab>
          </TabsList>
        </div>

        {/* CONTENT — heading + text + accessibility description (grouped: what learners read) */}
        <TabsContent value="content" className="mt-0 space-y-5 px-3 pb-6 pt-4">
          {isDialogue ? (
            <DialogueComposer content={content} onUpdate={onUpdateContent} />
          ) : (
            <TextComposer content={content} onUpdate={onUpdateContent} />
          )}
          <div className="border-t border-border pt-4">
            <AccessibilitySection
              value={content.description || ""}
              onChange={(description) => onUpdateContent({ description })}
            />
          </div>
        </TabsContent>

        {/* CHARACTER — visibility, avatar, expression, audio voicing (grouped: how they hear/see) */}
        <TabsContent value="character" className="mt-0 space-y-4 px-3 pb-6 pt-4">
          <ScenarioToggle
            label="Show character"
            checked={content.showCharacter}
            onCheckedChange={(showCharacter) => onUpdateContent({ showCharacter })}
          />
          <CharacterControls
            layout="row"
            showToggle={false}
            avatarUrl={characterAvatarUrl}
            avatarAltText={scene.character?.altText}
            expression={content.expression}
            onExpressionChange={(expression) => onUpdateContent({ expression })}
            onEditCharacter={onOpenCharacterPicker}
          />
          <div className="rounded-lg border border-border bg-muted/30 p-3">
            <AudioSection />
          </div>
        </TabsContent>

        {/* BRANCHING / RESPONSES */}
        <TabsContent value="branching" className="mt-0 px-3 pb-6 pt-4">
          {isDialogue ? (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-foreground">
                  Responses ({responses.length}/{MAX_RESPONSES})
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 px-2.5 text-[12px] font-semibold"
                  onClick={addResponse}
                  disabled={responses.length >= MAX_RESPONSES}
                >
                  <Plus className="mr-1 h-3.5 w-3.5" />
                  Add
                </Button>
              </div>

              <div className="space-y-3">
                {responses.map((response, idx) => (
                  <ResponseCard
                    key={response.id}
                    response={response}
                    index={idx}
                    scenes={scenes}
                    characterAvatarUrl={characterAvatarUrl}
                    canDelete={responses.length > 1}
                    onDelete={() => deleteResponse(response.id)}
                    onChange={(patch) => onResponseUpdate(response.id, patch)}
                  />
                ))}

                {responses.length < MAX_RESPONSES && (
                  <button
                    type="button"
                    onClick={addResponse}
                    className="flex w-full items-center gap-2.5 rounded-lg border border-dashed border-border bg-transparent px-4 py-2.5 text-left text-[13px] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
                  >
                    <span className="text-[13px] font-semibold tabular-nums">
                      {String(responses.length + 1).padStart(2, "0")}
                    </span>
                    <span>Add a response</span>
                  </button>
                )}
              </div>
            </section>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px] font-semibold text-foreground">Next</span>
              <NavigationActionSelect
                value={content.nextAction || defaultAction()}
                onChange={(next) => onUpdateContent({ nextAction: next })}
                scenes={scenes}
              />
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

/* -------------------------- compact tab trigger -------------------------- */

function CompactTab({ value, children }: { value: string; children: React.ReactNode }) {
  return (
    <TabsTrigger
      value={value}
      className={cn(
        "h-8 flex-1 min-w-0 truncate rounded-md border-0 bg-transparent px-1.5 text-[12px] font-semibold text-muted-foreground",
        "data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm data-[state=active]:border-0",
      )}
    >
      {children}
    </TabsTrigger>
  );
}

/* ------------------------------ composers ------------------------------- */

function TextComposer({
  content,
  onUpdate,
}: {
  content: ScenarioContent;
  onUpdate: (patch: Partial<ScenarioContent>) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="content-heading" className="text-[13px] font-semibold text-foreground">
          Title
        </Label>
        <Input
          id="content-heading"
          value={content.heading || ""}
          onChange={(e) => onUpdate({ heading: e.target.value })}
          placeholder="Add a title"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="content-text" className="text-[13px] font-semibold text-foreground">
          Body
        </Label>
        <Textarea
          id="content-text"
          rows={4}
          value={content.text}
          onChange={(e) => onUpdate({ text: e.target.value })}
          placeholder="Body text for this step"
          className="resize-none"
        />
      </div>
    </div>
  );
}

function DialogueComposer({
  content,
  onUpdate,
}: {
  content: ScenarioContent;
  onUpdate: (patch: Partial<ScenarioContent>) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="dialogue-heading" className="text-[13px] font-semibold text-foreground">
          Heading
        </Label>
        <Input
          id="dialogue-heading"
          value={content.heading || ""}
          onChange={(e) => onUpdate({ heading: e.target.value })}
          placeholder="Add a heading"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="dialogue-text" className="text-[13px] font-semibold text-foreground">
          Dialogue
        </Label>
        <Textarea
          id="dialogue-text"
          rows={5}
          value={content.text}
          onChange={(e) => onUpdate({ text: e.target.value })}
          placeholder="Prompt a choice for the learner"
          className="resize-none"
        />
      </div>
    </div>
  );
}
