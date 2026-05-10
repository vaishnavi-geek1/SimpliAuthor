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
            <div className="max-w-6xl mx-auto p-8 space-y-8">
                <Skeleton className="h-12 w-2/3" />
                <div className="flex gap-8">
                    <Skeleton className="hidden xl:block h-[600px] w-80 rounded-xl" />
                    <div className="flex-1 space-y-6">
                        <Skeleton className="h-10 w-3/4" />
                        <Skeleton className="h-[400px] w-full rounded-xl" />
                    </div>
                </div>
            </div>
        );
    }

    if (!templateInfo) return <div className="text-center py-20">Template not found.</div>;

    return (
        <div className="bg-background min-h-screen">
            <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-md border-b print:hidden">
                <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                    <nav className="flex items-center gap-2 text-sm">
                        <Link href={`/templates/${templateId}`} className="text-muted-foreground hover:text-primary transition-colors">Template</Link>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium text-foreground">{navigationInfo.moduleTitle}</span>
                        {navigationInfo.lessonTitle && (
                            <>
                                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                <span className="text-muted-foreground">{navigationInfo.lessonTitle}</span>
                            </>
                        )}
                    </nav>
                    <Button asChild variant="outline" size="sm">
                        <Link href={`/templates/${templateId}`}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Template
                        </Link>
                    </Button>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-4 flex flex-col xl:flex-row gap-8 py-8">
                <aside className="hidden xl:block w-80 shrink-0 sticky top-24 h-[calc(100vh-8rem)] overflow-y-auto">
                    <div className="space-y-6">
                        <div>
                            <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Template Preview</h2>
                            <h3 className="text-xl font-bold line-clamp-2">{templateInfo.template.name}</h3>
                        </div>

                        <div className="border rounded-xl bg-card overflow-hidden shadow-sm">
                            <div className="p-4 bg-muted/50 border-b">
                                <h4 className="font-semibold flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4 text-primary" />
                                    Course Content
                                </h4>
                            </div>
                            <Accordion type="multiple" defaultValue={templateInfo.modules.map(m => m.id)} className="w-full">
                                {templateInfo.modules.map((module, mIdx) => (
                                    <AccordionItem key={module.id} value={module.id} className="border-none">
                                        <AccordionTrigger className="px-4 py-3 hover:bg-muted/30 hover:no-underline text-sm font-semibold">
                                            <span className="text-left line-clamp-1">{mIdx + 1}. {module.title}</span>
                                        </AccordionTrigger>
                                        <AccordionContent className="p-0">
                                            <ul className="pb-2">
                                                {module.lessons.map((lesson, lIdx) => {
                                                    const hash = `#lesson-${lesson.id}`;
                                                    const isActive = activeHash === hash;
                                                    return (
                                                        <li key={lesson.id}>
                                                            <a
                                                                href={hash}
                                                                className={cn(
                                                                    "block px-8 py-2 text-sm border-l-2 transition-all",
                                                                    isActive 
                                                                        ? "border-primary bg-primary/5 text-primary font-medium" 
                                                                        : "border-transparent text-muted-foreground hover:bg-muted/50"
                                                                )}
                                                            >
                                                                {lIdx + 1}. {lesson.title}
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
                    </div>
                </aside>

                <main className="flex-1 min-w-0">
                    <div className="mb-12">
                        <h1 className="text-4xl font-extrabold tracking-tight mb-4">{templateInfo.template.name}</h1>
                        <p className="text-xl text-muted-foreground leading-relaxed">{templateInfo.template.description}</p>
                    </div>

                    <div className="space-y-20">
                        {templateInfo.modules.map((module, mIdx) => (
                            <section key={module.id} id={`module-${module.id}`} className="scroll-mt-24">
                                <div className="mb-8 pb-4 border-b">
                                    <span className="text-sm font-bold text-primary uppercase tracking-widest">Module {mIdx + 1}</span>
                                    <h2 className="text-3xl font-bold mt-1">{module.title}</h2>
                                </div>

                                <div className="space-y-16">
                                    {module.lessons.map((lesson, lIdx) => (
                                        <article key={lesson.id} id={`lesson-${lesson.id}`} className="scroll-mt-24 bg-card rounded-2xl border p-6 md:p-10 shadow-sm">
                                            <div className="mb-10 text-center">
                                                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Lesson {lIdx + 1}</span>
                                                <h3 className="text-2xl font-bold mt-2">{lesson.title}</h3>
                                                <div className="h-1 w-12 bg-primary mx-auto mt-4 rounded-full" />
                                            </div>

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
                                </div>
                            </section>
                        ))}
                    </div>

                    <div className="mt-16 pt-8 border-t flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex flex-col items-center md:items-start">
                            <span className="text-sm text-muted-foreground mb-1">Course Progress</span>
                            <div className="flex items-center gap-4">
                                <div className="h-2 w-48 md:w-64 bg-muted rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-primary transition-all duration-500" 
                                        style={{ width: `${Math.round(((currentIdx + 1) / flatLessons.length) * 100)}%` }} 
                                    />
                                </div>
                                <span className="text-sm font-bold">
                                    {Math.round(((currentIdx + 1) / flatLessons.length) * 100)}%
                                </span>
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-4">
                            {currentIdx > 0 && (
                                <Button variant="outline" onClick={() => window.location.hash = `#lesson-${flatLessons[currentIdx - 1].id}`}>
                                    Previous Lesson
                                </Button>
                            )}
                            {currentIdx < flatLessons.length - 1 ? (
                                <Button onClick={() => window.location.hash = `#lesson-${flatLessons[currentIdx + 1].id}`}>
                                    Next Lesson
                                </Button>
                            ) : (
                                <Button variant="secondary" disabled className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                                    <CheckCircle2 className="mr-2 h-4 w-4" />
                                    Course Complete
                                </Button>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
