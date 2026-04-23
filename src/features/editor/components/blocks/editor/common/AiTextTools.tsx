import React from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Sparkles, Wand2, Loader2, X, CheckCircle2 } from "lucide-react";
import { Editor as TinyMCEEditor } from "@tinymce/tinymce-react";
import { cn } from "@/lib/utils";

interface AiTextToolsProps {
  isLoading: boolean;
  aiUsageMode: "enhanceText" | "generateTextAI";
  onUsageModeChange: (v: "enhanceText" | "generateTextAI") => void;
  prompt: string;
  onPromptChange: (v: string) => void;
  tone: string;
  onToneChange: (v: string) => void;
  audience: string;
  onAudienceChange: (v: string) => void;
  instructions: string;
  onInstructionsChange: (v: string) => void;
  onAction: () => void;
  aiPreviewText: string | null;
  onDiscardPreview: () => void;
  onAcceptPreview: () => void;
  aiStatusMessage?: string;
  aiPreviewRef?: React.RefObject<HTMLHeadingElement>;
  actionLabel?: string;
}

export const AiTextTools: React.FC<AiTextToolsProps> = ({
  isLoading,
  aiUsageMode,
  onUsageModeChange,
  prompt,
  onPromptChange,
  tone,
  onToneChange,
  audience,
  onAudienceChange,
  instructions,
  onInstructionsChange,
  onAction,
  aiPreviewText,
  onDiscardPreview,
  onAcceptPreview,
  aiStatusMessage,
  aiPreviewRef,
  actionLabel,
}) => {
  return (
    <div className="space-y-4 rounded-md border bg-muted/50 p-4 mt-4">
      <div className="sr-only" aria-live="polite">
        {aiStatusMessage}
      </div>
      <h4 className="text-sm font-semibold flex items-center gap-2">
        <Wand2 className="h-4 w-4" aria-hidden="true" />
        AI Text Tools
      </h4>
      <RadioGroup
        value={aiUsageMode}
        onValueChange={onUsageModeChange}
      >
        <div className="flex items-center space-x-2">
          <RadioGroupItem aria-label="Enhance existing text" value="enhanceText" id="enhance-mode" />
          <Label htmlFor="enhance-mode">Enhance existing text</Label>
        </div>
        <div className="flex items-center space-x-2">
          <RadioGroupItem aria-label="Generate new text using AI" value="generateTextAI" id="generate-mode" />
          <Label htmlFor="generate-mode">
            Generate new text using AI
          </Label>
        </div>
      </RadioGroup>

      {aiUsageMode === "generateTextAI" && (
        <div className="space-y-2">
          <Label htmlFor="ai-prompt">AI Prompt</Label>
          <Textarea
            id="ai-prompt"
            placeholder='e.g. "Explain the theory of relativity in simple terms"'
            value={prompt}
            onChange={(e) => onPromptChange(e.target.value)}
            rows={2}
          />
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="tone-select">Tone</Label>
          <Select value={tone} onValueChange={onToneChange}>
            <SelectTrigger id="tone-select">
              <SelectValue placeholder="Professional" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Professional">Professional</SelectItem>
              <SelectItem value="Casual">Casual</SelectItem>
              <SelectItem value="Straightforward">Straightforward</SelectItem>
              <SelectItem value="Friendly">Friendly</SelectItem>
              <SelectItem value="Formal">Formal</SelectItem>
              <SelectItem value="Conversational">Conversational</SelectItem>
              <SelectItem value="Authoritative">Authoritative</SelectItem>
              <SelectItem value="Empathetic">Empathetic</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="audience-select">Target Audience</Label>
          <Select value={audience} onValueChange={onAudienceChange}>
            <SelectTrigger id="audience-select">
              <SelectValue placeholder="General Audience" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="General Audience">General Audience</SelectItem>
              <SelectItem value="Beginners">Beginners</SelectItem>
              <SelectItem value="Senior Marketing Manager">Senior Marketing Manager</SelectItem>
              <SelectItem value="Technical Audience">Technical Audience</SelectItem>
              <SelectItem value="C-Level Executive">C-Level Executive</SelectItem>
              <SelectItem value="Students">Students</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="ai-instructions">
          Additional Instructions (optional)
        </Label>
        <Textarea
          id="ai-instructions"
          placeholder='e.g. "Use bullet points and keep it concise"'
          value={instructions}
          onChange={(e) => onInstructionsChange(e.target.value)}
          rows={2}
        />
      </div>
      <Button
        variant={"secondary"}
        onClick={onAction}
        disabled={isLoading || (aiUsageMode === "generateTextAI" && !prompt.trim())}
        className="w-full"
      >
        {isLoading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Sparkles className="mr-2 h-4 w-4" />
        )}
        {isLoading
          ? "Processing..."
          : actionLabel || (aiUsageMode === "generateTextAI" ? "Generate with AI" : "Enhance with AI")}
      </Button>

      {aiPreviewText !== null && (
        <div className="space-y-4 pt-4">
          <Separator />
          <h4
            ref={aiPreviewRef}
            tabIndex={-1}
            className="text-sm font-semibold outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-sm"
          >
            AI Preview
          </h4>
          <div className="rounded-md border bg-background overflow-hidden px-2 py-2">
             <div 
               className="prose prose-sm max-w-none max-h-[300px] overflow-y-auto"
               dangerouslySetInnerHTML={{ __html: aiPreviewText }}
             />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onDiscardPreview}
            >
              Discard
            </Button>
            <Button
              variant={"secondary"}
              size="sm"
              onClick={onAcceptPreview}
            >
              Accept & Apply
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
