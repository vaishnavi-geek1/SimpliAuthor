import React from "react";
import { Block } from "@/types/course";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import RichTextEditor from "@/components/ui/rich-text-editor";
import { Info, AlertCircle, HelpCircle, CheckCircle, Lightbulb, MessageSquare } from "lucide-react";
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

const ICONS = [
    { label: "Info", value: "info", icon: Info },
    { label: "Alert", value: "alert", icon: AlertCircle },
    { label: "Help", value: "help", icon: HelpCircle },
    { label: "Success", value: "success", icon: CheckCircle },
    { label: "Idea", value: "idea", icon: Lightbulb },
    { label: "Quote", value: "quote", icon: MessageSquare },
];

const CalloutNoteEditor: React.FC<CalloutNoteEditorProps> = ({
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
                    <Label htmlFor="callout-content" className="required text-label block font-bold">
                        Important Note
                    </Label>
                    <div
                        className={cn(
                            "prose max-w-none rounded-md transition-all duration-200 border bg-white",
                            focusedEditorId === "callout-content" && "ring-2 ring-orange-400 ring-offset-2 border-orange-400"
                        )}
                    >
                        <RichTextEditor
                            id="callout-content"
                            value={content.text || ""}
                            onEditorChange={(newValue) => updateContent({ text: newValue })}
                            onFocus={() => onFocus("callout-content")}
                            onBlur={onBlur}
                            height={300}
                            maxHeight={500}
                            placeholder="Enter the note content here..."
                        />
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Icon</Label>
                        <div className="flex flex-wrap gap-2">
                            {ICONS.map((it) => {
                                const IconComp = it.icon;
                                return (
                                    <button
                                        key={it.value}
                                        onClick={() => updateContent({ icon: it.value })}
                                        className={cn(
                                            "p-2 rounded-lg border transition-all hover:bg-white",
                                            content.icon === it.value ? "bg-white border-orange-400 shadow-sm ring-1 ring-orange-400" : "bg-gray-100 border-transparent text-gray-500"
                                        )}
                                        title={it.label}
                                    >
                                        <IconComp className="h-5 w-5" />
                                    </button>
                                );
                            })}
                        </div>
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

export default CalloutNoteEditor;
