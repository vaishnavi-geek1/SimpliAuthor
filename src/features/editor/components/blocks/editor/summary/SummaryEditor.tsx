import React from "react";
import { Block } from "@/types/course";
import { Label } from "@/components/ui/label";
import { Editor as TinyMCEEditor } from "@tinymce/tinymce-react";
import { useBlockAi } from "@/features/editor/api/useBlockAi";
import { AiTextTools } from "../common/AiTextTools";
import { cn } from "@/lib/utils";

interface SummaryEditorProps {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  focusedEditorId: string | null;
  onFocus: (id: string) => void;
  onBlur: () => void;
}

const SummaryEditor: React.FC<SummaryEditorProps> = ({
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
        <div className="flex items-center mb-2">
          <Label htmlFor="summary-content" className="text-label required font-semibold">
            Summary
          </Label>
          <span className="text-xs text-muted-foreground ml-2">(Max 500 characters)</span>
        </div>
        <div className={cn("rounded-md border", focusedEditorId === "summary-content" && "ring-2 ring-primary ring-offset-2 border-primary")}>
          <TinyMCEEditor
            id="summary-content"
            tinymceScriptSrc="/tinymce/tinymce.min.js"
            value={String(block.content.summary || "")}
            onEditorChange={(newValue) =>
              onBlockUpdate({
                ...block,
                content: { summary: newValue },
              })
            }
            onFocus={() => onFocus("summary-content")}
            onBlur={onBlur}
            init={{
              license_key: "gpl",
              height: 250,
              menubar: false,
              statusbar: false,
              branding: false,
              plugins: ["autolink", "lists"],
              toolbar: "bold italic underline | forecolor backcolor | bullist numlist",
              placeholder: "Enter lesson summary here...",
              content_style: 'body { font-family: Inter, system-ui; font-size: 14px; font-style: italic; }',
            }}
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
        actionLabel="Generate Summary with AI"
      />
    </div>
  );
};

export default SummaryEditor;
