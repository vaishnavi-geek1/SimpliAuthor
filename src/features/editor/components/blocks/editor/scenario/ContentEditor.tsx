"use client";

import { useState } from "react";
import { FileText, MessageCircle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import NavigationActionSelect, {
  NewContentDraft,
} from "./NavigationActionSelect";
import ResponseCard from "./ResponseCard";
import {
  ScenarioCharacterAsset,
  getCharacterImageForExpression,
} from "./scenario-assets";

const MAX_RESPONSES = 4;

type ContentEditorProps = {
  scene: ScenarioScene;
  content: ScenarioContent;
  scenes: ScenarioScene[];
  onUpdateContent: (patch: Partial<ScenarioContent>) => void;
  onResponseUpdate: (responseId: string, patch: Partial<ScenarioResponse>) => void;
  /**
   * Picker on the step's "Character" tab / Text section.
   * Atomically applies the chosen character to the scene AND tags the
   * current step's `expression` with that pose (see `ScenarioEditor`).
   */
  onSelectCharacter: (character: ScenarioCharacterAsset) => void;
  /**
   * Picker on each response card.
   * Same atomic semantics, scoped to the given response.
   */
  onSelectCharacterForResponse?: (
    responseId: string,
    character: ScenarioCharacterAsset,
  ) => void;
  /** Inline "New content" creator used by `NavigationActionSelect`. */
  onCreateContent?: (draft: NewContentDraft) => string | null;
};

type DialogueTab = "content" | "character" | "branching";

export default function ContentEditor({
  scene,
  content,
  scenes,
  onUpdateContent,
  onResponseUpdate,
  onSelectCharacter,
  onSelectCharacterForResponse,
  onCreateContent,
}: ContentEditorProps) {
  const isDialogue = content.type === "dialogue";
  const responses = content.responses || [];
  const hasScenePickedCharacter = Boolean(scene.character?.url);
  /**
   * Per-step avatar — resolved from the scene's character identity
   * (gender baseline) PLUS the step's own `expression`. This ensures the
   * avatar pill reflects the step's saved pose, even after the scene-level
   * `character.url` is changed by another step or response.
   *
   * Stays `undefined` until the author actually picks a character so the
   * pill shows the neutral "Choose character" portrait instead of falling
   * back to a hard-coded pose (e.g. `male_thinking.png`).
   */
  const characterAvatarUrl = hasScenePickedCharacter
    ? getCharacterImageForExpression(
        scene.character?.url,
        content.expression,
        scene.persona,
      )
    : undefined;
  const responsesAtLimit = responses.length >= MAX_RESPONSES;

  const [tab, setTab] = useState<DialogueTab>("content");

  const handleTypeChange = (next: ScenarioContentType) => {
    if (next === content.type) return;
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

  const addResponse = () => {
    if (responsesAtLimit) return;
    onUpdateContent({
      responses: [...responses, defaultResponse(responses.length + 1)],
    });
  };

  const deleteResponse = (responseId: string) =>
    onUpdateContent({
      responses: responses
        .filter((r) => r.id !== responseId)
        .map((r, i) => ({ ...r, orderIndex: i + 1 })),
    });

  // Build a scene shape whose character URL reflects the *current step's*
  // resolved pose so the canvas preview stays in sync with the pill below it
  // (without mutating the underlying scene).
  //
  // `showCharacter` is intersected with the per-step toggle so disabling
  // "Show character" on the current step hides the avatar in both the
  // canvas above AND the lesson preview — matching learner expectations.
  //
  // When the author has not picked a character yet, we leave the URL empty
  // so the canvas renders its built-in "default character" placeholder badge
  // instead of a hard-coded full-body fallback.
  const sceneForPreview: ScenarioScene = {
    ...scene,
    showCharacter: Boolean(scene.showCharacter && content.showCharacter !== false),
    character: {
      ...(scene.character || { fileId: null, url: "", altText: "" }),
      url: characterAvatarUrl ?? "",
    },
  };

  return (
    <div>
      <div className="space-y-3 px-3 pt-3">
        <ScenePreview scene={sceneForPreview} characterPosition="left" />
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12.5px] font-semibold tabular-nums text-foreground">
            {scene.orderIndex}.{content.orderIndex}
          </span>
          <Select
            value={content.type}
            onValueChange={(v) => handleTypeChange(v as ScenarioContentType)}
          >
            <SelectTrigger className="h-9 min-w-[148px] max-w-[55%] shrink-0 px-3 text-[13px]">
              {/*
                Use a div (not span) as the first child: SelectTrigger applies [&>span]:line-clamp-1
                to direct spans, which breaks flex row and stacks icon + label vertically.
              */}
              <div className="flex min-w-0 flex-1 flex-nowrap items-center gap-2 overflow-hidden">
                {content.type === "text" ? (
                  <FileText className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                ) : (
                  <MessageCircle className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                )}
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="dialogue">Dialogue</SelectItem>
              <SelectItem value="text">Text</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isDialogue ? (
        <DialogueEditor
          tab={tab}
          onTabChange={setTab}
          content={content}
          scene={scene}
          scenes={scenes}
          responses={responses}
          responsesAtLimit={responsesAtLimit}
          characterAvatarUrl={characterAvatarUrl}
          onUpdateContent={onUpdateContent}
          onResponseUpdate={onResponseUpdate}
          onAddResponse={addResponse}
          onDeleteResponse={deleteResponse}
          onSelectCharacter={onSelectCharacter}
          onSelectCharacterForResponse={onSelectCharacterForResponse}
          onCreateContent={onCreateContent}
        />
      ) : (
        <TextEditor
          content={content}
          scene={scene}
          scenes={scenes}
          characterAvatarUrl={characterAvatarUrl}
          characterAltText={scene.character?.altText}
          onUpdateContent={onUpdateContent}
          onSelectCharacter={onSelectCharacter}
          onCreateContent={onCreateContent}
        />
      )}
    </div>
  );
}

