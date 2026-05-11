"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { ScenarioNextAction, ScenarioResponse, ScenarioScene } from "./types";
import { defaultAction } from "./scenario-utils";
import CharacterControls from "./CharacterControls";
import NavigationActionSelect, { NewContentDraft } from "./NavigationActionSelect";
import AccessibilitySection from "./AccessibilitySection";
import { ScenarioCharacterAsset } from "./scenario-assets";

type ResponseCardProps = {
  response: ScenarioResponse;
  index: number;
  scenes: ScenarioScene[];
  /** Scene the response belongs to (default target for inline "New content"). */
  currentSceneId?: string;
  characterAvatarUrl?: string;
  characterAltText?: string;
  onChange: (patch: Partial<ScenarioResponse>) => void;
  onDelete?: () => void;
  /** Disabled when this is the only response in the dialogue. */
  canDelete: boolean;
  /**
   * Optional. When provided, the response shows the searchable character
   * picker (changes the scene's character — same model used elsewhere).
   */
  onSelectCharacter?: (character: ScenarioCharacterAsset) => void;
  /** Inline "New content" creator used by `NavigationActionSelect`. */
  onCreateContent?: (draft: NewContentDraft) => string | null;
};

export default function ResponseCard({
  response,
  index,
  scenes,
  currentSceneId,
  characterAvatarUrl,
  characterAltText,
  onChange,
  onDelete,
  canDelete,
  onSelectCharacter,
  onCreateContent,
}: ResponseCardProps) {
  const isTryAgain = response.nextAction.type === "TRY_AGAIN";

  const setMode = (mode: "GO_TO" | "TRY_AGAIN") => {
    if (mode === "TRY_AGAIN") {
      onChange({ nextAction: { type: "TRY_AGAIN", targetSceneId: null, targetContentId: null } });
    } else {
      const fallback = defaultAction();
      onChange({
        nextAction: response.nextAction.type === "TRY_AGAIN" ? fallback : response.nextAction,
      });
    }
  };

  const radioName = `response-action-${response.id}`;
  const goToValue: ScenarioNextAction = isTryAgain ? defaultAction() : response.nextAction;

  const responseInputId = `response-${response.id}-text`;
  const responseFeedbackId = `response-${response.id}-feedback`;

  return (
    <article className="rounded-lg border border-border bg-card">
      <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="shrink-0 text-[13px] font-semibold tabular-nums text-foreground">
            {String(index + 1).padStart(2, "0")}
            <span aria-hidden className="ml-0.5 text-[#8b1313]">*</span>
          </span>
          <Label htmlFor={responseInputId} className="sr-only">
            Response {index + 1} text (required)
          </Label>
          <Input
            id={responseInputId}
            value={response.text}
            onChange={(e) => onChange({ text: e.target.value })}
            placeholder="Add response text"
            className="h-9 flex-1"
            aria-required="true"
          />
        </div>
        {onDelete && (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            disabled={!canDelete}
            onClick={onDelete}
            aria-label={`Delete response ${index + 1}`}
            className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </header>

      <div className="space-y-4 px-4 py-4">
        <CharacterControls
          layout="row"
          showToggle={false}
          avatarUrl={characterAvatarUrl}
          avatarAltText={characterAltText}
          expression={response.expression}
          onExpressionChange={(expression) => onChange({ expression })}
          onSelectCharacter={onSelectCharacter}
        />

        <div className="space-y-1.5">
          <Label htmlFor={responseFeedbackId} className="text-[13px] font-semibold text-foreground">
            Feedback
          </Label>
          <Textarea
            id={responseFeedbackId}
            rows={2}
            value={response.feedback}
            onChange={(e) => onChange({ feedback: e.target.value })}
            placeholder="Optional feedback for this choice"
            className="resize-none"
          />
        </div>

        <AccessibilitySection
          value={response.description}
          onChange={(description) => onChange({ description })}
        />

        <RadioGroup
          name={radioName}
          value={isTryAgain ? "TRY_AGAIN" : "GO_TO"}
          onValueChange={(v) => setMode(v as "GO_TO" | "TRY_AGAIN")}
          className="flex flex-wrap items-center gap-x-6 gap-y-2"
        >
          <div className="flex items-center gap-2">
            <RadioGroupItem id={`${radioName}-goto`} value="GO_TO" />
            <Label htmlFor={`${radioName}-goto`} className="text-[13px] font-semibold">
              Next
            </Label>
            <NavigationActionSelect
              value={goToValue}
              onChange={(next) => onChange({ nextAction: next })}
              scenes={scenes}
              excludeTryAgain
              currentSceneId={currentSceneId}
              onCreateContent={onCreateContent}
            />
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem id={`${radioName}-tryagain`} value="TRY_AGAIN" />
            <Label htmlFor={`${radioName}-tryagain`} className="text-[13px]">
              Try again
            </Label>
          </div>
        </RadioGroup>
      </div>
    </article>
  );
}
