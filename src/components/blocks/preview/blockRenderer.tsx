
'use client';

import Image from 'next/image';
import { Block } from '@/types/course';

import { Editor as TinyMCEEditor } from '@tinymce/tinymce-react';
import DOMPurify from "dompurify";
import QuizRenderer from './quizRenderer';
import FlashcardPreview from '../FlashcardPreview';
import TabPreview from '../TabPreview';
import AccordionPreview from '../AccordionPreview';
const defaultImageAsset = "/polar-lights-5858656_1280.jpg";
const defaultVideoAsset = "/283431_tiny.mp4";
export default function BlockRenderer({ block, loadingIds }: { block: Block, loadingIds: Set<string> }) {
    switch (block.type) {
        case 'title':
            return <h1 className="text-4xl font-bold text-foreground mb-4 pb-2 border-b border-sky-500/70">{block.content}</h1>;
        case 'text':
            const textHtmlText = block?.content || "";
            const safeHtmlText = DOMPurify.sanitize(textHtmlText);
            return (
                <div className="mb-6 rounded-lg bg-muted/40 border-l-4 border-emerald-600 p-4">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeHtmlText }}
                    />
                </div>
                // <div className="mb-6 rounded-lg bg-muted/40 border-l-4 border-emerald-600 p-4">
                //     <TinyMCEEditor
                //         tinymceScriptSrc="/tinymce/tinymce.min.js"
                //         value={String(block.content || '')}
                //         disabled
                //         init={{
                //             license_key: 'gpl',
                //             menubar: false,
                //             statusbar: false,
                //             branding: false,
                //             readonly: false,
                //             plugins: ['autolink', 'lists'],
                //             toolbar: false,
                //             content_style:
                //                 'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, \"Apple Color Emoji\", \"Segoe UI Emoji\"; font-size:18px; line-height:1.7 }',
                //         }}
                //     />
                // </div>
            );
        case 'heading-text':
            const heading = block?.content?.heading || "";
            const safeHeading = DOMPurify.sanitize(heading);
            const textHtml = block?.content?.text || "";
            const safeHtml = DOMPurify.sanitize(textHtml);
            return (
                <div className="mb-6 rounded-lg bg-muted/40 border-l-4 border-emerald-600 p-4">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground font-bold break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeHeading }}
                    />
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeHtml }}
                    />
                </div>
            );
        case 'heading-only':
            const headingOnly = block?.content?.heading || "";
            const safeHeadingOnly = DOMPurify.sanitize(headingOnly);
            return (
                <div className="mb-6 rounded-lg bg-muted/40 border-l-4 border-emerald-600 p-4">
                    <div className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc" dangerouslySetInnerHTML={{ __html: safeHeadingOnly }} />
                </div>
            );
        case 'quote':
            return (
                <div className="my-6 rounded-lg bg-muted/40 border-l-4 border-emerald-600 p-4">
                    <p className="text-base italic">{block.content?.text || ''}</p>
                    {block.content?.author && (
                        <p className="text-sm text-muted-foreground mt-2">— {block.content.author}</p>
                    )}
                </div>
            );
        case 'quote-large-text':
            return (
                <div className="my-6 rounded-lg bg-muted/40 border-l-4 border-emerald-600 p-6">
                    <p className="text-2xl font-semibold italic">{block.content?.text || ''}</p>
                    {block.content?.author && (
                        <p className="text-base text-muted-foreground mt-4">— {block.content.author}</p>
                    )}
                </div>
            );
        case 'quote-boxed':
            return (
                <div className="my-6 rounded-lg bg-muted/40 border-4 border-emerald-600 p-6">
                    <p className="text-base italic">{block.content?.text || ''}</p>
                    {block.content?.author && (
                        <p className="text-sm text-muted-foreground mt-2">— {block.content.author}</p>
                    )}
                </div>
            );
        case 'two-column-text':
            const column1 = block?.content?.column1 || "";
            const safeColumn1 = DOMPurify.sanitize(column1);
            const column2 = block?.content?.column2 || "";
            const safeColumn2 = DOMPurify.sanitize(column2);
            return (
                <div className="rounded-lg grid md:grid-cols-2 gap-8 mb-6 bg-muted/40 border-l-4 border-emerald-900/2 p-4">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeColumn1 }}
                    />
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeColumn2 }}
                    />
                </div>
            );
        case 'three-column-text':
            const col1 = block?.content?.column1 || "";
            const safeCol1 = DOMPurify.sanitize(col1);
            const col2 = block?.content?.column2 || "";
            const safeCol2 = DOMPurify.sanitize(col2);
            const col3 = block?.content?.column3 || "";
            const safeCol3 = DOMPurify.sanitize(col3);
            return (
                <div className="grid md:grid-cols-3 gap-8 mb-6 bg-muted/40 border-l-4 border-emerald-600 p-4">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeCol1 }}
                    />
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeCol2 }}
                    />
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeCol3 }}
                    />
                </div>
            );
        case 'summary':
            return (
                <div className="my-6 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border-l-4 border-emerald-600 p-6">
                    <h3 className="text-2xl font-semibold mb-3">Lesson Summary</h3>
                    <p className="text-muted-foreground">{block.content.summary}</p>
                </div>
            );
        case 'image': {
            const isLoading = loadingIds.has(block.id);
            const imageUrl = block.content.url;
            return (
                <div className="relative aspect-video my-6 rounded-lg overflow-hidden bg-muted/30">
                    {isLoading ? (
                        <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                            Loading image ...
                        </div>
                    ) : imageUrl ? (
                        <Image src={imageUrl} alt={block.content.alt} fill className="object-contain" />
                    ) : (
                        <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
                    )}
                </div>
            );
        }
        case 'two-column-image': {
            const isLoading = loadingIds.has(block.id);

            return (
                <div className="grid grid-cols-2 gap-4 my-6 bg-muted/40 border-l-4 rounded-lg border-emerald-600 p-4">
                    {block.content.images.map((img: { url: string; alt: string }, i: number) => (
                        <div key={i} className="relative aspect-video rounded-lg overflow-hidden bg-muted/30">
                            {isLoading ? (
                                // Loader while images are being fetched
                                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                    Loading image ...
                                </div>
                            ) : img.url ? (
                                // Main image when URL exists
                                <Image
                                    src={img.url}
                                    alt={img.alt || 'Image'}
                                    fill
                                    className="object-contain"
                                />
                            ) : (
                                // Fallback default image
                                <Image
                                    src={defaultImageAsset}
                                    alt="Default image"
                                    fill
                                    className="object-contain"
                                />
                            )}
                        </div>
                    ))}
                </div>
            );
        }

        case 'three-column-image':
            const isLoading = loadingIds.has(block.id);
            return (
                <div className="grid grid-cols-3 gap-4 my-6 bg-muted/40 border-l-4 rounded-lg border-emerald-600 p-4">
                    {block.content.images.map((img: { url: string, alt: string }, i: number) => (
                        <div key={i} className="relative aspect-video rounded-lg overflow-hidden bg-muted/30">
                            {isLoading ? (
                                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                    Loading image ...
                                </div>
                            ) : img.url ? (
                                <Image src={img.url} alt={img.alt} fill className="object-contain" />
                            ) : (
                                <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
                            )}
                        </div>
                    ))}
                </div>
            );
        case 'image-text-bottom':
            const isLoading1 = loadingIds.has(block.id);
            const textH = block?.content?.text || "";
            const safeText = DOMPurify.sanitize(textH);
            return (
                <div className="my-6 space-y-4 bg-muted/40 border-l-4 rounded-lg border-emerald-600 p-4">
                    <div className="relative aspect-video rounded-lg overflow-hidden bg-muted/30 ">
                        {isLoading1 ? (
                            <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                Loading image ...
                            </div>
                        ) : block.content.image?.url ? (
                            <Image src={block.content.image.url} alt={block.content.image.alt} fill className="object-contain" />
                        ) : (
                            <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
                        )}
                    </div>
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeText }}
                    />
                </div>
            );
        case 'text-image-bottom':
            const isLoading2 = loadingIds.has(block.id);
            const textHt = block?.content?.text || "";
            const safeTextt = DOMPurify.sanitize(textHt);
            return (
                <div className="my-6 space-y-4 bg-muted/40 border-l-4 rounded-lg border-emerald-600 p-4">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeTextt }}
                    />
                    <div className="relative aspect-video rounded-lg overflow-hidden bg-muted/30">
                        {isLoading2 ? (
                            <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                Loading image ...
                            </div>
                        ) : block.content.image?.url ? (
                            <Image src={block.content.image.url} alt={block.content.image.alt} fill className="object-contain" />
                        ) : (
                            <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
                        )}
                    </div>
                </div>
            );
        case 'image-text-right':
            const isLoading3 = loadingIds.has(block.id);
            const textHrt = block?.content?.text || "";
            const safeTextrt = DOMPurify.sanitize(textHrt);
            return (
                <div className="grid md:grid-cols-2 gap-8 my-6 items-center bg-muted/40 border-l-4 rounded-lg border-emerald-600 p-4">
                    <div className="relative aspect-square rounded-lg overflow-hidden bg-muted/30">
                        {isLoading3 ? (
                            <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                Loading image ...
                            </div>
                        ) : block.content.image?.url ? (
                            <Image src={block.content.image.url} alt={block.content.image.alt} fill className="object-contain" />
                        ) : (
                            <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
                        )}
                    </div>
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeTextrt }}
                    />
                </div>
            );
        case 'text-image-left':
            const isLoading4 = loadingIds.has(block.id);
            const textLt = block?.content?.text || "";
            const safeTextlt = DOMPurify.sanitize(textLt);
            return (
                <div className="grid md:grid-cols-2 gap-8 my-6 items-center bg-muted/40 border-l-4 rounded-lg border-emerald-600 p-4">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeTextlt }}
                    />
                    <div className="relative aspect-square rounded-lg overflow-hidden bg-muted/30">
                        {isLoading4 ? (
                            <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                Loading image ...
                            </div>
                        ) : block.content.image?.url ? (
                            <Image src={block.content.image.url} alt={block.content.image.alt} fill className="object-contain" />
                        ) : (
                            <Image src={defaultImageAsset} alt="Image" fill className="object-contain" />
                        )}
                    </div>
                </div>
            );
        case 'video': {
            const isLoading = loadingIds.has(block.id);
            return (
                <div className="my-6 aspect-video relative rounded-lg overflow-hidden bg-muted/30">
                    {isLoading && (
                        <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                            Loading video ...
                        </div>
                    )}
                    {block.content.url ? (
                        <video src={block.content.url} controls className="w-full h-full rounded-lg object-contain" />
                    ) : (
                        <video src={defaultVideoAsset} controls className="w-full h-full rounded-lg object-contain" />
                    )}
                </div>
            );
        }
        case 'two-column-video':
            const isLoading5 = loadingIds.has(block.id);
            return (
                <div className="grid grid-cols-2 gap-4 my-6">
                    {block.content.videos.map((vid: { url: string }, i: number) => (
                        <div key={i} className="relative aspect-video rounded-lg overflow-hidden">
                            {isLoading5 ? (
                                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                    Loading video ...
                                </div>
                            ) : vid.url ? (
                                <video src={vid.url} controls className="w-full h-full object-cover" />
                            ) : (
                                <video src={defaultVideoAsset} controls className="w-full h-full object-cover" />
                            )}
                        </div>
                    ))}
                </div>
            );
        case 'three-column-video':
            const isLoading6 = loadingIds.has(block.id);
            return (
                <div className="grid grid-cols-3 gap-4 my-6">
                    {block.content.videos.map((vid: { url: string }, i: number) => (
                        <div key={i} className="relative aspect-video rounded-lg overflow-hidden">
                            {isLoading6 ? (
                                <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                    Loading video ...
                                </div>
                            ) : vid.url ? (
                                <video src={vid.url} controls className="w-full h-full object-cover" />
                            ) : (
                                <video src={defaultVideoAsset} controls className="w-full h-full object-cover" />
                            )}
                        </div>
                    ))}
                </div>
            );
        case 'video-text-bottom':
            const isLoading7 = loadingIds.has(block.id);
            const textBt = block?.content?.text || "";
            const safeTextbt = DOMPurify.sanitize(textBt);
            return (
                <div className="my-6 space-y-4">
                    <div className="relative aspect-video rounded-lg overflow-hidden">
                        {isLoading7 ? (
                            <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                Loading video ...
                            </div>
                        ) : block.content.video.url ? (
                            <video src={block.content.video.url} controls className="w-full h-full object-cover" />
                        ) : (
                            <video src={defaultVideoAsset} controls className="w-full h-full object-cover" />
                        )}
                    </div>
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeTextbt }}
                    />
                </div>
            );
        case 'text-video-bottom':
            const isLoading8 = loadingIds.has(block.id);
            const textBtt = block?.content?.text || "";
            const safeTextbtt = DOMPurify.sanitize(textBtt);
            return (
                <div className="my-6 space-y-4">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeTextbtt }}
                    />
                    <div className="relative aspect-video rounded-lg overflow-hidden">
                        {isLoading8 ? (
                            <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                Loading video ...
                            </div>
                        ) : block.content.video.url ? (
                            <video src={block.content.video.url} controls className="w-full h-full object-cover" />
                        ) : (
                            <video src={defaultVideoAsset} controls className="w-full h-full object-cover" />
                        )}
                    </div>
                </div>
            );
        case 'video-text-right':
            const isLoading9 = loadingIds.has(block.id);
            const textRt = block?.content?.text || "";
            const safeTextrttt = DOMPurify.sanitize(textRt);
            return (
                <div className="grid md:grid-cols-2 gap-8 my-6 items-center">
                    <div className="relative aspect-square rounded-lg overflow-hidden">
                        {isLoading9 ? (
                            <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                Loading video ...
                            </div>
                        ) : block.content.video.url ? (
                            <video src={block.content.video.url} controls className="w-full h-full object-cover" />
                        ) : (
                            <video src={defaultVideoAsset} controls className="w-full h-full object-cover" />
                        )}
                    </div>
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeTextrttt }}
                    />
                </div>
            );
        case 'text-video-left':
            const isLoading10 = loadingIds.has(block.id);
            const textLtt = block?.content?.text || "";
            const safeTextltt = DOMPurify.sanitize(textLtt);
            return (
                <div className="grid md:grid-cols-2 gap-8 my-6 items-center">
                    <div
                        className="prose prose-sm max-w-none text-muted-foreground break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-5 [&_ol_li]:list-decimal [&_ul_li]:list-disc"
                        dangerouslySetInnerHTML={{ __html: safeTextltt }}
                    />
                    <div className="relative aspect-square rounded-lg overflow-hidden">
                        {isLoading10 ? (
                            <div className="absolute inset-0 flex items-center justify-center animate-pulse bg-muted/50 text-sm text-muted-foreground">
                                Loading video ...
                            </div>
                        ) : block.content.video.url ? (
                            <video src={block.content.video.url} controls className="w-full h-full object-cover" />
                        ) : (
                            <video src={defaultVideoAsset} controls className="w-full h-full object-cover" />
                        )}
                    </div>
                </div>
            );
        case 'quiz':
            return <QuizRenderer questions={block.content} />;
        case 'flashcard':
            return <FlashcardPreview cards={block.content?.cards || []} />;
        case 'accordion':
            console.log(block.content)
            return (
                <AccordionPreview
                    items={block.content || []}
                />
            );
        case 'tabs':
            return <TabPreview tabs={block.content?.tabs || []} />;
        default:
            return null;
    }
}