import React from "react";
import { Block } from "@/types/course";
import { Label } from "@/components/ui/label";
import { Editor as TinyMCEEditor } from "@tinymce/tinymce-react";
import { useBlockAi } from "@/features/editor/api/useBlockAi";
import { AiTextTools } from "../common/AiTextTools";
import { cn } from "@/lib/utils";

interface AnnouncementEditorProps {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  focusedEditorId: string | null;
  onFocus: (id: string) => void;
  onBlur: () => void;
}

const AnnouncementEditor: React.FC<AnnouncementEditorProps> = ({
  block,
  onBlockUpdate,
  focusedEditorId,
  onFocus,
  onBlur,
}) => {
  const { state, actions, refs } = useBlockAi({ block, onBlockUpdate });

  return (
    <div className="space-y-4">
      <div className="mb-6 p-6 border-y-2 border-gray-200 bg-gray-50/30">
        <Label htmlFor="announcement-content" className="required text-label block text-center mb-4">
          Announcement Message
        </Label>
        <div
          className={cn(
            "prose max-w-none rounded-md transition-all duration-200 border bg-white",
            focusedEditorId === "announcement-content" && "ring-2 ring-primary ring-offset-2 border-primary"
          )}
        >
          <TinyMCEEditor
            id="announcement-content"
            tinymceScriptSrc="/tinymce/tinymce.min.js"
            value={String(block.content || "")}
            onEditorChange={(newValue) =>
              onBlockUpdate({ ...block, content: newValue })
            }
            onFocus={() => onFocus("announcement-content")}
            onBlur={onBlur}
            init={{
              license_key: "gpl",
              height: 250,
              max_height: 400,
              menubar: false,
              statusbar: false,
              branding: false,
              plugins: ["autolink", "lists", "link"],
              toolbar: "bold italic underline | forecolor | bullist numlist | link",
              placeholder: "Enter announcement text here... It will be centered in the preview.",
              content_style:
                'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial; font-size:16px; text-align: center; }',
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

export default AnnouncementEditor;