/* ============================ Dialogue ============================ */

type DialogueEditorProps = {
  tab: DialogueTab;
  onTabChange: (next: DialogueTab) => void;
  content: ScenarioContent;
  scene: ScenarioScene;
  scenes: ScenarioScene[];
  responses: ScenarioResponse[];
  responsesAtLimit: boolean;
  characterAvatarUrl?: string;
  onUpdateContent: (patch: Partial<ScenarioContent>) => void;
  onResponseUpdate: (responseId: string, patch: Partial<ScenarioResponse>) => void;
  onAddResponse: () => void;
  onDeleteResponse: (responseId: string) => void;
  onSelectCharacter: (character: ScenarioCharacterAsset) => void;
  onSelectCharacterForResponse?: (
    responseId: string,
    character: ScenarioCharacterAsset,
  ) => void;
  onCreateContent?: (draft: NewContentDraft) => string | null;
};

function DialogueEditor({
  tab,
  onTabChange,
  content,
  scene,
  scenes,
  responses,
  responsesAtLimit,
  characterAvatarUrl,
  onUpdateContent,
  onResponseUpdate,
  onAddResponse,
  onDeleteResponse,
  onSelectCharacter,
  onSelectCharacterForResponse,
  onCreateContent,
}: DialogueEditorProps) {
  return (
    <Tabs value={tab} onValueChange={(v) => onTabChange(v as DialogueTab)} className="mt-3">
      <div className="sticky top-0 z-10 border-b border-border bg-background px-3 pb-2">
        <TabsList className="h-9 w-full justify-start gap-0.5 rounded-md border border-border bg-muted/50 p-0.5">
          <CompactTab value="content">Content</CompactTab>
          <CompactTab value="character">Character</CompactTab>
          <CompactTab value="branching">
            Responses ({responses.length}/{MAX_RESPONSES})
          </CompactTab>
        </TabsList>
      </div>

      <TabsContent value="content" className="mt-0 space-y-5 px-3 pb-6 pt-4">
        <DialogueComposer content={content} onUpdate={onUpdateContent} />
        <div className="border-t border-border pt-4">
          <AccessibilitySection
            value={content.description || ""}
            onChange={(description) => onUpdateContent({ description })}
            label="Scene description (accessibility)"
          />
        </div>
      </TabsContent>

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
          onSelectCharacter={onSelectCharacter}
          disabled={!content.showCharacter}
        />
      </TabsContent>

      <TabsContent value="branching" className="mt-0 px-3 pb-6 pt-4">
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
              onClick={onAddResponse}
              disabled={responsesAtLimit}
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
                currentSceneId={scene.id}
                characterAvatarUrl={
                  scene.character?.url
                    ? getCharacterImageForExpression(
                        scene.character?.url,
                        response.expression,
                        scene.persona,
                      )
                    : undefined
                }
                characterAltText={scene.character?.altText}
                canDelete={responses.length > 1}
                onDelete={() => onDeleteResponse(response.id)}
                onChange={(patch) => onResponseUpdate(response.id, patch)}
                onSelectCharacter={
                  onSelectCharacterForResponse
                    ? (character) => onSelectCharacterForResponse(response.id, character)
                    : onSelectCharacter
                }
                onCreateContent={onCreateContent}
              />
            ))}

            {!responsesAtLimit && (
              <button
                type="button"
                onClick={onAddResponse}
                className="flex w-full items-center gap-2.5 rounded-lg border border-dashed border-border bg-transparent px-4 py-2.5 text-left text-[13px] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
              >
                <span className="text-[13px] font-semibold tabular-nums">
                  {String(responses.length + 1).padStart(2, "0")}
                </span>
                <span>Add a response</span>
              </button>
            )}

            {responsesAtLimit && (
              <p className="text-[12px] text-muted-foreground">
                Maximum {MAX_RESPONSES} responses reached.
              </p>
            )}
          </div>
        </section>
      </TabsContent>
    </Tabs>
  );
}

