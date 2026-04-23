import React from "react";
import { Block } from "@/types/course";
import { Label } from "@/components/ui/label";
import { Editor as TinyMCEEditor } from "@tinymce/tinymce-react";
import { useBlockAi } from "@/features/editor/api/useBlockAi";
import { AiTextTools } from "../common/AiTextTools";
import { cn } from "@/lib/utils";

interface HeadingEditorProps {
  block: Block;
  onBlockUpdate: (updatedBlock: Block) => void;
  focusedEditorId: string | null;
  onFocus: (id: string) => void;
  onBlur: () => void;
}

const HeadingEditor: React.FC<HeadingEditorProps> = ({
  block,
  onBlockUpdate,
  focusedEditorId,
  onFocus,
  onBlur,
}) => {
  const { state, actions, refs } = useBlockAi({ block, onBlockUpdate });

  const type = block.type?.toLowerCase();
  const isSubheading = type === "subheading" || type === "subheading-with-paragraph" || type === "paragraph-with-subheading";
  const hasText = type === "heading-text" || type === "subheading-with-paragraph" || type === "paragraph-with-subheading";
  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="heading-content" className="required text-label">
          {isSubheading ? "Subheading" : "Heading"}
        </Label>
        <div className={cn("rounded-md border", focusedEditorId === "heading-content" && "ring-2 ring-primary ring-offset-2 border-primary")}>
          <TinyMCEEditor
            id="heading-content"
            tinymceScriptSrc="/tinymce/tinymce.min.js"
            value={String(block.content.heading || "")}
            onEditorChange={(newValue) =>
              onBlockUpdate({
                ...block,
                content: { ...block.content, heading: newValue },
              })
            }
            onFocus={() => onFocus("heading-content")}
            onBlur={onBlur}
            init={{
              license_key: "gpl",
              height: 150,
              max_height: 150,
              menubar: false,
              statusbar: false,
              branding: false,
              plugins: ["autolink", "lists"],
              toolbar: "blocks fontfamily | italic underline | forecolor backcolor | bullist numlist",
              font_family_formats: "Arial=arial,helvetica,sans-serif; Arial Black=arial black,avant garde; Book Antiqua=book antiqua,palatino; Comic Sans MS=comic sans ms,sans-serif; Courier New=courier new,courier; Georgia=georgia,palatino; Helvetica=helvetica; Impact=impact,chicago; Oswald=oswald; Tahoma=tahoma,arial,helvetica,sans-serif; Terminal=terminal,monaco; Times New Roman=times new roman,times; Trebuchet MS=trebuchet ms,geneva; Verdana=verdana,geneva",
              block_formats: isSubheading
                ? 'Heading 2=h2;Heading 3=h3;Heading 4=h4;Heading 5=h5;Heading 6=h6'
                : 'Heading 1=h1;Heading 2=h2;Heading 3=h3;Heading 4=h4;Heading 5=h5;Heading 6=h6',
              forced_root_block: isSubheading ? 'h2' : 'h1',
              placeholder: `Enter ${isSubheading ? "subheading" : "heading"} here...`,
              content_style: `
                body { font-family: Inter, system-ui; font-size: 14px; }
                h1 { font-size: 2rem; font-weight: 800; margin: 0.5em 0; }
                h2 { font-size: 1.5rem; font-weight: 700; margin: 0.5em 0; }
                h3 { font-size: 1.25rem; font-weight: 700; margin: 0.5em 0; }
              `,
              setup: (editor) => {
                editor.on("init", () => editor.execCommand("Bold", false, null));
                editor.on("BeforeSetContent", (e) => {
                  if (e.content && !e.content.includes("<strong>") && !e.content.includes("<b>")) {
                    e.content = `<strong>${e.content}</strong>`;
                  }
                });
              },
            }}
          />
        </div>
      </div>

      {hasText && (
        <div className="pt-2">
          <Label htmlFor="heading-text-content" className="required text-label">
            Text Content
          </Label>
          <div className={cn("rounded-md border", focusedEditorId === "heading-text-content" && "ring-2 ring-primary ring-offset-2 border-primary")}>
            <TinyMCEEditor
              id="heading-text-content"
              tinymceScriptSrc="/tinymce/tinymce.min.js"
              value={String(block.content.text || "")}
              onEditorChange={(newValue) =>
                onBlockUpdate({
                  ...block,
                  content: { ...block.content, text: newValue },
                })
              }
              onFocus={() => onFocus("heading-text-content")}
              onBlur={onBlur}
              init={{
                license_key: "gpl",
                height: 250,
                max_height: 300,
                menubar: false,
                statusbar: false,
                branding: false,
                plugins: ["autolink", "lists"],
                toolbar: "fontfamily fontsize | bold italic underline | forecolor backcolor | bullist numlist",
                font_family_formats: "Arial=arial,helvetica,sans-serif; Arial Black=arial black,avant garde; Book Antiqua=book antiqua,palatino; Comic Sans MS=comic sans ms,sans-serif; Courier New=courier new,courier; Georgia=georgia,palatino; Helvetica=helvetica; Impact=impact,chicago; Oswald=oswald; Tahoma=tahoma,arial,helvetica,sans-serif; Terminal=terminal,monaco; Times New Roman=times new roman,times; Trebuchet MS=trebuchet ms,geneva; Verdana=verdana,geneva",
                placeholder: "Enter additional text here...",
                content_style: 'body { font-family: Inter, system-ui; font-size: 14px; }',
              }}
            />
          </div>
        </div>
      )}

      {hasText && (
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
      )}
    </div>
  );
};

export default HeadingEditor;
