import React from "react";
import { Block } from "@/types/course";
import { Label } from "@/components/ui/label";
import { Editor as TinyMCEEditor } from "@tinymce/tinymce-react";
import { Info } from "lucide-react";
import { useBlockAi } from "@/features/editor/api/useBlockAi";
import { AiTextTools } from "../common/AiTextTools";
import { cn } from "@/lib/utils";

interface CalloutNoteEditorProps {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  focusedEditorId: string | null;
  onFocus: (id: string) => void;
  onBlur: () => void;
}

const CalloutNoteEditor: React.FC<CalloutNoteEditorProps> = ({
  block,
  onBlockUpdate,
  focusedEditorId,
  onFocus,
  onBlur,
}) => {
  const { state, actions, refs } = useBlockAi({ block, onBlockUpdate });

  return (
    <div className="space-y-4">
      <div className="flex-1">
        <Label htmlFor="callout-content" className="required text-label block mb-2 font-bold">
          Important Note
        </Label>
        <div
          className={cn(
            "prose max-w-none rounded-md transition-all duration-200 border bg-white",
            focusedEditorId === "callout-content" && "ring-2 ring-orange-400 ring-offset-2 border-orange-400"
          )}
        >
          <TinyMCEEditor
            id="callout-content"
            tinymceScriptSrc="/tinymce/tinymce.min.js"
            value={String(block.content || "")}
            onEditorChange={(newValue) =>
              onBlockUpdate({ ...block, content: newValue })
            }
            onFocus={() => onFocus("callout-content")}
            onBlur={onBlur}
            init={{
              license_key: "gpl",
              height: 200,
              max_height: 400,
              menubar: false,
              statusbar: false,
              branding: false,
              plugins: ["autolink", "lists", "link"],
              toolbar: "bold italic underline | forecolor | bullist numlist | link",
              placeholder: "Enter the note content here...",
              content_style:
                'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial; font-size:14px; }',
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
      />
    </div>
  );
};

export default CalloutNoteEditor;
