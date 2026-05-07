import React, { memo } from "react";
import { QuizQuestion, Block } from "@/types/course";
import InteractiveImagePreview from "../interactive-image/InteractiveImagePreview";
import ChartPreview from "../chart/ChartPreview";

interface InteractivePreviewProps {
  block: Block;
}

export const InteractivePreview = memo(({ block }: InteractivePreviewProps) => {
  const { type, content } = block;

  switch (type) {
    case "QUIZ":
    case "quiz": {
      const questions = Array.isArray(content) ? content : [];
      return (
        <div>
          <p className="text-sm font-semibold">{questions.length} Question(s)</p>
          {questions.slice(0, 2).map((q: QuizQuestion, index: number) => (
            <div key={q.id || index} className="mt-1">
              <p className="text-xs text-muted-foreground uppercase">
                {(q.quizType || "single-choice").replace("-", " ")}
              </p>
              <p
                className="text-sm text-muted-foreground break-words overflow-hidden"
                style={{
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                }}
              >
                {index + 1}. {q.question}
              </p>
            </div>
          ))}
        </div>
      );
    }

    case "FLASH_CARDS_GRID":
    case "flash_cards_grid":
    case "FLASH_CARDS_STACK":
    case "flash_cards_stack": {
      const cards = Array.isArray((content as any)?.cards) ? (content as any).cards : [];
      return (
        <div className="text-sm text-muted-foreground">
          {cards.length > 0 ? `${cards.length} flash card(s)` : "No flash cards"}
        </div>
      );
    }

    case "ACCORDION":
    case "accordion": {
      const items = Array.isArray((content as any)?.items) ? (content as any).items : [];
      return (
        <div className="text-sm text-muted-foreground">
          {items.length > 0 ? `${items.length} accordion item(s)` : "No accordion items"}
        </div>
      );
    }

    case "TAB":
    case "tabs": {
      const tabs = Array.isArray((content as any)?.tabs) ? (content as any).tabs : [];
      return (
        <div className="text-sm text-muted-foreground">
          {tabs.length > 0 ? `${tabs.length} tab(s)` : "No tabs"}
        </div>
      );
    }

    case "STEP_FLOW": {
      const items = Array.isArray(content) ? content : [];
      const steps = items.filter((it: any) => it.type === 'step');
      return (
        <div className="text-sm text-muted-foreground">
          <p className="font-semibold text-primary/70 uppercase text-[10px] mb-1">Interactive Process</p>
          <p>{items.length} slides ({steps.length} steps + Intro/Summary)</p>
        </div>
      );
    }

    case "timeline":
    case "TIMELINE_VIEW": {
      const items = Array.isArray(content) ? content : [];
      return (
        <div className="text-sm text-muted-foreground">
          {items.length > 0 ? `${items.length} timeline event(s)` : "No timeline events"}
        </div>
      );
    }

    case "BAR_CHART":
    case "LINE_CHART":
    case "TREND_CHAT":
    case "PIE_CHART":
    case "DISTRIBUTION_CHAT":
    case "bar-chart":
    case "line-chart":
    case "pie-chart": {
      return <ChartPreview type={type as any} content={content} />;
    }

    case "INTERACTIVE_IMAGE":
    case "interactive-image":
      return <InteractiveImagePreview block={block} />;

    case "SORT_AND_LEARN":
      return (
        <div className="space-y-3 p-3 bg-muted/20 rounded border border-dashed">
          <div className="flex items-center justify-between">
            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Sort & Learn activity</p>
            <div className="flex items-center gap-1.5">
              <span className="flex h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              <span className="text-[10px] text-muted-foreground font-medium">Interactive</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {((content as any)?.groups || []).map((group: any, i: number) => {
              const cardCount = ((content as any)?.cards || (content as any)?.items || []).filter((it: any) => it.groupId === group.id).length;
              return (
                <div key={i} className="bg-background rounded p-2 border border-border/50 shadow-sm">
                  <p className="text-[10px] font-bold truncate mb-1 text-primary">{group.title || `Category ${i + 1}`}</p>
                  <p className="text-[9px] text-muted-foreground">{cardCount} Card{cardCount !== 1 ? 's' : ''}</p>
                </div>
              );
            })}
            {((content as any)?.groups?.length || 0) === 0 && (
              <div className="col-span-2 text-center py-2 italic text-[10px] text-muted-foreground">
                No categories added yet.
              </div>
            )}
          </div>
        </div>
      );

    default:
      return null;
  }
});

InteractivePreview.displayName = "InteractivePreview";
