"use client";

import { useState, useCallback, useEffect } from "react";
import { 
  getTemplateLessonById, 
  getTemplateBlocksByLesson 
} from "@/features/templates/api/template-lessons.api";
import { Block, Lesson, Course, Module } from "@/types/course";
import { normalizeChartContent } from "@/features/editor/components/blocks/chart/chartUtils";
import { normalizeCheckpointContent } from "@/lib/checkpointUtils";
import { normalizeSpacingContent } from "@/lib/spacingUtils";

const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

export interface LessonInfo {
  lesson: Lesson;
  module: Module;
  course: Course;
}

export function useLessonPreview(lessonId: string | string[] | undefined) {
  const [lessonInfo, setLessonInfo] = useState<LessonInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const normalizeBlocks = (serverBlocks: any[]): Block[] => {
    return serverBlocks.map((b: any) => {
      let rawData = b?.contentJson || b?.content;
      let parsed: any = {};
      if (typeof rawData === 'string') {
        try {
          parsed = JSON.parse(rawData);
          if (typeof parsed === 'string') {
            parsed = JSON.parse(parsed);
          }
        } catch {
          parsed = {};
        }
      } else if (rawData && typeof rawData === 'object') {
        parsed = rawData;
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
          return { id: b.id, type: 'announcement', content: { text } } as Block;
        }
        case 'NOTE': {
          const text = typeof parsed === 'string' ? parsed : (parsed?.text || "");
          return { id: b.id, type: 'callout-note', content: { text, icon: parsed?.icon || 'info' } } as Block;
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
          return { id: b.id, type: 'subheading', content: { heading: parsed?.subheading || parsed?.heading || '', text: parsed?.text || '' } } as Block;
        case 'PARAGRAPH_WITH_SUBHEADING':
          return { id: b.id, type: 'subheading-with-paragraph', content: { heading: parsed?.subheading || parsed?.heading || '', text: parsed?.text || '' } } as Block;
        case 'TAB':
        case 'TABS':
          return { id: b.id, type: 'tabs', content: parsed || {} } as Block;
        case 'FOUR_COLUMN_IMAGE': {
          const img1 = parsed?.image1 || {};
          const img2 = parsed?.image2 || {};
          const img3 = parsed?.image3 || {};
          const img4 = parsed?.image4 || {};
          return {
            id: b.id,
            type: 'four-column-image',
            content: {
              images: [
                { url: img1.fileId ? `${baseUrl}/api/files/${img1.fileId}` : '', alt: img1.altText || '', fileId: img1.fileId },
                { url: img2.fileId ? `${baseUrl}/api/files/${img2.fileId}` : '', alt: img2.altText || '', fileId: img2.fileId },
                { url: img3.fileId ? `${baseUrl}/api/files/${img3.fileId}` : '', alt: img3.altText || '', fileId: img3.fileId },
                { url: img4.fileId ? `${baseUrl}/api/files/${img4.fileId}` : '', alt: img4.altText || '', fileId: img4.fileId }
              ]
            }
          } as unknown as Block;
        }
        case 'IMAGE_CAROUSEL': {
          const images = (parsed?.images || []).map((img: any) => ({
            url: img.fileId ? `${baseUrl}/api/files/${img.fileId}` : (img.url || ''),
            alt: img.altText || img.alt || '',
            fileId: img.fileId
          }));
          return { id: b.id, type: 'image-carousel', content: { images } } as Block;
        }
        case "INTERACTIVE_IMAGE": {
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
            type: 'interactive-image',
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
        case 'TIMELINE': {
          const items = (parsed?.items || (Array.isArray(parsed) ? parsed : [])).map((it: any) => ({
            ...it,
            media: it.media ? {
              ...it.media,
              url: it.media.fileId ? `${baseUrl}/api/files/${it.media.fileId}` : (it.media.url || '')
            } : null
          }));
          return { id: b.id, type: 'timeline', content: items } as Block;
        }
        case 'STEP_FLOW': {
          let processItems: any[] = [];
          if (Array.isArray(parsed)) {
            processItems = parsed;
          } else if (parsed && typeof parsed === 'object') {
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
          return { id: b.id, type: 'STEP_FLOW', content: normalizedItems } as Block;
        }
        case 'BAR_CHART':
          return { id: b.id, type: 'bar-chart', content: normalizeChartContent(parsed) } as Block;
        case 'LINE_CHART':
          return { id: b.id, type: 'line-chart', content: normalizeChartContent(parsed) } as Block;
        case 'PIE_CHART':
          return { id: b.id, type: 'pie-chart', content: normalizeChartContent(parsed) } as Block;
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
        case 'SECTION_BREAK':
          return { id: b.id, type: 'section-break', content: {} } as Block;
        case 'STEP_MARKER':
          return { id: b.id, type: 'step-marker', content: {} } as Block;
        case 'SPACING':
          return { id: b.id, type: 'spacing', content: normalizeSpacingContent(parsed) } as Block;
        case 'CHECKPOINT':
          return { id: b.id, type: 'checkpoint', content: { ...parsed, ...normalizeCheckpointContent(parsed) } } as Block;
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
            content: { code: parsed?.code || "", supportingText: parsed?.supportingText || "" }
          } as Block;
        case 'SORT_AND_LEARN':
          return { id: b.id, type: 'SORT_AND_LEARN', content: parsed || {} } as Block;
        case 'TABLE':
        case 'table':
          return { id: b.id, type: 'TABLE', content: parsed || {} } as Block;
        default:
          return { id: b.id, type: 'text', content: '' } as Block;
      }
    });
  };

  const fetchLessonData = useCallback(async () => {
    if (typeof lessonId === 'string') {
      setLoading(true);
      setError(null);
      try {
        const meta = await getTemplateLessonById(lessonId);
        const serverBlocks = await getTemplateBlocksByLesson(lessonId, { page: 0, size: 100 });
        const normalizedBlocks = normalizeBlocks(serverBlocks);

        const lesson: Lesson = { 
          id: lessonId, 
          moduleId: meta?.moduleId || 'unknown', 
          title: meta?.title || '', 
          blocks: normalizedBlocks 
        } as any;
        const module = { 
          id: meta?.moduleId || 'unknown', 
          courseId: meta?.courseId || 'unknown', 
          title: '', 
          lessons: [] 
        } as any;
        const course = { 
          id: meta?.courseId || 'unknown', 
          title: '' 
        } as any as Course;

        setLessonInfo({ lesson, module, course });
      } catch (err) {
        console.error('Failed to load preview data', err);
        setError(err instanceof Error ? err : new Error('Failed to load preview data'));
      } finally {
        setLoading(false);
      }
    }
  }, [lessonId]);

  useEffect(() => {
    fetchLessonData();
  }, [fetchLessonData]);

  return { lessonInfo, loading, error };
}
