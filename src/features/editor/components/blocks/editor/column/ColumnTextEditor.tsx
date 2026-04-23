import React from "react";
import { Block } from "@/types/course";
import { Label } from "@/components/ui/label";
import { Editor as TinyMCEEditor } from "@tinymce/tinymce-react";
import { useBlockAi } from "@/features/editor/api/useBlockAi";
import { AiTextTools } from "../common/AiTextTools";
import { cn } from "@/lib/utils";
import { generateAiText } from "@/features/ai/api/ai-text.api";
import { useToast } from "@/hooks/use-toast";

interface ColumnTextEditorProps {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  focusedEditorId: string | null;
  onFocus: (id: string) => void;
  onBlur: () => void;
}

const ColumnTextEditor: React.FC<ColumnTextEditorProps> = ({
  block,
  onBlockUpdate,
  focusedEditorId,
  onFocus,
  onBlur,
}) => {
  const { toast } = useToast();
  const numColumns = block.type === "two-column-text" ? 2 : 3;
  const { state, actions, refs } = useBlockAi({ block, onBlockUpdate });

  // Custom multi-column generation handler
  const handleCustomGenerate = async () => {
    const col1Text = block.content.column1 || "";
    const col2Text = block.content.column2 || "";
    const col3Text = numColumns === 3 ? block.content.column3 || "" : "";
    const existingContent = `Column 1: ${col1Text}\nColumn 2: ${col2Text}${numColumns === 3 ? `\nColumn 3: ${col3Text}` : ""}`;

    const isTextEmpty = !col1Text?.trim() && !col2Text?.trim() && (numColumns !== 3 || !col3Text?.trim());
    const isPromptEmpty = !state.aiPrompt.trim();

    if (isTextEmpty && isPromptEmpty) {
      toast({ 
        variant: "destructive", 
        title: "Input required", 
        description: "Enter text in columns or a prompt to use AI." 
      });
      return;
    }

    actions.setIsLoading(true);
    actions.setAiPreviewText(null);
    
    const effectiveMode = isTextEmpty ? "generateTextAI" : (isPromptEmpty ? "enhanceText" : state.aiUsageMode);
    const basePrompt = state.aiPrompt.trim() || existingContent;
    
    // Construct specialized prompt for multi-column output
    const prompt = effectiveMode === "generateTextAI"
      ? `Generate content for ${numColumns} columns based on: ${basePrompt}.`
      : `Enhance the following ${numColumns}-column content: ${existingContent}. ${state.aiPrompt ? `Follow these extra instructions: ${state.aiPrompt}` : ""}`;

    const instructions = `Respond ONLY with these markers and no extra text:\n[[[COLUMN1]]]\n[text for column 1]\n[[[COLUMN2]]]\n[text for column 2]${numColumns === 3 ? "\n[[[COLUMN3]]]\n[text for column 3]" : ""}`;

    try {
      const result = await generateAiText({
        prompt: prompt,
        aiTextMode: effectiveMode,
        instructions: instructions,
        tone: state.tone || undefined,
        audience: state.audience || undefined,
        wordCount: state.wordCount,
        context: existingContent
      });

      actions.setAiPreviewText(result.text || "");
      toast({
        title: "AI Preview Ready",
        description: `Content for ${numColumns} columns has been ${effectiveMode === "generateTextAI" ? "generated" : "improved"}. Review and accept.`,
      });
    } catch (error) {
      console.error("Column AI generation failed:", error);
      toast({
        variant: "destructive",
        title: "AI Error",
        description: "Failed to generate multi-column content.",
      });
    } finally {
      actions.setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {[1, 2, 3].slice(0, numColumns).map((i) => (
        <div key={i}>
          <Label htmlFor={`col${i}-text`} className="text-label required">
            Column {i} Text
          </Label>
          <div className={cn("rounded-md border", focusedEditorId === `col${i}-text` && "ring-2 ring-primary ring-offset-2 border-primary")}>
            <TinyMCEEditor
              id={`col${i}-text`}
              tinymceScriptSrc="/tinymce/tinymce.min.js"
              value={String((block.content as any)[`column${i}`] || "")}
              onEditorChange={(newValue) =>
                onBlockUpdate({
                  ...block,
                  content: { ...block.content, [`column${i}`]: newValue },
                })
              }
              onFocus={() => onFocus(`col${i}-text`)}
              onBlur={onBlur}
              init={{
                license_key: "gpl",
                height: 200,
                menubar: false,
                statusbar: false,
                branding: false,
                plugins: ["autolink", "lists"],
                toolbar: "fontfamily fontsize | bold italic underline | forecolor backcolor | bullist numlist",
                font_family_formats: "Arial=arial,helvetica,sans-serif; Arial Black=arial black,avant garde; Book Antiqua=book antiqua,palatino; Comic Sans MS=comic sans ms,sans-serif; Courier New=courier new,courier; Georgia=georgia,palatino; Helvetica=helvetica; Impact=impact,chicago; Oswald=oswald; Tahoma=tahoma,arial,helvetica,sans-serif; Terminal=terminal,monaco; Times New Roman=times new roman,times; Trebuchet MS=trebuchet ms,geneva; Verdana=verdana,geneva",
                placeholder: `Enter column ${i} content...`,
                content_style: 'body { font-family: Inter, system-ui; font-size: 14px; }',
              }}
            />
          </div>
        </div>
      ))}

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
        onAction={handleCustomGenerate}
        aiPreviewText={state.aiPreviewText}
        onDiscardPreview={() => actions.setAiPreviewText(null)}
        onAcceptPreview={actions.handleAcceptAiPreview}
        aiStatusMessage={state.aiStatusMessage}
        aiPreviewRef={refs.aiPreviewRef}
        actionLabel={`Generate ${numColumns} columns with AI`}
      />
    </div>
  );
};

export default ColumnTextEditor;
