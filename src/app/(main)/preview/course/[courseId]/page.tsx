
'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Block, Course } from '@/types/course';
import { getCourseById } from '@/features/courses/api/courses.api';
import { getModulesByCourseId } from '@/features/courses/api/modules.api';
import { getLessonsByModuleId } from '@/features/courses/api/lessons.api';
import { getBlocksByLesson } from '@/features/courses/api/blocks.api';
import { getFileObjectUrl } from '@/features/file-library/api/files.api';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ArrowLeft, Download, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useToast } from '@/hooks/use-toast';
import BlockRenderer from '@/features/editor/components/blocks/preview/blockRenderer';
import { normalizeChartContent } from '@/features/editor/components/blocks/chart/chartUtils';
import {
    normalizeCheckpointContent,
    isCheckpointButtonEnabled,
    shouldPersistCheckpointProgressForModules,
    readCheckpointPersisted,
    writeCheckpointPersisted,
    getCourseCheckpointStorageKey,
    readCheckpointAuthoringDraft,
} from '@/lib/checkpointUtils';
import { normalizeSpacingContent } from '@/lib/spacingUtils';
import styles from './index.module.css';

const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
type PreviewLesson = { id: string; title: string; moduleId: string; blocks: Block[] };
type PreviewModule = { id: string; title: string; courseId: string; lessons: PreviewLesson[] };

interface CourseInfo {
    course: Course;
    modules: PreviewModule[];
}