/* ============================== Text =============================== */

type TextEditorProps = {
  content: ScenarioContent;
  scene: ScenarioScene;
  scenes: ScenarioScene[];
  characterAvatarUrl?: string;
  characterAltText?: string;
  onUpdateContent: (patch: Partial<ScenarioContent>) => void;
  onSelectCharacter: (character: ScenarioCharacterAsset) => void;
  onCreateContent?: (draft: NewContentDraft) => string | null;
};

function TextEditor({
  content,
  scene,
  scenes,
  characterAvatarUrl,
  characterAltText,
  onUpdateContent,
  onSelectCharacter,
  onCreateContent,
}: TextEditorProps) {
  return (
    <div className="space-y-5 px-3 pb-8 pt-4">
      <div className="space-y-1.5">
        <Label htmlFor="text-heading" className="text-[13px] font-semibold text-foreground">
          Heading
        </Label>
        <Input
          id="text-heading"
          value={content.heading || ""}
          onChange={(e) => onUpdateContent({ heading: e.target.value })}
          placeholder="Add a heading"
        />
      </div>

      <div className="space-y-1.5">
        <Label
          htmlFor="text-body"
          className="required text-[13px] font-semibold text-foreground"
        >
          Body text
        </Label>
        <Textarea
          id="text-body"
          rows={5}
          value={content.text || ""}
          onChange={(e) => onUpdateContent({ text: e.target.value })}
          placeholder="Add body text"
          className="resize-none"
          aria-required="true"
        />
      </div>

      <section className="space-y-3 border-t border-border pt-4">
        <ScenarioToggle
          label="Show character"
          checked={content.showCharacter}
          onCheckedChange={(showCharacter) => onUpdateContent({ showCharacter })}
        />
        <CharacterControls
          layout="row"
          showToggle={false}
          avatarUrl={characterAvatarUrl}
          avatarAltText={characterAltText}
          expression={content.expression}
          onExpressionChange={(expression) => onUpdateContent({ expression })}
          expressionTriggerClassName="min-w-0 flex-1"
          onSelectCharacter={onSelectCharacter}
          disabled={!content.showCharacter}
        />
      </section>

      <section className="border-t border-border pt-4">
        <AccessibilitySection
          value={content.description || ""}
          onChange={(description) => onUpdateContent({ description })}
          label="Scene description (accessibility)"
        />
      </section>

      <section className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
        <span className="text-[13px] font-semibold text-foreground">Go to:</span>
        <NavigationActionSelect
          value={content.nextAction || defaultAction()}
          onChange={(next) => onUpdateContent({ nextAction: next })}
          scenes={scenes}
          variant="text"
          currentSceneId={scene.id}
          onCreateContent={onCreateContent}
        />
      </section>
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
        <Label
          htmlFor="dialogue-text"
          className="required text-[13px] font-semibold text-foreground"
        >
          Dialogue
        </Label>
        <Textarea
          id="dialogue-text"
          rows={5}
          value={content.text}
          onChange={(e) => onUpdate({ text: e.target.value })}
          placeholder="Prompt a choice for the learner"
          className="resize-none"
          aria-required="true"
        />
      </div>
    </div>
  );
}
