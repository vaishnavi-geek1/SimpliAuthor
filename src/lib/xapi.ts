

import JSZip from 'jszip';
import { getById, getModulesByCourse, getLessonsByModule } from './db';
import type { Course, Module, Lesson, Block, QuizQuestion } from '@/types/course';

function sanitizeForIdentifier(text: string): string {
    return text.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();
}

function generateManifest(course: Course, modules: (Module & { lessons: Lesson[] })[]): string {
    const courseIdentifier = `https://w3id.org/xapi/tla/course/${sanitizeForIdentifier(course.id)}`;
    
    const activities = modules.flatMap(module => 
        module.lessons.map(lesson => {
            const lessonIdentifier = `https://w3id.org/xapi/tla/activity/${sanitizeForIdentifier(lesson.id)}`;
            return `
        <activity id="${lessonIdentifier}" type="http://adlnet.gov/expapi/activities/lesson">
            <name language="${course.language || 'en'}">${lesson.title}</name>
            <description language="${course.language || 'en'}">A lesson within the course: ${course.title}</description>
            <launch>${sanitizeForIdentifier(lesson.title)}.html</launch>
        </activity>
      `;
        })
    ).join('');

    return `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<tincan xmlns="http://projecttincan.com/tincan.xsd">
    <activities>
        <activity id="${courseIdentifier}" type="http://adlnet.gov/expapi/activities/course">
            <name language="${course.language || 'en'}">${course.title}</name>
            <description language="${course.language || 'en'}">${course.description || 'A course'}</description>
        </activity>
        ${activities}
    </activities>
</tincan>
  `;
}

function generateLessonHtml(lesson: Lesson, course: Course): string {
    const courseIdentifier = `https://w3id.org/xapi/tla/course/${sanitizeForIdentifier(course.id)}`;
    const lessonIdentifier = `https://w3id.org/xapi/tla/activity/${sanitizeForIdentifier(lesson.id)}`;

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
                // For simplicity, quiz interactions are not tracked in this example.
                const questions = (block.content as QuizQuestion[]).map((q, index) => {
                     let optionsHtml = '';
                    switch(q.questionType) {
                        case 'single-choice':
                        case 'true-false':
                             optionsHtml = (q.options || []).map((opt, i) => `<div><input type="radio" id="q${index}_opt${i}" name="q${index}" value="${opt}"><label for="q${index}_opt${i}">${opt}</label></div>`).join('');
                            break;
                        case 'multiple-choice':
                             optionsHtml = (q.options || []).map((opt, i) => `<div><input type="checkbox" id="q${index}_opt${i}" name="q${index}" value="${opt}"><label for="q${index}_opt${i}">${opt}</label></div>`).join('');
                            break;
                        case 'fill-in-the-blanks':
                            optionsHtml = `<input type="text" id="q${index}_input" name="q${index}">`;
                            break;
                    }
                    return `<div class="question"><p><strong>${index + 1}. ${q.question}</strong></p>${optionsHtml}</div>`;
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
    <script src="https://cdn.jsdelivr.net/npm/tincanjs@0.6.0/build/tincan.js"></script>
    <style>
        body { font-family: sans-serif; line-height: 1.6; padding: 2em; }
        .quiz { border: 1px solid #ccc; padding: 1em; margin-top: 1em; border-radius: 8px; }
        .question { margin-bottom: 1em; }
        img, video { max-width: 100%; height: auto; border-radius: 8px; margin: 1em 0; }
    </style>
</head>
<body>
    <div id="content">
        ${content}
    </div>
    <script>
        document.addEventListener('DOMContentLoaded', function() {
            // Simplified xAPI implementation
            // In a real scenario, you'd get these from the LRS launch parameters
            var endpoint = "https://lrs.example.com/xapi/";
            var auth = "Basic " + btoa("username:password");
            var actor = {
                mbox: "mailto:learner@example.com",
                name: "Example Learner"
            };

            var tincan = new TinCan({
                url: window.location.href,
                actor: actor,
                endpoint: endpoint,
                authorization: auth
            });

            // Send a 'launched' statement
            tincan.sendStatement({
                verb: { id: "http://adlnet.gov/expapi/verbs/launched" },
                object: { id: "${lessonIdentifier}", definition: { name: { "en": "${lesson.title}" } } },
                context: {
                    contextActivities: {
                        parent: [{ id: "${courseIdentifier}" }]
                    }
                }
            });

            // Example: Track completion when the user scrolls to the bottom
            window.onbeforeunload = function() {
                tincan.sendStatement({
                    verb: { id: "http://adlnet.gov/expapi/verbs/completed" },
                    object: { id: "${lessonIdentifier}" },
                    result: { success: true, completion: true },
                    context: {
                        contextActivities: {
                            parent: [{ id: "${courseIdentifier}" }]
                        }
                    }
                }, function(err, xhr) {
                    // callback
                });
            };
        });
    </script>
</body>
</html>
  `;
}

export async function exportToXapi(courseId: string): Promise<void> {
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

    // 1. Create tincan.xml
    const manifestXml = generateManifest(course, populatedModules);
    zip.file('tincan.xml', manifestXml);

    // 2. Create HTML file for each lesson
    for (const module of populatedModules) {
        for (const lesson of module.lessons) {
            const lessonHtml = generateLessonHtml(lesson, course);
            const lessonFilename = sanitizeForIdentifier(lesson.title);
            zip.file(`${lessonFilename}.html`, lessonHtml);
        }
    }

    // 3. Generate and download ZIP
    const zipBlob = await zip.generateAsync({ type: 'blob' });

    const link = document.createElement('a');
    link.href = URL.createObjectURL(zipBlob);
    link.download = `${sanitizeForIdentifier(course.title)}_xapi.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

    