export default function CoursePreviewPage() {
    const params = useParams();
    const { courseId } = params;
    const { toast } = useToast();
    const router = useRouter();
    const [courseInfo, setCourseInfo] = useState<CourseInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadingIds, setLoadingIds] = useState<Set<string>>(new Set());
    const [completedBlocks, setCompletedBlocks] = useState<Set<string>>(new Set());
    const [passedCheckpoints, setPassedCheckpoints] = useState<Set<string>>(new Set());
    const [progressRestored, setProgressRestored] = useState(false);
    const [isExporting, setIsExporting] = useState(false);


    const fetchCourseData = useCallback(async () => {
        if (typeof courseId === 'string') {
            setLoading(true);
            try {
                const courseMeta = await getCourseById(courseId as string);
                if (!courseMeta) {
                    setCourseInfo(null);
                    setLoading(false);
                    return;
                }

                const courseIdStr = courseId as string;
                const modulesDtos = await getModulesByCourseId(courseIdStr);
                const populatedModules = await Promise.all(
                    modulesDtos.map(async (moduleDto) => {
                        const lessonsDtos = await getLessonsByModuleId(moduleDto.id as string);
                        const lessons: PreviewLesson[] = await Promise.all(
                            lessonsDtos.map(async (lessonDto) => {
                                const serverBlocks = await getBlocksByLesson(lessonDto.id as string, { page: 0, size: 100, sortBy: 'orderIndex', sortDir: 'asc' });
                                const checkpointDraft = readCheckpointAuthoringDraft(String(lessonDto.id));
                                let checkpointOrder = 0;
                                const normalizedBlocks: Block[] = serverBlocks.map((b: any) => {
                                    let parsed: any = b?.content;
                                    if (typeof parsed === 'string') {
                                        try { parsed = JSON.parse(parsed); } catch { parsed = {}; }
                                    }
                                    switch (b.type) {
                                        case 'TITLE':
                                            return { id: b.id, type: 'title', content: parsed?.text || '' } as Block;
                                        case 'HEADING_TEXT':
                                            return { id: b.id, type: 'heading-text', content: { heading: parsed?.heading || '', text: parsed?.text || '' } } as Block;
                                        case 'HEADING_ONLY':
                                            return { id: b.id, type: 'heading-only', content: { heading: parsed?.heading || '' } } as Block;
                                        case 'TEXT':
                                            if (parsed?.subheading) {
                                                return { id: b.id, type: 'subheading-with-paragraph', content: { heading: parsed.subheading, text: parsed.text || '' } } as Block;
                                            }
                                            const textContent = typeof parsed === 'string' ? parsed : (parsed?.text || '');
                                            return { id: b.id, type: 'text', content: textContent } as Block;
                                        case 'TWO_COLUMN_TEXT':
                                            return { id: b.id, type: 'two-column-text', content: { column1: parsed?.column1 || '', column2: parsed?.column2 || '' } } as Block;
                                        case 'THREE_COLUMN_TEXT':
                                            return { id: b.id, type: 'three-column-text', content: { column1: parsed?.column1 || '', column2: parsed?.column2 || '', column3: parsed?.column3 || '' } } as Block;
                                        case 'SUMMARY':
                                            return { id: b.id, type: 'summary', content: { summary: parsed?.text || '' } } as Block;
                                        case 'BANNER_IMAGE': {
                                            const img = parsed?.image || {};
                                            return { id: b.id, type: 'BANNER_IMAGE', content: { image: { url: img.fileId ? `${baseUrl}/api/files/${img.fileId}` : '', altText: img.altText || '', fileId: img.fileId }, caption: parsed?.caption || '' } } as unknown as Block;
                                        }
                                        case 'ANNOUNCEMENT': {
                                            const text = typeof parsed === 'string' ? parsed : (parsed?.text || "");
                                            return {
                                                id: b.id,
                                                type: 'announcement',
                                                content: { text }
                                            } as Block;
                                        }
                                        case 'NOTE':
                                        case 'ANNOUNCEMENT_NOTE': {
                                            const text = typeof parsed === 'string' ? parsed : (parsed?.text || "");
                                            return {
                                                id: b.id,
                                                type: 'callout-note',
                                                content: {
                                                    text,
                                                    icon: parsed?.icon || 'info',
                                                }
                                            } as Block;
                                        }
                                        case 'IMAGE':
                                            return { id: b.id, type: 'image', content: { url: parsed?.fileId ? `${baseUrl}/api/files/${parsed?.fileId}` : '', alt: parsed?.altText || '', fileId: parsed?.fileId } } as Block;
                                        case 'TWO_COLUMN_IMAGE': {
                                            const img1 = parsed?.image1 || {};
                                            const img2 = parsed?.image2 || {};
                                            return { id: b.id, type: 'two-column-image', content: { images: [{ url: img1.fileId ? `${baseUrl}/api/files/${img1.fileId}` : '', alt: img1.altText || '', fileId: img1.fileId }, { url: img2.fileId ? `${baseUrl}/api/files/${img2.fileId}` : '', alt: img2.altText || '', fileId: img2.fileId }] } } as unknown as Block;
                                        }
                                        case 'THREE_COLUMN_IMAGE': {
                                            const img1 = parsed?.image1 || {};
                                            const img2 = parsed?.image2 || {};
                                            const img3 = parsed?.image3 || {};
                                            return { id: b.id, type: 'three-column-image', content: { images: [{ url: img1.fileId ? `${baseUrl}/api/files/${img1.fileId}` : '', alt: img1.altText || '', fileId: img1.fileId }, { url: img2.fileId ? `${baseUrl}/api/files/${img2.fileId}` : '', alt: img2.altText || '', fileId: img2.fileId }, { url: img3.fileId ? `${baseUrl}/api/files/${img3.fileId}` : '', alt: img3.altText || '', fileId: img3.fileId }] } } as unknown as Block;
                                        }
                                        case 'IMAGE_TEXT_BOTTOM': {
                                            const img = parsed?.image || {};
                                            return { id: b.id, type: 'image-text-bottom', content: { image: { url: img.fileId ? `${baseUrl}/api/files/${img.fileId}` : '', alt: img.altText || '', fileId: img.fileId }, text: parsed?.text || '' } } as unknown as Block;
                                        }
                                        case 'TEXT_IMAGE_BOTTOM': {
                                            const img = parsed?.image || {};
                                            return { id: b.id, type: 'text-image-bottom', content: { text: parsed?.text || '', image: { url: img.fileId ? `${baseUrl}/api/files/${img.fileId}` : '', alt: img.altText || '', fileId: img.fileId } } } as unknown as Block;
                                        }
                                        case 'IMAGE_TEXT_RIGHT': {
                                            const img = parsed?.image || {};
                                            return { id: b.id, type: 'image-text-right', content: { image: { url: img.fileId ? `${baseUrl}/api/files/${img.fileId}` : '', alt: img.altText || '', fileId: img.fileId }, text: parsed?.text || '' } } as unknown as Block;
                                        }
                                        case 'TEXT_IMAGE_LEFT': {
                                            const img = parsed?.image || {};
                                            return { id: b.id, type: 'text-image-left', content: { text: parsed?.text || '', image: { url: img.fileId ? `${baseUrl}/api/files/${img.fileId}` : '', alt: img.altText || '', fileId: img.fileId } } } as unknown as Block;
                                        }
                                        case 'VIDEO':
                                            return { id: b.id, type: 'video', content: { url: parsed?.fileId ? `${baseUrl}/api/files/${parsed?.fileId}` : '', title: parsed?.title || '', fileId: parsed?.fileId } } as Block;
                                        case 'TWO_COLUMN_VIDEO': {
                                            const v1 = parsed?.video1 || {};
                                            const v2 = parsed?.video2 || {};
                                            return { id: b.id, type: 'two-column-video', content: { videos: [{ url: v1.fileId ? `${baseUrl}/api/files/${v1.fileId}` : '', title: v1.title || '', fileId: v1.fileId }, { url: v2.fileId ? `${baseUrl}/api/files/${v2.fileId}` : '', title: v2.title || '', fileId: v2.fileId }] } } as unknown as Block;
                                        }
                                        case 'THREE_COLUMN_VIDEO': {
                                            const v1 = parsed?.video1 || {};
                                            const v2 = parsed?.video2 || {};
                                            const v3 = parsed?.video3 || {};
                                            return { id: b.id, type: 'three-column-video', content: { videos: [{ url: v1.fileId ? `${baseUrl}/api/files/${v1.fileId}` : '', title: v1.title || '', fileId: v1.fileId }, { url: v2.fileId ? `${baseUrl}/api/files/${v2.fileId}` : '', title: v2.title || '', fileId: v2.fileId }, { url: v3.fileId ? `${baseUrl}/api/files/${v3.fileId}` : '', title: v3.title || '', fileId: v3.fileId }] } } as unknown as Block;
                                        }
                                        case 'VIDEO_TEXT_BOTTOM': {
                                            const vid = parsed?.video || {};
                                            return { id: b.id, type: 'video-text-bottom', content: { video: { url: vid.fileId ? `${baseUrl}/api/files/${vid.fileId}` : '', title: vid.title || '', fileId: vid.fileId }, text: parsed?.text || '' } } as unknown as Block;
                                        }
                                        case 'TEXT_VIDEO_BOTTOM': {
                                            const vid = parsed?.video || {};
                                            return { id: b.id, type: 'text-video-bottom', content: { text: parsed?.text || '', video: { url: vid.fileId ? `${baseUrl}/api/files/${vid.fileId}` : '', title: vid.title || '', fileId: vid.fileId } } } as unknown as Block;
                                        }
                                        case 'VIDEO_TEXT_RIGHT': {
                                            const vid = parsed?.video || {};
                                            return { id: b.id, type: 'video-text-right', content: { video: { url: vid.fileId ? `${baseUrl}/api/files/${vid.fileId}` : '', title: vid.title || '', fileId: vid.fileId }, text: parsed?.text || '' } } as unknown as Block;
                                        }
                                        case 'TEXT_VIDEO_LEFT': {
                                            const vid = parsed?.video || {};
                                            return { id: b.id, type: 'text-video-left', content: { text: parsed?.text || '', video: { url: vid.fileId ? `${baseUrl}/api/files/${vid.fileId}` : '', title: vid.title || '', fileId: vid.fileId } } } as unknown as Block;
                                        }
                                        case 'QUOTE':
                                            return { id: b.id, type: 'quote', content: { text: parsed?.text || '', author: parsed?.author || '', image: parsed?.image ? { ...parsed.image, url: parsed.image.fileId ? `${baseUrl}/api/files/${parsed.image.fileId}` : (parsed.image.url || '') } : undefined } } as Block;
                                        case 'QUOTE_LARGE_TEXT':
                                            return { id: b.id, type: 'quote-large-text', content: { text: parsed?.text || '', author: parsed?.author || '', image: parsed?.image ? { ...parsed.image, url: parsed.image.fileId ? `${baseUrl}/api/files/${parsed.image.fileId}` : (parsed.image.url || '') } : undefined } } as Block;
                                        case 'QUOTE_BOXED':
                                            return { id: b.id, type: 'quote-boxed', content: { text: parsed?.text || '', author: parsed?.author || '', image: parsed?.image ? { ...parsed.image, url: parsed.image.fileId ? `${baseUrl}/api/files/${parsed.image.fileId}` : (parsed.image.url || '') } : undefined } } as Block;
                                        case 'QUOTE_CAROUSEL': {
                                            const quotes = (parsed?.quotes || []).map((q: any) => ({
                                                text: q.text || '',
                                                author: q.author || '',
                                                image: q.image ? { ...q.image, url: q.image.fileId ? `${baseUrl}/api/files/${q.image.fileId}` : (q.image.url || '') } : undefined
                                            }));
                                            return { id: b.id, type: 'quote-carousel', content: { quotes } } as Block;
                                        }
                                        case 'QUOTE_WITH_IMAGE': {
                                            const avatar = parsed?.avatar || {};
                                            const bgImg = parsed?.backgroundImage || {};
                                            const overlay = parsed?.overlay || {};
                                            return {
                                                id: b.id,
                                                type: 'quote-bg-image',
                                                content: {
                                                    quoteText: parsed?.quoteText || '',
                                                    authorName: parsed?.authorName || '',
                                                    avatar: {
                                                        url: avatar.fileId ? `${baseUrl}/api/files/${avatar.fileId}` : (avatar.url || ''),
                                                        fileId: avatar.fileId,
                                                        altText: avatar.altText || ''
                                                    },
                                                    backgroundImage: {
                                                        url: bgImg.fileId ? `${baseUrl}/api/files/${bgImg.fileId}` : (bgImg.url || ''),
                                                        fileId: bgImg.fileId,
                                                        altText: bgImg.altText || ''
                                                    },
                                                    overlay: {
                                                        type: overlay.type || 'DARK',
                                                        opacity: typeof overlay.opacity === 'number' ? overlay.opacity : 0.5
                                                    }
                                                }
                                            } as Block;
                                        }
                                        case 'QUIZ': {
                                            let questions: any[] = [];
                                            if (Array.isArray(parsed)) {
                                                questions = parsed.map((q: any, idx: number) => ({
                                                    id: q.id || `q-${b.id}-${idx}`,
                                                    question: q.question || '',
                                                    options: q.options || [],
                                                    answer: q.correctAnswer ?? q.answer ?? '',
                                                    quizType: q.quizType || (Array.isArray(q?.answer || q?.correctAnswer) ? 'multiple-choice' : 'single-choice'),
                                                    targetItems: q.targetItems || [],
                                                    draggableItems: q.draggableItems || [],
                                                    answerMappings: q.answerMappings || [],
                                                }));
                                            } else if (parsed && typeof parsed === 'object') {
                                                questions = [{
                                                    id: `q-${b.id}`,
                                                    quizType: parsed?.quizType || 'single-choice',
                                                    question: parsed.question || '',
                                                    options: parsed.options || [],
                                                    answer: parsed.correctAnswer || parsed.answer || '',
                                                    targetItems: parsed.targetItems || [],
                                                    draggableItems: parsed.draggableItems || [],
                                                    answerMappings: parsed.answerMappings || [],
                                                }];
                                            }
                                            return { id: b.id, type: 'quiz', content: questions } as Block;
                                        }
                                        case 'FLASH_CARDS':
                                        case 'FLASHCARD':
                                        case 'FLASH_CARDS_GRID':
                                            return { id: b.id, type: 'flash_cards_grid', content: parsed || {} } as Block;
                                        case 'FLASH_CARDS_STACK':
                                            return { id: b.id, type: 'flash_cards_stack', content: parsed || {} } as Block;
                                        case 'ACCORDION':
                                            return { id: b.id, type: 'accordion', content: Array.isArray(parsed) ? parsed : [] } as Block;
                                        case 'SUBHEADING':
                                        case 'SUBHEADING_ONLY':
                                            return { id: b.id, type: 'subheading', content: { heading: parsed?.subheading || parsed?.heading || '', text: parsed?.text || '' } } as Block;
                                        case 'PARAGRAPH_WITH_SUBHEADING':
                                        case 'TEXT_WITH_SUBHEADING':
                                            return { id: b.id, type: 'subheading-with-paragraph', content: { heading: parsed?.subheading || parsed?.heading || '', text: parsed?.text || '' } } as Block;
                                        case 'TAB':
                                            return { id: b.id, type: 'tabs', content: parsed || {} } as Block;
                                        case 'FOUR_COLUMN_IMAGE':
                                        case 'IMAGE_GRID': {
                                            const img1 = parsed?.image1 || {};
                                            const img2 = parsed?.image2 || {};
                                            const img3 = parsed?.image3 || {};
                                            const img4 = parsed?.image4 || {};
                                            return {
                                                id: b.id,
                                                type: 'four-column-image',
                                                content: {
                                                    images: [
                                                        { url: img1.fileId ? `${baseUrl}/api/files/${img1.fileId}` : '', alt: img1.altText || '', caption: img1.caption || '', fileId: img1.fileId },
                                                        { url: img2.fileId ? `${baseUrl}/api/files/${img2.fileId}` : '', alt: img2.altText || '', caption: img2.caption || '', fileId: img2.fileId },
                                                        { url: img3.fileId ? `${baseUrl}/api/files/${img3.fileId}` : '', alt: img3.altText || '', caption: img3.caption || '', fileId: img3.fileId },
                                                        { url: img4.fileId ? `${baseUrl}/api/files/${img4.fileId}` : '', alt: img4.altText || '', caption: img4.caption || '', fileId: img4.fileId }
                                                    ]
                                                }
                                            } as unknown as Block;
                                        }
                                        case 'IMAGE_CAROUSEL': {
                                            const rawItems = parsed?.items || parsed?.images || [];
                                            const items = rawItems.map((img: any) => ({
                                                url: img.fileId ? `${baseUrl}/api/files/${img.fileId}` : (img.url || ''),
                                                alt: img.altText || img.alt || '',
                                                fileId: img.fileId
                                            }));
                                            return { id: b.id, type: 'image-carousel', content: { items } } as Block;
                                        }
                                        case 'LABELED_GRAPHIC':
                                        case 'LABELED_GRAPHICS': {
                                            const bg = parsed?.backgroundImage || parsed?.image || {};
                                            const markers = (parsed?.markers || []).map((marker: any) => ({
                                                ...marker,
                                                icon: marker.icon || marker.style || 'plus',
                                                media: marker.media ? {
                                                    ...marker.media,
                                                    url: (marker.media.image?.fileId || marker.media.fileId)
                                                        ? `${baseUrl}/api/files/${marker.media.image?.fileId || marker.media.fileId}`
                                                        : (marker.media.image?.url || marker.media.url || ''),
                                                    image: marker.media.image ? {
                                                        ...marker.media.image,
                                                        url: marker.media.image.fileId ? `${baseUrl}/api/files/${marker.media.image.fileId}` : (marker.media.image.url || '')
                                                    } : undefined
                                                } : null
                                            }));
                                            return {
                                                id: b.id,
                                                type: 'labeled-graphics',
                                                content: {
                                                    backgroundImage: {
                                                        url: bg.fileId ? `${baseUrl}/api/files/${bg.fileId}` : (bg.url || ''),
                                                        altText: bg.altText || '',
                                                        fileId: bg.fileId
                                                    },
                                                    markers
                                                }
                                            } as Block;
                                        }
                                        case 'TIMELINE':
                                        case 'TIMELINE_VIEW': {
                                            const items = (parsed?.items || (Array.isArray(parsed) ? parsed : [])).map((it: any) => ({
                                                ...it,
                                                media: it.media ? {
                                                    ...it.media,
                                                    url: it.media.fileId ? `${baseUrl}/api/files/${it.media.fileId}` : (it.media.url || '')
                                                } : null
                                            }));
                                            return { id: b.id, type: 'timeline', content: items } as Block;
                                        }
                                        case 'PROCESS': {
                                            let processItems: any[] = [];
                                            if (Array.isArray(parsed)) {
                                                processItems = parsed;
                                            } else if (parsed && typeof parsed === 'object') {
                                                // Handle legacy structure
                                                const intro = parsed.introduction || { title: "Introduction", text: "", isHidden: false, type: 'intro' };
                                                const summary = parsed.summary || { title: "Summary", text: "", isHidden: false, type: 'summary' };
                                                const steps = (parsed.steps || []).map((s: any) => ({ ...s, type: 'step' }));

                                                processItems = [
                                                    { ...intro, type: 'intro', id: 'intro', orderIndex: 1 },
                                                    ...steps.map((s: any, i: number) => ({ ...s, orderIndex: i + 2 })),
                                                    { ...summary, type: 'summary', id: 'summary', orderIndex: steps.length + 2 }
                                                ];
                                            }

                                            const normalizedItems = processItems.map((item: any) => ({
                                                ...item,
                                                media: item.media ? {
                                                    ...item.media,
                                                    url: item.media.fileId ? `${baseUrl}/api/files/${item.media.fileId}` : (item.media.url || '')
                                                } : null
                                            }));

                                            return {
                                                id: b.id,
                                                type: 'process',
                                                content: normalizedItems,
                                            } as Block;
                                        }
                                        case 'SECTION_BREAK':
                                            return { id: b.id, type: 'section-break', content: {} } as Block;
                                        case 'STEP_MARKER':
                                            return { id: b.id, type: 'step-marker', content: {} } as Block;
                                        case 'SPACING':
                                            return { id: b.id, type: 'spacing', content: normalizeSpacingContent(parsed) } as Block;
                                        case 'CHECKPOINT': {
                                            const normalizedCheckpoint = normalizeCheckpointContent(parsed);
                                            const currentCheckpointOrder = checkpointOrder;
                                            checkpointOrder += 1;
                                            return {
                                                id: b.id,
                                                type: 'checkpoint',
                                                content: {
                                                    ...parsed,
                                                    ...normalizedCheckpoint,
                                                    hintText:
                                                        normalizedCheckpoint.hintText ||
                                                        checkpointDraft[String(b.id)]?.hintText ||
                                                        checkpointDraft[`order:${Number(b.orderIndex ?? 1) - 1}`]?.hintText ||
                                                        checkpointDraft[`checkpoint-order:${currentCheckpointOrder}`]?.hintText ||
                                                        "",
                                                },
                                            } as Block;
                                        }
                                        case 'BAR_CHART':
                                            return {
                                                id: b.id,
                                                type: 'bar-chart',
                                                content: normalizeChartContent(parsed),
                                            } as Block;
                                        case 'LINE_CHART':
                                        case 'TREND_CHAT':
                                            return {
                                                id: b.id,
                                                type: 'line-chart',
                                                content: normalizeChartContent(parsed),
                                            } as Block;
                                        case 'PIE_CHART':
                                        case 'DISTRIBUTION_CHAT':
                                            return {
                                                id: b.id,
                                                type: 'pie-chart',
                                                content: normalizeChartContent(parsed),
                                            } as Block;
                                        case 'BULLETED_LIST':
                                        case 'NUMBERED_LIST':
                                        case 'CHECKBOX_LIST':
                                        case 'LIST': {
                                            const listItems = Array.isArray(parsed?.items) ? parsed.items : (Array.isArray(parsed) ? parsed : []);
                                            const normalizedListType = String(parsed?.listType || parsed?.style || '').toLowerCase();
                                            const blockType =
                                                b.type === 'CHECKBOX_LIST' || normalizedListType === 'checkbox'
                                                    ? 'checkbox-list'
                                                    : b.type === 'NUMBERED_LIST' || normalizedListType === 'number' || normalizedListType === 'numbered'
                                                        ? 'number-list'
                                                        : b.type === 'BULLETED_LIST' || normalizedListType === 'bullet' || normalizedListType === 'bulleted'
                                                            ? 'bulleted-list'
                                                            : 'bulleted-list';
                                            return {
                                                id: b.id,
                                                type: blockType,
                                                content: {
                                                    listType: normalizedListType || (b.type === 'NUMBERED_LIST' ? 'number' : (b.type === 'CHECKBOX_LIST' ? 'checkbox' : 'bullet')),
                                                    items: listItems.map((it: any) => {
                                                        if (typeof it === 'string') return it;
                                                        return String(it?.text ?? it?.listItem ?? it?.content ?? '');
                                                    }).filter((item: string) => item.trim().length > 0),
                                                },
                                            } as Block;
                                        }

                                        case 'ACTION_BUTTON':
                                            return {
                                                id: b.id,
                                                type: 'ACTION_BUTTON',
                                                content: {
                                                    buttonText: parsed?.buttonText || "",
                                                    supportingText: parsed?.supportingText || "",
                                                    actionType: parsed?.actionType || "WEB_LINK",
                                                    destination: parsed?.destination || "",
                                                }
                                            } as Block;
                                        case 'ACTION_BUTTON_GROUP':
                                            return {
                                                id: b.id,
                                                type: 'ACTION_BUTTON_GROUP',
                                                content: {
                                                    buttons: Array.isArray(parsed?.buttons) ? parsed.buttons : (Array.isArray(parsed?.items) ? parsed.items : [])
                                                }
                                            } as Block;
                                        case 'CODE_EXAMPLE':
                                            return {
                                                id: b.id,
                                                type: 'CODE_EXAMPLE',
                                                content: {
                                                    code: parsed?.code || "",
                                                    supportingText: parsed?.supportingText || ""
                                                }
                                            } as Block;
                                        case 'AUDIO_PLAYER':
                                            return { 
                                                id: b.id, 
                                                type: 'AUDIO_PLAYER', 
                                                content: { 
                                                    url: parsed?.fileId ? `${baseUrl}/api/files/${parsed?.fileId}` : (parsed?.url || ''), 
                                                    fileId: parsed?.fileId,
                                                    title: parsed?.title || '',
                                                    caption: parsed?.caption || ''
                                                } 
                                            } as Block;
                                        case 'EMBED':
                                            return {
                                                id: b.id,
                                                type: 'EMBED',
                                                content: {
                                                    originalUrl: parsed?.originalUrl || '',
                                                    embedUrl: parsed?.embedUrl || '',
                                                    input: parsed?.input || '',
                                                    title: parsed?.title || '',
                                                    description: parsed?.description || '',
                                                    thumbnail: parsed?.thumbnail || '',
                                                    provider: parsed?.provider || '',
                                                    providerUrl: parsed?.providerUrl || '',
                                                    favicon: parsed?.favicon || '',
                                                    showMetaData: parsed?.showMetaData ?? true,
                                                }
                                            } as Block;
                                        case 'RESOURCE_FILE':
                                            return { 
                                                id: b.id, 
                                                type: 'RESOURCE_FILE', 
                                                content: parsed || {} 
                                            } as Block;
                                        case 'SORT_AND_LEARN':
                                            return {
                                                id: b.id,
                                                type: 'SORT_AND_LEARN',
                                                content: parsed || {}
                                            } as Block;
                                        case 'TABLE':
                                        case 'table':
                                            return {
                                                id: b.id,
                                                type: 'TABLE',
                                                content: parsed || {}
                                            } as Block;

                                        default:
                                            return { id: b.id, type: 'text', content: '' } as Block;
                                    }
                                });
                                const lesson: PreviewLesson = { id: lessonDto.id, moduleId: lessonDto.moduleId, title: lessonDto.title || '', blocks: normalizedBlocks } as any;
                                return lesson;
                            })
                        );
                        return { id: moduleDto.id, title: moduleDto.title, courseId: moduleDto.courseId, lessons } as PreviewModule;
                    })
                );

                const course: Course = { id: courseMeta.id, title: courseMeta.title || '', description: (courseMeta as any).description } as any;
                setCourseInfo({ course, modules: populatedModules });

                // Hydrate media previews where only fileId is present
                // (async () => {
                //     try {
                //         const updatedModules: PreviewModule[] = await Promise.all(populatedModules.map(async (mod) => {
                //             const updatedLessons = await Promise.all(mod.lessons.map(async (les) => {
                //                 const updatedBlocks = [...les.blocks];
                //                 let changed = false;
                //                 for (let i = 0; i < updatedBlocks.length; i++) {
                //                     const blk: any = updatedBlocks[i];
                //                     if (blk.type === 'image') {
                //                         const fid = blk?.content?.fileId;
                //                         if (fid && !blk?.content?.url) {
                //                             try {
                //                                 setLoadingIds(prev => new Set(prev).add(blk.id));
                //                                 const obj = await getFileObjectUrl(String(fid));
                //                                 blk.content = { ...(blk.content || {}), url: obj };
                //                                 changed = true;
                //                             } catch { } finally {
                //                                 setLoadingIds(prev => {
                //                                     const next = new Set(prev);
                //                                     next.delete(blk.id);
                //                                     return next;
                //                                 });
                //                             }
                //                         }
                //                     }
                //                     if (blk.type === 'video') {
                //                         const fid = blk?.content?.fileId;
                //                         if (fid && !blk?.content?.url) {
                //                             try {
                //                                 setLoadingIds(prev => new Set(prev).add(blk.id));
                //                                 const obj = await getFileObjectUrl(String(fid));
                //                                 blk.content = { ...(blk.content || {}), url: obj };
                //                                 changed = true;
                //                             } catch { } finally {
                //                                 setLoadingIds(prev => {
                //                                     const next = new Set(prev);
                //                                     next.delete(blk.id);
                //                                     return next;
                //                                 });
                //                             }
                //                         }
                //                     }
                //                      // Two/Three column video blocks
                //             if (blk.type === 'two-column-video' || blk.type === 'three-column-video') {
                //                 const vids = blk?.content?.videos || [];
                //                 for (let j = 0; j < vids.length; j++) {
                //                     const it = vids[j];
                //                     if (it?.fileId && !it?.url) {
                //                         try {
                //                             setLoadingIds(prev => new Set(prev).add(blk.id));
                //                             const obj = await getFileObjectUrl(String(it.fileId));
                //                             vids[j] = { ...it, url: obj };
                //                             changed = true;
                //                         } catch { } finally {
                //                             setLoadingIds(prev => {
                //                                 const next = new Set(prev);
                //                                 next.delete(blk.id);
                //                                 return next;
                //                             });
                //                         }
                //                     }
                //                 }
                //                 if (vids.length > 0) blk.content = { ...(blk.content || {}), videos: vids };
                //             }
                //             // Video + Text combination blocks
                //             if (blk.type === 'video-text-bottom' || blk.type === 'text-video-bottom' || blk.type === 'video-text-right' || blk.type === 'text-video-left') {
                //                 const vid = blk?.content?.video;
                //                 if (vid?.fileId && !vid?.url) {
                //                     try {
                //                         setLoadingIds(prev => new Set(prev).add(blk.id));
                //                         const obj = await getFileObjectUrl(String(vid.fileId));
                //                         blk.content = { ...(blk.content || {}), video: { ...vid, url: obj } };
                //                         changed = true;
                //                     } catch { } finally {
                //                         setLoadingIds(prev => {
                //                             const next = new Set(prev);
                //                             next.delete(blk.id);
                //                             return next;
                //                         });
                //                     }
                //                 }
                //             }

                //             // Two/Three column image blocks
                //             if (blk.type === 'two-column-image' || blk.type === 'three-column-image') {
                //                 const imgs = blk?.content?.images || [];
                //                 for (let j = 0; j < imgs.length; j++) {
                //                     const it = imgs[j];
                //                     if (it?.fileId && !it?.url) {
                //                         try {
                //                             setLoadingIds(prev => new Set(prev).add(blk.id));
                //                             const obj = await getFileObjectUrl(String(it.fileId));
                //                             imgs[j] = { ...it, url: obj };
                //                             changed = true;
                //                         } catch { } finally {
                //                             setLoadingIds(prev => {
                //                                 const next = new Set(prev);
                //                                 next.delete(blk.id);
                //                                 return next;
                //                             });
                //                         }
                //                     }
                //                 }
                //                 if (imgs.length > 0) {
                //                     blk.content = { ...(blk.content || {}), images: imgs };
                //                 }
                //             }

                //             // Image + Text combination blocks
                //             if (blk.type === 'image-text-bottom' || blk.type === 'text-image-bottom' ||
                //                 blk.type === 'image-text-right' || blk.type === 'text-image-left') {
                //                 const img = blk?.content?.image;
                //                 if (img?.fileId && !img?.url) {
                //                     try {
                //                         setLoadingIds(prev => new Set(prev).add(blk.id));
                //                         const obj = await getFileObjectUrl(String(img.fileId));
                //                         blk.content = { ...(blk.content || {}), image: { ...img, url: obj } };
                //                         changed = true;
                //                     } catch { } finally {
                //                         setLoadingIds(prev => {
                //                             const next = new Set(prev);
                //                             next.delete(blk.id);
                //                             return next;
                //                         });
                //                     }
                //                 }
                //             }
                //                 }
                //                 return changed ? { ...les, blocks: updatedBlocks } : les;
                //             }));
                //             return { ...mod, lessons: updatedLessons };
                //         }));
                //         setCourseInfo({ course, modules: updatedModules });
                //     } catch { }
                // })();
            } catch (err) {
                console.error('Failed to load course preview data', err);
            }
            setLoading(false);
        }
    }, [courseId]);

    useEffect(() => {
        fetchCourseData();
    }, [fetchCourseData]);

    useEffect(() => {
        if (typeof courseId !== 'string') return;
        setCompletedBlocks(new Set());
        setPassedCheckpoints(new Set());
        setProgressRestored(false);
    }, [courseId]);

    useEffect(() => {
        if (typeof courseId !== 'string' || !courseInfo?.course?.id || courseInfo.course.id !== courseId) return;
        if (!shouldPersistCheckpointProgressForModules(courseInfo.modules)) {
            setProgressRestored(true);
            return;
        }
        const p = readCheckpointPersisted(getCourseCheckpointStorageKey(courseId));
        if (p) {
            setCompletedBlocks(new Set(p.completedBlockIds));
            setPassedCheckpoints(new Set(p.passedCheckpointIds));
        }
        setProgressRestored(true);
    }, [courseId, courseInfo?.course?.id]);

    useEffect(() => {
        if (typeof courseId !== 'string') return;
        if (!progressRestored) return;
        if (!courseInfo?.course?.id || courseInfo.course.id !== courseId) return;
        if (!shouldPersistCheckpointProgressForModules(courseInfo.modules)) return;
        writeCheckpointPersisted(getCourseCheckpointStorageKey(courseId), {
            completedBlockIds: [...completedBlocks],
            passedCheckpointIds: [...passedCheckpoints],
        });
    }, [progressRestored, completedBlocks, passedCheckpoints, courseId, courseInfo?.course?.id]);

    // Track active lesson by URL hash for sidepanel highlighting
    const [activeHash, setActiveHash] = useState<string>('');
    useEffect(() => {
        const update = () => setActiveHash(window.location.hash);
        update();
        window.addEventListener('hashchange', update);
        return () => window.removeEventListener('hashchange', update);
    }, []);

    const selectedModuleTitle = (() => {
        if (!courseInfo) return '';
        const hash = activeHash;
        if (hash.startsWith('#module-')) {
            const moduleId = hash.replace('#module-', '');
            return courseInfo.modules.find(m => m.id === moduleId)?.title || courseInfo.modules[0]?.title || '';
        }
        if (hash.startsWith('#lesson-')) {
            const lessonId = hash.replace('#lesson-', '');
            for (const m of courseInfo.modules) {
                if (m.lessons.some(l => l.id === lessonId)) return m.title;
            }
        }
        return courseInfo.modules[0]?.title || '';
    })();

    const selectedLessonTitle = (() => {
        if (!courseInfo) return '';
        const hash = activeHash;
        if (hash.startsWith('#lesson-')) {
            const lessonId = hash.replace('#lesson-', '');
            for (const m of courseInfo.modules) {
                const les = m.lessons.find(l => l.id === lessonId);
                if (les) return les.title;
            }
        }
        return '';
    })();

    if (loading) {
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

    if (!courseInfo) {
        return (
            <div className="flex h-screen items-center justify-center text-center">
                <div>
                    <h1 className="text-2xl font-bold">Course Not Found</h1>
                    <p className="text-muted-foreground">This course could not be found.</p>
                    <Button asChild variant="outline" className="mt-4">
                        <Link href="/courses">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Courses
                        </Link>
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-background w-full pb-24 overflow-x-hidden">
            <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-sm print:hidden">
                <div className="flex-1 p-4 flex items-start">
                    <nav className="text-sm text-muted-foreground flex flex-wrap items-center gap-2 w-full min-w-0">
                        <Link href={`/courses/${courseInfo.course.id}`} className="hover:underline text-foreground">Course</Link>
                        <span>›</span>
                        <a
                            href={courseInfo.modules.length ? `#module-${courseInfo.modules.find(m => m.title === selectedModuleTitle)?.id || courseInfo.modules[0].id}` : '#'}
                            className="hover:underline break-words"
                        >
                            {selectedModuleTitle || 'Module'}
                        </a>
                        {selectedLessonTitle && <>
                            <span>›</span>
                            <a
                                href={`#lesson-${courseInfo.modules.flatMap(m => m.lessons).find(l => l.title === selectedLessonTitle)?.id || ''}`}
                                className="hover:underline break-words"
                            >
                                {selectedLessonTitle}
                            </a>
                        </>}
                    </nav>
                </div>
                <div className="p-4 flex flex-wrap md:flex-wrap lg:flex-nowrap xl:flex-nowrap justify-between gap-3">
                    <Button asChild variant="outline" size="sm" className="px-3 py-2 text-sm" aria-label="Back to Course Details">
                        <Link href={`/courses/${courseInfo.course.id}`}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back to Course Details
                        </Link>
                    </Button>
                    <Button
                        size="sm"
                        disabled={isExporting}
                        onClick={() => {
                            setIsExporting(true);
                            router.push(`/courses/export/${courseInfo.course.id}`);
                        }}
                    >
                        {isExporting ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <Download className="mr-2 h-4 w-4" />
                        )}
                        {isExporting ? 'Exporting ...' : 'Export'}
                    </Button>
                </div>
            </header>
            <div className="w-full px-2 sm:px-4 flex flex-col xl:flex-row gap-8">
                <aside className="hidden xl:block w-80 py-8 print:hidden">
                    <div className="space-y-4">
                        <div className='px-2'>
                            <h2 className="text-lg font-semibold text-muted-foreground tracking-wider uppercase">{courseInfo.course.title}</h2>
                            <p className="text-sm text-muted-foreground mt-2 mb-3">{selectedModuleTitle}</p>
                            <hr />
                        </div>
                        <div className="border border-muted rounded-md overflow-hidden">
                            <div className="bg-muted px-2 py-3 text-base font-semibold border-b">Course Content</div>
                            <div className="p-0">
                                <Accordion type="multiple" defaultValue={courseInfo.modules.map(m => m.id)} className="w-full">
                                    {courseInfo.modules.map((module, moduleIndex) => (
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
                                const lessonsFlat = courseInfo.modules.flatMap(m => m.lessons.map(l => l.id));
                                const total = lessonsFlat.length || 1;
                                const idx = activeHash.startsWith('#lesson-') ? Math.max(0, lessonsFlat.findIndex(id => id === activeHash.replace('#lesson-', ''))) : 0;
                                const percent = Math.min(100, Math.max(0, Math.round(((idx + 1) / total) * 100)));
                                return (
                                    <div className="mt-4 rounded-md bg-slate-800 text-white p-4">
                                        <div className="text-sm mb-2">Progress</div>
                                        <div className="h-2 w-full rounded bg-slate-600 overflow-hidden">
                                            <div className="h-2 rounded bg-emerald-500" style={{ width: `${percent}%` }} />
                                        </div>
                                        <div className="text-xs mt-2">Lesson {idx + 1} of {total} ({percent}%)</div>
                                    </div>
                                );
                            })()}
                        </div>
                    </div>
                </aside>
                <main className={`flex-1 min-w-0 py-4 pb-12 px-4 md:px-8 ${styles.main}`}>
                    <div className="max-w-5xl mx-auto w-full">
                        <div className="mb-6">
                            <h1 className="text-2xl font-bold tracking-tight mb-2 underline">{courseInfo.course.title}</h1>
                            <p className="text-base text-muted-foreground">{courseInfo.course.description}</p>
                        </div>

                        {courseInfo.modules.map((module, moduleIndex) => (
                            <section key={module.id} id={`module-${module.id}`} className="mb-16 scroll-mt-32">
                                <h2 className="text-xl font-semibold border-b-2 pb-2 mb-6" style={{ borderColor: '#3498db' }}>Module {moduleIndex + 1}: {module.title}</h2>
                                {module.lessons.map((lesson, lessonIndex) => (
                                    <article key={lesson.id} id={`lesson-${lesson.id}`} className="mb-8 ms-0 scroll-mt-32">
                                        <h3 className="text-lg font-semibold border-b-2 pb-2 mb-4" style={{ borderColor: '#3498db' }}>Lesson {lessonIndex + 1}: {lesson.title}</h3>
                                        {lesson.blocks
                                            .filter((_, idx, allBlocks) => {
                                                // Strict checkpoint boundary: render up to first unpassed checkpoint (inclusive).
                                                const firstUnpassed = allBlocks.findIndex(
                                                    (b) => b.type === "checkpoint" && !passedCheckpoints.has(b.id)
                                                );
                                                return firstUnpassed < 0 || idx <= firstUnpassed;
                                            })
                                            .map((block) => {
                                                const globalIndex = lesson.blocks.findIndex((b) => b.id === block.id);
                                                const checkpointEnabled = isCheckpointButtonEnabled(
                                                    block,
                                                    lesson.blocks,
                                                    completedBlocks
                                                );

                                                if (block.type === "title") return null;

                                                return (
                                                    <BlockRenderer
                                                        key={block.id}
                                                        block={block}
                                                        loadingIds={loadingIds}
                                                        stepNumber={lesson.blocks.slice(0, globalIndex + 1).filter((b) => b.type === "step-marker").length}
                                                        onMarkComplete={(id) => setCompletedBlocks((prev) => new Set(prev).add(id))}
                                                        checkpointEnabled={checkpointEnabled}
                                                        onCheckpointContinue={(id) => {
                                                            if (!checkpointEnabled) return;
                                                            setPassedCheckpoints((prev) => new Set(prev).add(id));
                                                        }}
                                                    />
                                                );
                                            })}
                                    </article>
                                ))}
                            </section>
                        ))}

                        {/* Sticky Footer Navigation inside content column */}
                        {(() => {
                            const lessonsFlat = courseInfo.modules.flatMap((m, mi) => m.lessons.map((l, li) => ({ id: l.id, moduleIndex: mi, lessonIndex: li })));
                            const currentIdx = (() => {
                                if (activeHash.startsWith('#lesson-')) {
                                    const lid = activeHash.replace('#lesson-', '');
                                    return Math.max(0, lessonsFlat.findIndex(x => x.id === lid));
                                }
                                return 0;
                            })();
                            const prev = currentIdx > 0 ? lessonsFlat[currentIdx - 1] : null;
                            const next = currentIdx < lessonsFlat.length - 1 ? lessonsFlat[currentIdx + 1] : null;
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

