import React, { memo } from "react";
import DOMPurify from "dompurify";
import { AlertCircle, HelpCircle, CheckCircle, Lightbulb, MessageSquare, Info } from "lucide-react";
import { Block } from "@/types/course";
import { cn } from "@/lib/utils";
import { spacingBlockClassName } from "@/lib/spacingUtils";
import { getCheckpointButtonText, normalizeCheckpointContent } from "@/lib/checkpointUtils";
import AttachmentPreview from "../media/AttachmentPreview";

interface MiscPreviewProps {
  block: Block;
  stepNumber?: number;
}

export const MiscPreview = memo(({ block, stepNumber }: MiscPreviewProps) => {
  const { type, content } = block;

  switch (type) {
    case "ANNOUNCEMENT_NOTE":
    case "callout-note": {
      const noteContent = (typeof content === 'object' && content !== null) ? content : { text: content };
      const text = typeof (noteContent as any).text === 'string' ? (noteContent as any).text : (typeof noteContent === 'string' ? noteContent : "");
      const safeHtml = DOMPurify.sanitize(text);

      const IconComp = (() => {
        switch ((noteContent as any).icon) {
          case "alert": return AlertCircle;
          case "help": return HelpCircle;
          case "success": return CheckCircle;
          case "idea": return Lightbulb;
          case "quote": return MessageSquare;
          default: return Info;
        }
      })();

      return (
        <div className="p-4 rounded-lg flex gap-3 items-center shadow-sm bg-blue-50/50">
          <IconComp className="h-5 w-5 flex-shrink-0 text-blue-500" />
          <div
            className="prose prose-xs max-w-none break-words leading-relaxed"
            dangerouslySetInnerHTML={{ __html: safeHtml }}
          />
        </div>
      );
    }

    case "SECTION_BREAK":
    case "section-break":
      return <div className="my-2 h-px w-full bg-gray-300" />;

    case "STEP_MARKER":
    case "step-marker":
      return (
        <div className="my-1 flex w-full items-center gap-2 text-emerald-800">
          <div className="h-px flex-1 bg-emerald-200/80" />
          <div
            className="inline-flex h-6 w-6 flex-shrink-0 select-none items-center justify-center self-center rounded-full border border-emerald-300 bg-emerald-50 text-center text-[10px] font-bold leading-none text-emerald-700 tabular-nums shadow-sm"
            aria-label={`Step ${stepNumber || 1}`}
          >
            {stepNumber || 1}
          </div>
          <div className="h-px flex-1 bg-emerald-200/80" />
        </div>
      );

    case "SPACING":
    case "spacing":
      return <div className={cn("w-full", spacingBlockClassName(content, "editor"))} />;

    case "CHECKPOINT":
    case "checkpoint": {
      const c = normalizeCheckpointContent(content);
      const labelFrom = getCheckpointButtonText(c);
      const shouldShowHint = c.completionType !== "none" && c.hintText.trim().length > 0;
      return (
        <div className="min-w-0 max-w-md rounded border border-amber-200 bg-amber-50 p-2 space-y-1">
          {shouldShowHint ? (
            <p className="text-[10px] text-amber-800/90 line-clamp-2 break-words">{c.hintText}</p>
          ) : null}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] px-2 py-1 rounded bg-orange-500 text-white shrink-0">
              {labelFrom}
            </span>
          </div>
        </div>
      );
    }

    case "ACTION_BUTTON":
      return (
        <div className="flex items-center justify-between gap-4 p-3 bg-muted/20 rounded border border-dashed">
          {(content as any)?.supportingText ? (
            <p className="text-xs text-muted-foreground break-words min-w-0 flex-1">
              {(content as any).supportingText}
            </p>
          ) : (
            <div className="flex-1" />
          )}
          <div className="px-3 py-1 bg-primary text-primary-foreground rounded text-[10px] font-bold shrink-0">
            {(content as any)?.buttonText || "Click Here"}
          </div>
        </div>
      );

    case "ACTION_BUTTON_GROUP": {
      const stackButtons = (content as any)?.buttons || (content as any)?.items || [];
      return (
        <div className="space-y-2 p-3 bg-muted/20 rounded border border-dashed">
          <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Button Stack</p>
          <div className="space-y-1">
            {stackButtons.slice(0, 3).map((item: any, i: number) => (
              <div key={i} className="flex items-center justify-between gap-2">
                {item.supportingText ? (
                  <span className="text-[10px] text-muted-foreground break-words min-w-0 flex-1">{item.supportingText}</span>
                ) : (
                  <div className="flex-1" />
                )}
                <div className="px-2 py-0.5 bg-primary/20 text-primary rounded text-[8px] font-bold shrink-0">
                  {item.buttonText || "Button"}
                </div>
              </div>
            ))}
            {stackButtons.length > 3 && (
              <p className="text-[8px] text-muted-foreground text-center">+ {stackButtons.length - 3} more buttons</p>
            )}
          </div>
        </div>
      );
    }

    case "RESOURCE_FILE":
      return <AttachmentPreview content={content} isAuthoring={true} />;

    case "CODE_EXAMPLE": {
      const code = (content as any)?.code || "";
      const supportingText = (content as any)?.supportingText || "";
      const language = (content as any)?.language || "code";
      return (
        <div className="space-y-2 p-3 bg-slate-900 rounded border border-slate-700 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
            <div className="flex gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-red-500/60" />
              <div className="w-1.5 h-1.5 rounded-full bg-amber-500/60" />
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/60" />
            </div>
            <span className="text-[8px] font-mono text-slate-500 uppercase tracking-tighter">{language}</span>
          </div>
          <pre className="font-mono text-[10px] text-emerald-400/90 leading-tight whitespace-pre-wrap break-words">
            {code}
          </pre>
          {supportingText && (
            <p className="text-[9px] text-slate-400 italic truncate border-t border-slate-800 pt-2 mt-2">
              {supportingText}
            </p>
          )}
        </div>
      );
    }

    default:
      return null;
  }
});

MiscPreview.displayName = "MiscPreview";
