'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Lesson, Block, Course, Module } from '@/types/course';
import { getTemplateBlocksByLesson, getTemplateLessonById } from '@/features/templates/api/template-lessons.api';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import BlockRenderer from '@/features/editor/components/blocks/preview/blockRenderer';
import { normalizePreviewBlocks } from '@/features/editor/utils/block-normalization';
import {
    isCheckpointButtonEnabled,
    shouldPersistCheckpointProgress,
    readCheckpointPersisted,
    writeCheckpointPersisted,
    getLessonCheckpointStorageKey,
} from '@/lib/checkpointUtils';

interface LessonPreviewContainerProps {
    lessonId: string;
}

interface LessonInfo {
    lesson: Lesson;
    module: Module;
    course: Course;
}

export default function LessonPreviewContainer({ lessonId }: LessonPreviewContainerProps) {
    const [lessonInfo, setLessonInfo] = useState<LessonInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [completedBlocks, setCompletedBlocks] = useState<Set<string>>(new Set());
    const [passedCheckpoints, setPassedCheckpoints] = useState<Set<string>>(new Set());
    const [progressRestored, setProgressRestored] = useState(false);

    const fetchLessonData = useCallback(async () => {
        setLoading(true);
        try {
            const meta = await getTemplateLessonById(lessonId);
            const serverBlocks = await getTemplateBlocksByLesson(lessonId, { page: 0, size: 100 });
            
            const normalizedBlocks = normalizePreviewBlocks(serverBlocks);
            
            const lesson: Lesson = { 
                id: lessonId, 
                moduleId: meta?.moduleId || 'unknown', 
                title: meta?.title || '', 
                blocks: normalizedBlocks 
            } as any;
            
            const module = { id: meta?.moduleId || 'unknown', courseId: meta?.courseId || 'unknown', title: '', lessons: [] } as any;
            const course = { id: meta?.courseId || 'unknown', title: '' } as any as Course;
            
            setLessonInfo({ lesson, module, course });
        } catch (err) {
            console.error('Failed to load preview data', err);
        } finally {
            setLoading(false);
        }
    }, [lessonId]);

    useEffect(() => {
        fetchLessonData();
    }, [fetchLessonData]);

    useEffect(() => {
        if (!lessonId) return;
        setCompletedBlocks(new Set());
        setPassedCheckpoints(new Set());
        setProgressRestored(false);
    }, [lessonId]);

    useEffect(() => {
        if (!lessonId || !lessonInfo?.lesson?.id || lessonInfo.lesson.id !== lessonId) return;
        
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
    }, [lessonId, lessonInfo?.lesson?.id, lessonInfo?.lesson?.blocks]);

    useEffect(() => {
        if (!lessonId || !progressRestored || !lessonInfo?.lesson?.id || lessonInfo.lesson.id !== lessonId) return;
        
        if (!shouldPersistCheckpointProgress(lessonInfo.lesson.blocks)) return;
        
        writeCheckpointPersisted(getLessonCheckpointStorageKey(lessonInfo.lesson.id), {
            completedBlockIds: [...completedBlocks],
            passedCheckpointIds: [...passedCheckpoints],
        });
    }, [progressRestored, completedBlocks, passedCheckpoints, lessonId, lessonInfo?.lesson?.id, lessonInfo?.lesson?.blocks]);

    if (loading) {
        return (
            <div className="max-w-5xl mx-auto p-8 space-y-6">
                <Skeleton className="h-12 w-2/3" />
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-80 w-full rounded-xl" />
                <Skeleton className="h-6 w-5/6" />
            </div>
        );
    }

    if (!lessonInfo) {
        return (
            <div className="flex h-[60vh] items-center justify-center text-center">
                <div>
                    <h1 className="text-2xl font-bold">Lesson Not Found</h1>
                    <p className="text-muted-foreground mt-2">The requested lesson preview is unavailable.</p>
                    <Button asChild variant="outline" className="mt-6">
                        <Link href="/templates">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Templates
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
                    <Button asChild variant="ghost" size="sm">
                        <Link href={`/templates/editor/${lessonId}`}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Editor
                        </Link>
                    </Button>
                    <h2 className="text-sm font-medium truncate max-w-[200px] md:max-w-md">
                        Preview: {lessonInfo.lesson.title}
                    </h2>
                </div>
            </header>
            <main className="py-8 md:py-12">
                <div className="max-w-5xl mx-auto px-4 w-full space-y-4">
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
                                    loadingIds={new Set()}
                                    stepNumber={lessonInfo.lesson.blocks.slice(0, globalIndex + 1).filter((b) => b.type === "step-marker").length}
                                    onMarkComplete={(id) => setCompletedBlocks((prev) => new Set(prev).add(id))}
                                    checkpointEnabled={checkpointEnabled}
                                    onCheckpointContinue={(id) => {
                                        if (!checkpointEnabled) return;
                                        setPassedCheckpoints((prev) => new Set(prev).add(id));
                                    }}
                                />
                            );
                        })}
                </div>
            </main>
        </div>
    );
}
