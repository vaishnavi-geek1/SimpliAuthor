import React from "react";
import { Block } from "@/types/course";
import { Label } from "@/components/ui/label";
import { Editor as TinyMCEEditor } from "@tinymce/tinymce-react";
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
          <TinyMCEEditor
            id="text-content"
            tinymceScriptSrc="/tinymce/tinymce.min.js"
            value={String(block.content || "")}
            onEditorChange={(newValue) =>
              onBlockUpdate({ ...block, content: newValue })
            }
            onFocus={() => onFocus("text-content")}
            onBlur={onBlur}
            init={{
              license_key: "gpl",
              height: 300,
              max_height: 300,
              menubar: false,
              statusbar: false,
              branding: false,
              plugins: ["autolink", "lists", "link"],
              toolbar: "fontfamily fontsize | bold italic underline | forecolor backcolor | bullist numlist | link",
              font_family_formats: "Arial=arial,helvetica,sans-serif; Arial Black=arial black,avant garde; Book Antiqua=book antiqua,palatino; Comic Sans MS=comic sans ms,sans-serif; Courier New=courier new,courier; Georgia=georgia,palatino; Helvetica=helvetica; Impact=impact,chicago; Oswald=oswald; Tahoma=tahoma,arial,helvetica,sans-serif; Terminal=terminal,monaco; Times New Roman=times new roman,times; Trebuchet MS=trebuchet ms,geneva; Verdana=verdana,geneva",
              placeholder: "New text block. Edit this content.",
              content_style:
                'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px }',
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

export default TextEditor;
