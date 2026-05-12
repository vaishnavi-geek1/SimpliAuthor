'use client';

import { useEffect, useState, useMemo } from 'react';
import { Lesson, Block, Template } from '@/types/course';
import { useTemplatePreview } from '@/features/templates/api/use-templates';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import BlockRenderer from '@/features/editor/components/blocks/preview/blockRenderer';
import { cn } from '@/lib/utils';
import { normalizePreviewBlocks } from '@/features/editor/utils/block-normalization';
import {
    isCheckpointButtonEnabled,
    shouldPersistCheckpointProgressForModules,
    readCheckpointPersisted,
    writeCheckpointPersisted,
    getTemplateCourseCheckpointStorageKey,
} from '@/lib/checkpointUtils';

type PreviewLesson = { id: string; title: string; moduleId: string; blocks: Block[] };
type TemplateModule = { id: string; title: string; templateId: string; lessons: PreviewLesson[] };

interface CoursePreviewContainerProps {
    templateId: string;
}

export default function CoursePreviewContainer({ templateId }: CoursePreviewContainerProps) {
    const { data: templateData, isLoading: previewLoading } = useTemplatePreview(templateId);

    const [completedBlocks, setCompletedBlocks] = useState<Set<string>>(new Set());
    const [passedCheckpoints, setPassedCheckpoints] = useState<Set<string>>(new Set());
    const [progressRestored, setProgressRestored] = useState(false);
    const [activeHash, setActiveHash] = useState<string>('');

    const templateInfo = useMemo(() => {
        if (!templateData) return null;

        const template: Template = { 
            id: templateData.template.id, 
            name: String((templateData.template as any).name || ''), 
            description: String((templateData.template as any).description || '') 
        } as any;

        const modules: TemplateModule[] = (templateData.modules || []).map((m: any) => ({
            id: String(m.id),
            title: String(m.title || ''),
            templateId: String((m as any).templateId || ''),
            lessons: ((m.lessons || []) as any[]).map((l: any) => ({
                id: String(l.id),
                moduleId: String(l.moduleId),
                title: String(l.title || ''),
                blocks: normalizePreviewBlocks(l.blocks || [])
            }))
        }));

        return { template, modules };
    }, [templateData]);

    useEffect(() => {
        const update = () => setActiveHash(window.location.hash);
        update();
        window.addEventListener('hashchange', update);
        return () => window.removeEventListener('hashchange', update);
    }, []);

    useEffect(() => {
        if (!templateId) return;
        setCompletedBlocks(new Set());
        setPassedCheckpoints(new Set());
        setProgressRestored(false);
    }, [templateId]);

    useEffect(() => {
        if (!templateId || !templateInfo?.template?.id || templateInfo.template.id !== templateId) return;
        
        if (!shouldPersistCheckpointProgressForModules(templateInfo.modules)) {
            setProgressRestored(true);
            return;
        }
        
        const p = readCheckpointPersisted(getTemplateCourseCheckpointStorageKey(templateId));
        if (p) {
            setCompletedBlocks(new Set(p.completedBlockIds));
            setPassedCheckpoints(new Set(p.passedCheckpointIds));
        }
        setProgressRestored(true);
    }, [templateId, templateInfo?.template?.id, templateInfo?.modules]);

    useEffect(() => {
        if (!templateId || !progressRestored || !templateInfo?.template?.id || templateInfo.template.id !== templateId) return;
        
        if (!shouldPersistCheckpointProgressForModules(templateInfo.modules)) return;
        
        writeCheckpointPersisted(getTemplateCourseCheckpointStorageKey(templateId), {
            completedBlockIds: [...completedBlocks],
            passedCheckpointIds: [...passedCheckpoints],
        });
    }, [progressRestored, completedBlocks, passedCheckpoints, templateId, templateInfo?.template?.id, templateInfo?.modules]);

    const activeLessonId = activeHash.replace('#lesson-', '');
    const activeModuleId = activeHash.replace('#module-', '');

    const navigationInfo = useMemo(() => {
        if (!templateInfo) return { moduleTitle: 'Module', lessonTitle: '' };
        
        if (activeHash.startsWith('#lesson-')) {
            for (const m of templateInfo.modules) {
                const les = m.lessons.find(l => l.id === activeLessonId);
                if (les) return { moduleTitle: m.title, lessonTitle: les.title, moduleId: m.id, lessonId: les.id };
            }
        }
        
        if (activeHash.startsWith('#module-')) {
            const m = templateInfo.modules.find(mod => mod.id === activeModuleId);
            if (m) return { moduleTitle: m.title, lessonTitle: '', moduleId: m.id };
        }

        return { 
            moduleTitle: templateInfo.modules[0]?.title || 'Module', 
            lessonTitle: '',
            moduleId: templateInfo.modules[0]?.id
        };
    }, [templateInfo, activeHash, activeLessonId, activeModuleId]);

    const flatLessons = useMemo(() => 
        templateInfo?.modules.flatMap((m, mi) => m.lessons.map((l, li) => ({ id: l.id, title: l.title, moduleIndex: mi, lessonIndex: li }))) || []
    , [templateInfo]);

    const currentIdx = useMemo(() => 
        activeHash.startsWith('#lesson-') ? flatLessons.findIndex(x => x.id === activeLessonId) : 0
    , [flatLessons, activeHash, activeLessonId]);

    if (previewLoading) {
        return (
            <div className="p-8 space-y-8">
                <Skeleton className="h-12 w-2/3" />
                <Skeleton className="h-8 w-1/3 mt-8" />
                <Skeleton className="h-10 w-3/4" />
                <div className="space-y-6 pt-4">
                    <Skeleton className="h-80 w-full" />
                    <Skeleton className="h-6 w-full" />
                    <Skeleton className="h-6 w-5/6" />
                </div>
            </div>
        );
    }

    if (!templateInfo) return <div className="text-center py-20">Template not found.</div>;

    return (
        <div className="bg-background w-full pb-24 overflow-x-hidden">
            <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-sm print:hidden">
                <div className="flex-1 p-4 flex items-start">
                    <nav className="text-sm text-muted-foreground flex flex-wrap items-center gap-2 w-full min-w-0">
                        <Link href={`/templates/${templateId}`} className="hover:underline text-foreground">Template</Link>
                        <span>›</span>
                        <a
                            href={templateInfo.modules.length ? `#module-${templateInfo.modules.find(m => m.title === navigationInfo.moduleTitle)?.id || templateInfo.modules[0].id}` : '#'}
                            className="hover:underline break-words"
                        >
                            {navigationInfo.moduleTitle || 'Module'}
                        </a>
                        {navigationInfo.lessonTitle && <>
                            <span>›</span>
                            <a
                                href={`#lesson-${templateInfo.modules.flatMap(m => m.lessons).find(l => l.title === navigationInfo.lessonTitle)?.id || ''}`}
                                className="hover:underline break-words"
                            >
                                {navigationInfo.lessonTitle}
                            </a>
                        </>}
                    </nav>
                </div>
                <div className="p-4 flex flex-wrap md:flex-wrap lg:flex-nowrap xl:flex-nowrap justify-between gap-3">
                    <Button asChild variant="outline" size="sm" className="px-3 py-2 text-sm" aria-label="Back to Template">
                        <Link href={`/templates/${templateId}`}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Template
                        </Link>
                    </Button>
                </div>
            </header>
            <div className="w-full px-2 sm:px-4 flex flex-col xl:flex-row gap-8">
                <aside className="hidden xl:block w-80 py-8 print:hidden">
                    <div className="space-y-4">
                        <div className='px-2'>
                            <h2 className="text-lg font-semibold text-muted-foreground tracking-wider uppercase">{templateInfo.template.name}</h2>
                            <p className="text-sm text-muted-foreground mt-2 mb-3">{navigationInfo.moduleTitle}</p>
                            <hr />
                        </div>
                        <div className="border border-muted rounded-md overflow-hidden">
                            <div className="bg-muted px-2 py-3 text-base font-semibold border-b">Course Content</div>
                            <div className="p-0">
                                <Accordion type="multiple" defaultValue={templateInfo.modules.map(m => m.id)} className="w-full">
                                    {templateInfo.modules.map((module, moduleIndex) => (
                                        <AccordionItem key={module.id} value={module.id} className="last:border-b-0">
                                            <AccordionTrigger
                                                className="py-3 px-2 text-base font-semibold hover:no-underline bg-muted/30 border-b text-left items-start"
                                                aria-label={`Toggle module ${module.title}`}
                                            >
                                                <span className="hover:underline">
                                                    {`${String(moduleIndex + 1).padStart(2, '0')}: ${module.title}`}
                                                </span>
                                            </AccordionTrigger>
                                            <AccordionContent className="px-4 pb-3 my-1">
                                                <ul className="space-y-1">
                                                    {module.lessons.map((lesson, idx) => {
                                                        const hash = `#lesson-${lesson.id}`;
                                                        const isActive = activeHash === hash;
                                                        return (
                                                            <li key={lesson.id}>
                                                                <a
                                                                    href={hash}
                                                                    className={cn(
                                                                        "block rounded px-3 py-2 text-base",
                                                                        "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                                                                        isActive && "bg-primary/10 text-primary"
                                                                    )}
                                                                >
                                                                    {`Lesson ${String(idx + 1).padStart(2, '0')}: ${lesson.title}`}
                                                                </a>
                                                            </li>
                                                        );
                                                    })}
                                                </ul>
                                            </AccordionContent>
                                        </AccordionItem>
                                    ))}
                                </Accordion>
                            </div>
                            {(() => {
                                const total = flatLessons.length || 1;
                                const percent = Math.min(100, Math.max(0, Math.round(((currentIdx + 1) / total) * 100)));
                                return (
                                    <div className="mt-4 rounded-md bg-slate-800 text-white p-4">
                                        <div className="text-sm mb-2">Progress</div>
                                        <div className="h-2 w-full rounded bg-slate-600 overflow-hidden">
                                            <div className="h-2 rounded bg-emerald-500" style={{ width: `${percent}%` }} />
                                        </div>
                                        <div className="text-xs mt-2">Lesson {currentIdx + 1} of {total} ({percent}%)</div>
                                    </div>
                                );
                            })()}
                        </div>
                    </div>
                </aside>

                <main className="flex-1 min-w-0 py-4 pb-12 px-4 md:px-8">
                    <div className="max-w-5xl mx-auto w-full">
                        <div className="mb-6">
                            <h1 className="text-2xl font-bold tracking-tight mb-2 underline">{templateInfo.template.name}</h1>
                            <p className="text-base text-muted-foreground">{templateInfo.template.description}</p>
                        </div>

                        {templateInfo.modules.map((module, moduleIndex) => (
                            <section key={module.id} id={`module-${module.id}`} className="mb-16 scroll-mt-32">
                                <h2 className="text-xl font-semibold border-b-2 pb-2 mb-6" style={{ borderColor: '#3498db' }}>Module {moduleIndex + 1}: {module.title}</h2>
                                {module.lessons.map((lesson, lessonIndex) => (
                                    <article key={lesson.id} id={`lesson-${lesson.id}`} className="mb-8 ms-0 scroll-mt-32">
                                        <h3 className="text-lg font-semibold border-b-2 pb-2 mb-4" style={{ borderColor: '#3498db' }}>Lesson {lessonIndex + 1}: {lesson.title}</h3>
                                        <div className="space-y-4">
                                            {lesson.blocks
                                                .filter((_, idx, allBlocks) => {
                                                    const firstUnpassed = allBlocks.findIndex(
                                                        (b) => b.type === "checkpoint" && !passedCheckpoints.has(b.id)
                                                    );
                                                    return firstUnpassed < 0 || idx <= firstUnpassed;
                                                })
                                                .map((block) => {
                                                    if (block.type === 'title') return null;
                                                    const globalIdx = lesson.blocks.findIndex(b => b.id === block.id);
                                                    const checkpointEnabled = isCheckpointButtonEnabled(block, lesson.blocks, completedBlocks);
                                                    
                                                    return (
                                                        <BlockRenderer
                                                            key={block.id}
                                                            block={block}
                                                            loadingIds={new Set()}
                                                            stepNumber={lesson.blocks.slice(0, globalIdx + 1).filter(b => b.type === "step-marker").length}
                                                            onMarkComplete={(id) => setCompletedBlocks(prev => new Set(prev).add(id))}
                                                            checkpointEnabled={checkpointEnabled}
                                                            onCheckpointContinue={(id) => {
                                                                if (!checkpointEnabled) return;
                                                                setPassedCheckpoints(prev => new Set(prev).add(id));
                                                            }}
                                                        />
                                                    );
                                                })}
                                        </div>
                                    </article>
                                ))}
                            </section>
                        ))}

                        {(() => {
                            const prev = currentIdx > 0 ? flatLessons[currentIdx - 1] : null;
                            const next = currentIdx < flatLessons.length - 1 ? flatLessons[currentIdx + 1] : null;
                            const onNav = (target?: { id: string } | null) => {
                                if (!target) return;
                                window.location.hash = `#lesson-${target.id}`;
                            };
                            return (
                                <div className="mt-6 z-30 border-t bg-muted/40">
                                    <div className="py-4 px-4 flex flex-wrap md:flex-nowrap lg:flex-nowrap xl:flex-nowrap gap-3 items-center justify-between">
                                        <Button onClick={() => onNav(prev)} disabled={!prev} className="min-w-[160px]">
                                            Previous Lesson
                                        </Button>
                                        <Button onClick={() => onNav(next)} disabled={!next} className="min-w-[160px]">
                                            {next ? 'Next Lesson' : 'Course Complete!'}
                                        </Button>
                                    </div>
                                </div>
                            );
                        })()}
                    </div>
                </main>
            </div>
        </div>
    );
}
