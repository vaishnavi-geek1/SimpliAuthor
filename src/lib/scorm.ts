
import JSZip from 'jszip';
import { getById, getModulesByCourse, getLessonsByModule } from './db';
import type { Course, Module, Lesson, Block, QuizQuestion } from '@/types/course';

function sanitizeForIdentifier(text: string): string {
    return text.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();
}

function generateManifest(course: Course, modules: (Module & { lessons: Lesson[] })[]): string {
    const courseIdentifier = sanitizeForIdentifier(course.title);
    
    const lessonItems = modules.flatMap(module => 
        module.lessons.map(lesson => {
            const lessonIdentifier = sanitizeForIdentifier(lesson.title);
            return `
        <item identifier="${lessonIdentifier}_item" identifierref="${lessonIdentifier}_resource">
          <title>${lesson.title}</title>
        </item>
      `;
        })
    ).join('');

    const lessonResources = modules.flatMap(module => 
        module.lessons.map(lesson => {
            const lessonIdentifier = sanitizeForIdentifier(lesson.title);
            const files = [`${lessonIdentifier}.html`];
            // In a real scenario, you'd scan the lesson content for images/videos and add them here.
            // For now, we are just including the HTML file.
            const fileElements = files.map(file => `<file href="${file}" />`).join('\n          ');

            return `
      <resource identifier="${lessonIdentifier}_resource" type="webcontent" adlcp:scormtype="sco" href="${lessonIdentifier}.html">
          ${fileElements}
      </resource>
    `;
        })
    ).join('');

    return `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="${courseIdentifier}" version="1.3" 
          xmlns="http://www.imsglobal.org/xsd/imscp_v1p1"
          xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_v1p3"
          xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
          xsi:schemaLocation="http://www.imsglobal.org/xsd/imscp_v1p1 imscp_v1p1.xsd http://www.adlnet.org/xsd/adlcp_v1p3 adlcp_v1p3.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
  </metadata>
  <organizations default="default_org">
    <organization identifier="default_org">
      <title>${course.title}</title>
      ${lessonItems}
    </organization>
  </organizations>
  <resources>
    ${lessonResources}
  </resources>
</manifest>
  `;
}

