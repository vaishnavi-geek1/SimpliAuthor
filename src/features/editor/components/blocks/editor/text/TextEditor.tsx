import React from "react";
import { Block } from "@/types/course";
import { Label } from "@/components/ui/label";
import RichTextEditor from "@/components/ui/rich-text-editor";
import { useBlockAi } from "@/features/editor/api/useBlockAi";
import { AiTextTools } from "../common/AiTextTools";
import { cn } from "@/lib/utils";

interface TextEditorProps {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  focusedEditorId: string | null;
  onFocus: (id: string) => void;
  onBlur: () => void;
}

const TextEditor: React.FC<TextEditorProps> = ({
  block,
  onBlockUpdate,
  focusedEditorId,
  onFocus,
  onBlur,
}) => {
  const { state, actions, refs } = useBlockAi({ block, onBlockUpdate });

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="text-content" className="required text-label">
          Text Content
        </Label>
        <div
          className={cn(
            "prose max-w-none rounded-md transition-all duration-200 border",
            focusedEditorId === "text-content" && "ring-2 ring-primary ring-offset-2 border-primary"
          )}
        >
          <RichTextEditor
            id="text-content"
            value={typeof block.content === "string" ? block.content : ""}
            onEditorChange={(newValue) =>
              onBlockUpdate({ ...block, content: newValue })
            }
            onFocus={() => onFocus("text-content")}
            onBlur={onBlur}
            placeholder="New text block. Edit this content."
          />
        </div>
      </div>

      <AiTextTools
        isLoading={state.isLoading}
        aiUsageMode={state.aiUsageMode}
        onUsageModeChange={actions.setAiUsageMode}
        prompt={state.aiPrompt}
        onPromptChange={actions.setAiPrompt}
        tone={state.tone}
        onToneChange={actions.setTone}
        audience={state.audience}
        onAudienceChange={actions.setAudience}
        instructions={state.instructions}
        onInstructionsChange={actions.setInstructions}
        onAction={() => actions.handleTextEnhancement()}
        aiPreviewText={state.aiPreviewText}
        onDiscardPreview={() => actions.setAiPreviewText(null)}
        onAcceptPreview={actions.handleAcceptAiPreview}
        aiStatusMessage={state.aiStatusMessage}
        aiPreviewRef={refs.aiPreviewRef}
      />
    </div>
  );
};

export default TextEditor;
