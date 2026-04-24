import React from "react";
import { Block } from "@/types/course";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import RichTextEditor from "@/components/ui/rich-text-editor";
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
  const content = typeof block.content === 'object' && block.content !== null ? block.content : { text: block.content || "" };
  const { state, actions, refs } = useBlockAi({ 
    block, 
    onBlockUpdate: (updated) => {
        // Wrap AI updates back into the text field
        if (typeof updated.content === 'string') {
            onBlockUpdate({
                ...updated,
                content: { ...content, text: updated.content }
            });
        } else {
            onBlockUpdate(updated);
        }
    } 
  });

  const updateContent = (updates: Partial<typeof content>) => {
    onBlockUpdate({
      ...block,
      content: { ...content, ...updates },
    });
  };

  return (
    <div className="space-y-6">
      <div className="p-6 border rounded-xl bg-gray-50/30 space-y-6">
        <div className="space-y-2">
            <Label htmlFor="announcement-content" className="required text-label block font-bold">
                Announcement Message
            </Label>
            <div
            className={cn(
                "prose max-w-none rounded-md transition-all duration-200 border bg-white",
                focusedEditorId === "announcement-content" && "ring-2 ring-primary ring-offset-2 border-primary"
            )}
            >
            <RichTextEditor
                id="announcement-content"
                value={content.text || ""}
                onEditorChange={(newValue) => updateContent({ text: newValue })}
                onFocus={() => onFocus("announcement-content")}
                onBlur={onBlur}
                height={300}
                maxHeight={500}
                placeholder="Enter announcement text here..."
            />
            </div>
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
