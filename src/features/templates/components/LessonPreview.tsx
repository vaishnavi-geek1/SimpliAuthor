"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import BlockRenderer from "@/features/editor/components/blocks/preview/blockRenderer";
import { 
  isCheckpointButtonEnabled, 
  shouldPersistCheckpointProgress, 
  readCheckpointPersisted, 
  writeCheckpointPersisted, 
  getLessonCheckpointStorageKey 
} from "@/lib/checkpointUtils";
import { useLessonPreview } from "../hooks/use-lesson-preview";

interface LessonPreviewProps {
  lessonId: string;
}

export function LessonPreview({ lessonId }: LessonPreviewProps) {
  const { lessonInfo, loading } = useLessonPreview(lessonId);
  const [completedBlocks, setCompletedBlocks] = useState<Set<string>>(new Set());
  const [passedCheckpoints, setPassedCheckpoints] = useState<Set<string>>(new Set());
  const [progressRestored, setProgressRestored] = useState(false);

  useEffect(() => {
    setCompletedBlocks(new Set());
    setPassedCheckpoints(new Set());
    setProgressRestored(false);
  }, [lessonId]);

  useEffect(() => {
    if (!lessonInfo?.lesson?.id || lessonInfo.lesson.id !== lessonId) return;
    
    if (!shouldPersistCheckpointProgress(lessonInfo.lesson.blocks)) {
      setProgressRestored(true);
      return;
    }
    
    const p = readCheckpointPersisted(getLessonCheckpointStorageKey(lessonInfo.lesson.id));
    if (p) {
      setCompletedBlocks(new Set(p.completedBlockIds));
      setPassedCheckpoints(new Set(p.passedCheckpointIds));
    }
    setProgressRestored(true);
  }, [lessonId, lessonInfo?.lesson?.id]);

  useEffect(() => {
    if (!progressRestored) return;
    if (!lessonInfo?.lesson?.id || lessonInfo.lesson.id !== lessonId) return;
    if (!shouldPersistCheckpointProgress(lessonInfo.lesson.blocks)) return;
    
    writeCheckpointPersisted(getLessonCheckpointStorageKey(lessonInfo.lesson.id), {
      completedBlockIds: [...completedBlocks],
      passedCheckpointIds: [...passedCheckpoints],
    });
  }, [progressRestored, completedBlocks, passedCheckpoints, lessonId, lessonInfo?.lesson?.id]);

  if (loading) {
    return (
      <div className="p-8 space-y-6">
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-5/6" />
        <Skeleton className="h-80 w-full" />
        <Skeleton className="h-6 w-full" />
        <Skeleton className="h-6 w-4/6" />
      </div>
    );
  }

  if (!lessonInfo) {
    return (
      <div className="flex h-screen items-center justify-center text-center">
        <div>
          <h1 className="text-2xl font-bold">Lesson Not Found</h1>
          <p className="text-muted-foreground">This lesson could not be found. It may have been deleted.</p>
          <Button asChild variant="outline" className="mt-4">
            <Link href="/lesson-templates">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Lesson Templates
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen">
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm print:hidden border-b">
        <div className="max-w-5xl mx-auto p-4 flex items-center justify-between">
          <Button asChild variant="outline" size="sm">
            <Link href={`/lesson-templates/editor/${lessonInfo.lesson.id}`}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Editor
            </Link>
          </Button>
        </div>
      </header>
      <main className="p-4 sm:p-6 md:p-8 overflow-x-hidden">
        <div className="max-w-5xl mx-auto w-full">
          {lessonInfo.lesson.blocks
            .filter((_, idx, allBlocks) => {
              const firstUnpassed = allBlocks.findIndex(
                (b) => b.type === "checkpoint" && !passedCheckpoints.has(b.id)
              );
              return firstUnpassed < 0 || idx <= firstUnpassed;
            })
            .map((block) => {
              const globalIndex = lessonInfo.lesson.blocks.findIndex((b) => b.id === block.id);
              const checkpointEnabled = isCheckpointButtonEnabled(
                block,
                lessonInfo.lesson.blocks,
                completedBlocks
              );
              return (
                <BlockRenderer
                  key={block.id}
                  block={block}
                  loadingIds={new Set()} // No loading IDs in this view for now
                  stepNumber={lessonInfo.lesson.blocks.slice(0, globalIndex + 1).filter((b) => b.type === "step-marker").length}
                  onMarkComplete={(id) => setCompletedBlocks((prev) => new Set(prev).add(id))}
                  checkpointEnabled={checkpointEnabled}
                  onCheckpointContinue={(id) => {
                    if (!checkpointEnabled) return;
                    setPassedCheckpoints((prev) => new Set(prev).add(id));
                  }}
                />
              )
            })}
        </div>
      </main>
    </div>
  );
}