function generateLessonHtml(lesson: Lesson): string {
    const content = lesson.blocks.map(block => {
        switch (block.type) {
            case 'title':
                return `<h1>${block.content}</h1>`;
            case 'text':
                return `<p>${block.content}</p>`;
            case 'heading-text':
                return `<h2>${block.content.heading}</h2><p>${block.content.text}</p>`;
            case 'quote':
                return `<blockquote><p>${block.content.text}</p><footer>- ${block.content.author}</footer></blockquote>`;
            case 'two-column-text':
                return `<div style="display: flex; gap: 2em;"><div style="flex: 1;">${block.content.column1}</div><div style="flex: 1;">${block.content.column2}</div></div>`;
            case 'three-column-text':
                return `<div style="display: flex; gap: 2em;"><div style="flex: 1;">${block.content.column1}</div><div style="flex: 1;">${block.content.column2}</div><div style="flex: 1;">${block.content.column3}</div></div>`;
            case 'summary':
                return `<div><h3>Summary</h3><p><em>${block.content.summary}</em></p></div>`;
            case 'image':
                return `<img src="${block.content.url}" alt="${block.content.alt}" style="max-width: 100%; height: auto;" />`;
            case 'two-column-image':
                const twoImages = (block.content.images as any[]).map(img => `<div style="flex: 1;"><img src="${img.url}" alt="${img.alt}" style="max-width: 100%; height: auto;" /></div>`).join('');
                return `<div style="display: flex; gap: 1em;">${twoImages}</div>`;
            case 'three-column-image':
                const threeImages = (block.content.images as any[]).map(img => `<div style="flex: 1;"><img src="${img.url}" alt="${img.alt}" style="max-width: 100%; height: auto;" /></div>`).join('');
                return `<div style="display: flex; gap: 1em;">${threeImages}</div>`;
            case 'image-text-bottom':
                return `<div><img src="${block.content.image.url}" alt="${block.content.image.alt}" style="max-width: 100%; height: auto;" /><p>${block.content.text}</p></div>`;
            case 'text-image-bottom':
                return `<div><p>${block.content.text}</p><img src="${block.content.image.url}" alt="${block.content.image.alt}" style="max-width: 100%; height: auto;" /></div>`;
            case 'image-text-right':
                 return `<div style="display: flex; gap: 1em; align-items: center;"><div style="flex: 1;"><img src="${block.content.image.url}" alt="${block.content.image.alt}" style="max-width: 100%; height: auto;" /></div><div style="flex: 1;"><p>${block.content.text}</p></div></div>`;
            case 'text-image-left':
                 return `<div style="display: flex; gap: 1em; align-items: center;"><div style="flex: 1;"><p>${block.content.text}</p></div><div style="flex: 1;"><img src="${block.content.image.url}" alt="${block.content.image.alt}" style="max-width: 100%; height: auto;" /></div></div>`;
            case 'video':
                 if(block.content.url) {
                    return `<video controls src="${block.content.url}" style="max-width: 100%;"></video>`;
                 }
                 return '';
            case 'two-column-video':
                const twoVideos = (block.content.videos as any[]).map(vid => `<div style="flex: 1;"><video controls src="${vid.url}" style="max-width: 100%;"></video></div>`).join('');
                return `<div style="display: flex; gap: 1em;">${twoVideos}</div>`;
            case 'three-column-video':
                const threeVideos = (block.content.videos as any[]).map(vid => `<div style="flex: 1;"><video controls src="${vid.url}" style="max-width: 100%;"></video></div>`).join('');
                return `<div style="display: flex; gap: 1em;">${threeVideos}</div>`;
            case 'video-text-bottom':
                return `<div><video controls src="${block.content.video.url}" style="max-width: 100%;"></video><p>${block.content.text}</p></div>`;
            case 'text-video-bottom':
                return `<div><p>${block.content.text}</p><video controls src="${block.content.video.url}" style="max-width: 100%;"></video></div>`;
            case 'video-text-right':
                    return `<div style="display: flex; gap: 1em; align-items: center;"><div style="flex: 1;"><video controls src="${block.content.video.url}" style="max-width: 100%;"></video></div><div style="flex: 1;"><p>${block.content.text}</p></div></div>`;
            case 'text-video-left':
                    return `<div style="display: flex; gap: 1em; align-items: center;"><div style="flex: 1;"><p>${block.content.text}</p></div><div style="flex: 1;"><video controls src="${block.content.video.url}" style="max-width: 100%;"></video></div></div>`;
            case 'quiz':
                const questions = (block.content as QuizQuestion[]).map((q, index) => {
                    let optionsHtml = '';
                    switch(q.questionType) {
                        case 'single-choice':
                        case 'true-false':
                             optionsHtml = (q.options || []).map((opt, i) => `
                                <div>
                                    <input type="radio" id="q${index}_opt${i}" name="q${index}" value="${opt}">
                                    <label for="q${index}_opt${i}">${opt}</label>
                                </div>
                            `).join('');
                            break;
                        case 'multiple-choice':
                             optionsHtml = (q.options || []).map((opt, i) => `
                                <div>
                                    <input type="checkbox" id="q${index}_opt${i}" name="q${index}" value="${opt}">
                                    <label for="q${index}_opt${i}">${opt}</label>
                                </div>
                            `).join('');
                            break;
                        case 'fill-in-the-blanks':
                            optionsHtml = `<input type="text" id="q${index}_input" name="q${index}">`;
                            break;
                    }
                    
                    return `
                        <div class="question">
                            <p><strong>${index + 1}. ${q.question.replace('___', '______')}</strong></p>
                            ${optionsHtml}
                            <p style="display: none;" class="answer">Correct Answer: ${Array.isArray(q.answer) ? q.answer.join(', ') : q.answer}</p>
                        </div>
                    `;
                }).join('');
                return `<div class="quiz">${questions}</div>`;
            default:
                return '';
        }
    }).join('\n');

    return `
<!DOCTYPE html>
<html>
<head>
    <title>${lesson.title}</title>
    <meta charset="UTF-8">
    <style>
        body { font-family: sans-serif; line-height: 1.6; padding: 2em; }
        h1, h2 { color: #333; }
        .quiz { border: 1px solid #ccc; padding: 1em; margin-top: 1em; border-radius: 8px; }
        .question { margin-bottom: 1em; }
        img, video { max-width: 100%; height: auto; border-radius: 8px; margin: 1em 0; }
        blockquote { border-left: 4px solid #ccc; padding-left: 1em; margin-left: 0; font-style: italic; }
    </style>
</head>
<body>
    ${content}
</body>
</html>
  `;
}


export async function exportToScorm12(courseId: string): Promise<void> {
    const course = await getById('courses', courseId);
    if (!course) throw new Error('Course not found');

    const modulesData = await getModulesByCourse(courseId);
    const populatedModules = await Promise.all(
        modulesData.map(async (module) => {
          const lessons = await getLessonsByModule(module.id);
          return { ...module, lessons };
        })
    );

    const zip = new JSZip();

    // 1. Create imsmanifest.xml
    const manifestXml = generateManifest(course, populatedModules);
    zip.file('imsmanifest.xml', manifestXml);

    // Common SCORM files (schema definitions) - often included for offline validation
    // In a real app, you would fetch these from a local copy. For simplicity, we'll omit them.
    // They are referenced in the manifest's schemaLocation but most LMSs don't require them in the package.

    // 2. Create HTML file for each lesson
    for (const module of populatedModules) {
        for (const lesson of module.lessons) {
            const lessonHtml = generateLessonHtml(lesson);
            const lessonIdentifier = sanitizeForIdentifier(lesson.title);
            zip.file(`${lessonIdentifier}.html`, lessonHtml);
        }
    }

    // 3. Generate and download ZIP
    const zipBlob = await zip.generateAsync({ type: 'blob' });

    const link = document.createElement('a');
    link.href = URL.createObjectURL(zipBlob);
    link.download = `${sanitizeForIdentifier(course.title)}_scorm1.2.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

    