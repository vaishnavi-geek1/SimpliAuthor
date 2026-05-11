import React from "react";
import { Block } from "@/types/course";
import { Label } from "@/components/ui/label";
import RichTextEditor from "@/components/ui/rich-text-editor";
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
  const type = block.type?.toUpperCase();
  const isSubheading =
    type === "SUBHEADING_ONLY" ||
    type === "TEXT_WITH_SUBHEADING" ||
    type === "SUBHEADING_ONLY" ||
    type === "SUBHEADING_WITH_PARAGRAPH" ||
    type === "PARAGRAPH_WITH_SUBHEADING" ||
    block.type === "subheading" ||
    block.type === "subheading-with-paragraph" ||
    block.type === "paragraph-with-subheading";

  const hasText =
    type === "HEADING_TEXT" ||
    type === "TEXT_WITH_SUBHEADING" ||
    type === "SUBHEADING_WITH_PARAGRAPH" ||
    type === "PARAGRAPH_WITH_SUBHEADING" ||
    block.type === "heading-text" ||
    block.type === "subheading-with-paragraph" ||
    block.type === "paragraph-with-subheading";

  const { state, actions, refs } = useBlockAi({ block, onBlockUpdate });

  React.useEffect(() => {
    let heading = String(block.content.heading || "");
    let changed = false;

    if (isSubheading && heading.includes("<h1")) {
      heading = heading.replace(/<h1/g, "<h2").replace(/<\/h1>/g, "</h2>");
      changed = true;
    } else if (!isSubheading && heading.includes("<h2")) {
      heading = heading.replace(/<h2/g, "<h1").replace(/<\/h2>/g, "</h1>");
      changed = true;
    }

    if (changed) {
      onBlockUpdate({
        ...block,
        content: { ...block.content, heading },
      });
    }
  }, [isSubheading, block.id]); // only trigger on type change or block change
  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="heading-content" className={cn("text-label", !isSubheading && "required")}>
          {isSubheading ? "Subheading" : "Heading"}
        </Label>
        <div className={cn("rounded-md border", focusedEditorId === "heading-content" && "ring-2 ring-primary ring-offset-2 border-primary")}>
          <RichTextEditor
            key={isSubheading ? "subheading" : "heading"}
            id="heading-content"
            value={String(block.content.heading || "")}
            onEditorChange={(newValue) =>
              onBlockUpdate({
                ...block,
                content: { ...block.content, heading: newValue },
              })
            }
            onFocus={() => onFocus("heading-content")}
            onBlur={onBlur}
            height={150}
            plugins={["autolink", "lists"]}
            toolbar="blocks fontfamily | italic underline | forecolor backcolor | bullist numlist"
            placeholder={`Enter ${isSubheading ? "subheading" : "heading"} here...`}
            init={{
              block_formats: isSubheading
                ? 'Subheading 1=h2;Subheading 2=h3;Subheading 3=h4'
                : 'Heading 1=h1;Heading 2=h2;Heading 3=h3;Heading 4=h4;Heading 5=h5;Heading 6=h6',
              forced_root_block: isSubheading ? 'h2' : 'h1',
              content_style: `
                body { font-family: Inter, system-ui; font-size: 14px; }
                h1 { font-size: 2rem; font-weight: 800; margin: 0.5em 0; }
                h2 { font-size: 1.5rem; font-weight: 700; margin: 0.5em 0; }
                h3 { font-size: 1.25rem; font-weight: 700; margin: 0.5em 0; }
              `,
              setup: (editor: any) => {
                editor.on("init", () => editor.execCommand("Bold", false, null));
                editor.on("BeforeSetContent", (e: any) => {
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
            <RichTextEditor
              id="heading-text-content"
              value={String(block.content.text || "")}
              onEditorChange={(newValue) =>
                onBlockUpdate({
                  ...block,
                  content: { ...block.content, text: newValue },
                })
              }
              onFocus={() => onFocus("heading-text-content")}
              onBlur={onBlur}
              height={250}
              maxHeight={300}
              plugins={["autolink", "lists"]}
              placeholder="Enter additional text here"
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
