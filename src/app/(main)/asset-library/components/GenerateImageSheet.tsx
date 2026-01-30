'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Wand2, Save, Loader2, Image as ImageIcon, CheckCircle2 } from 'lucide-react';
import { Asset } from '../types';
import { generateImage, saveAiGeneratedImage } from '@/store/feature/api/files';
import { cn } from '@/lib/utils'; // Assuming cn exists, standard in shadcn
import generateImageMetadata from '@/components/blocks/generateImageMetaData';

interface GenerateImageSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (asset: Asset) => void;
}

export const GenerateImageSheet = ({ open, onOpenChange, onSave }: GenerateImageSheetProps) => {
    const [prompt, setPrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [generatedImages, setGeneratedImages] = useState<string[]>([]);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [imageSize, setImageSize] = useState<"256x256" | "512x512" | "1024x1024">("512x512");

    // Metadata State
    const [altText, setAltText] = useState('');
    const [description, setDescription] = useState('');
    const [tags, setTags] = useState('');
    const [isGeneratingMetadata, setIsGeneratingMetadata] = useState(false);

    const { toast } = useToast();

    const handleGenerate = async () => {
        if (!prompt.trim()) return;

        setIsGenerating(true);
        setIsGenerating(true);
        setGeneratedImages([]);
        setSelectedImage(null);
        setAltText('');
        setDescription('');
        setTags('');

        try {
            const urls = await generateImage({
                prompt,
                n: 2,
                size: imageSize
            });

            setGeneratedImages(urls);
            toast({ title: 'Success', description: 'Images generated successfully!' });
        } catch (error) {
            let errorMessage = 'Failed to generate images. Please try again.';

            if (error instanceof Error) {
                try {
                    const errorData = JSON.parse(error.message);
                    errorMessage = errorData.message || error.message;

                    if (Array.isArray(errorData.errors) && errorData.errors.length > 0) {
                        const details = errorData.errors.map((e: any) => e.error).join(', ');
                        errorMessage = `${errorMessage}: ${details}`;
                    }
                } catch {
                    errorMessage = error.message;
                }
            }
            toast({
                variant: 'destructive',
                title: 'Generation Failed',
                description: errorMessage,
            });
        } finally {
            setIsGenerating(false);
        }
    };

    const handleImageSelection = async (url: string) => {
        setSelectedImage(url);
        setIsGeneratingMetadata(true);
        try {
            const metadata = await generateImageMetadata(prompt);
            setAltText(metadata.altText);
            setDescription(metadata.description);
            setTags(metadata.tags);
        } catch (error) {
            console.error("Failed to generate metadata:", error);
            // Fallbacks
            setAltText(prompt);
            setDescription(`AI generated image: ${prompt}`);
            setTags("AI, generated");
        } finally {
            setIsGeneratingMetadata(false);
        }
    };

    const handleSaveToLibrary = async () => {
        if (!selectedImage) return;

        setIsSaving(true);
        try {
            const uploadedFile = await saveAiGeneratedImage(selectedImage, prompt, {
                altText,
                description,
                tag: tags,
            });

            let fullUrl = uploadedFile.fileUrl || selectedImage;
            if (uploadedFile.fileUrl && uploadedFile.fileUrl.startsWith('/api/')) {
                const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
                fullUrl = `${baseUrl}${uploadedFile.fileUrl}`;
            }

            const newAsset: Asset = {
                id: uploadedFile.id || uploadedFile.fileId || crypto.randomUUID(),
                name: uploadedFile.originalFilename || `AI Generated - ${new Date().getTime()}.png`,
                description: description || prompt,
                alt: altText || prompt,
                type: uploadedFile.contentType || 'image/png',
                source: 'ai',
                size: uploadedFile.fileSize || 0,
                uploadedBy: 'AI Generator',
                uploadedAt: new Date(),
                url: fullUrl,
                duration: null,
                dimensions: null,
                tags: ['ai-generated'],
                isAiGenerated: true,
                promptText: prompt,
                exif: null,
            };

            onSave(newAsset);
            handleClose();
            toast({ title: 'Saved', description: 'Image saved to library.' });
        } catch (error) {
            console.error('Save failed:', error);
            toast({
                variant: 'destructive',
                title: 'Save Failed',
                description: 'Failed to save image to library.'
            });
        } finally {
            setIsSaving(false);
        }
    };

    const handleClose = () => {
        setPrompt('');
        setGeneratedImages([]);
        setSelectedImage(null);
        setAltText('');
        setDescription('');
        setTags('');
        setIsGenerating(false);
        setIsSaving(false);
        onOpenChange(false);
    };

    return (
        <Sheet open={open} onOpenChange={handleClose}>
            <SheetContent className="sm:max-w-xl flex flex-col h-full w-full sm:w-[600px]">
                <SheetHeader>
                    <SheetTitle>Generate Image with AI</SheetTitle>
                    <SheetDescription>
                        Describe the image you want to create. The more detailed your prompt, the better the result.
                    </SheetDescription>
                </SheetHeader>

                <div className="flex-1 py-6 space-y-6 overflow-y-auto">
                    <div className="space-y-2">
                        <Label htmlFor="prompt">Prompt</Label>
                        <Textarea
                            id="prompt"
                            placeholder="e.g., A photorealistic cat wearing a wizard hat"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            className="h-24 resize-none"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Dimension</Label>
                        <Select
                            value={imageSize}
                            onValueChange={(val: "256x256" | "512x512" | "1024x1024") => setImageSize(val)}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select size" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="256x256">256px x 256px</SelectItem>
                                <SelectItem value="512x512">512px x 512px</SelectItem>
                                <SelectItem value="1024x1024">1024px x 1024px</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <Button
                        onClick={handleGenerate}
                        disabled={!prompt.trim() || isGenerating}
                        className="w-full"
                    >
                        {isGenerating ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating ...
                            </>
                        ) : (
                            <>
                                <Wand2 className="mr-2 h-4 w-4" />{generatedImages?.length > 0 ? "Regenerate" : "Generate"} Image
                            </>
                        )}
                    </Button>

                    <div className="space-y-2">
                        <Label>Preview</Label>
                        {generatedImages.length > 0 ? (
                            <div className="grid grid-cols-2 gap-2 p-1">
                                {generatedImages.map((imgUrl, index) => (
                                    <div
                                        key={index}
                                        className={cn(
                                            "relative aspect-square rounded-md overflow-hidden cursor-pointer border-2 transition-all",
                                            selectedImage === imgUrl ? "border-primary ring-2 ring-primary ring-offset-2" : "border-transparent hover:border-muted-foreground/50"
                                        )}
                                        onClick={() => handleImageSelection(imgUrl)}
                                    >
                                        <Image
                                            src={imgUrl}
                                            alt={`Generated ${index + 1}`}
                                            fill
                                            className="object-cover"
                                            unoptimized
                                        />
                                        {selectedImage === imgUrl && (
                                            <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-1">
                                                <CheckCircle2 className="h-4 w-4" />
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="h-64 w-full rounded-md border bg-muted flex flex-col items-center justify-center p-8 text-center text-muted-foreground">
                                <ImageIcon className="h-10 w-10 mb-2 opacity-50" />
                                <p className="text-sm">Generated images will appear here</p>
                            </div>
                        )}
                    </div>

                    {/* Metadata Editor */}
                    {selectedImage && (
                        <div className="space-y-4 pt-4 border-t">
                            <h4 className="font-medium flex items-center gap-2">
                                <Wand2 className="h-4 w-4" /> Media Details
                            </h4>

                            {isGeneratingMetadata ? (
                                <div className="flex justify-center py-4 text-muted-foreground text-sm">
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating details...
                                </div>
                            ) : (
                                <>
                                    <div className="space-y-2">
                                        <Label>Alt Text</Label>
                                        <Input
                                            value={altText}
                                            onChange={(e) => setAltText(e.target.value)}
                                            placeholder="Descriptive alternate text"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Description</Label>
                                        <Textarea
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            placeholder="Detailed description"
                                            rows={2}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Tags</Label>
                                        <Input
                                            value={tags}
                                            onChange={(e) => setTags(e.target.value)}
                                            placeholder="Comma separated tags"
                                        />
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>


                <SheetFooter className="mt-auto pt-4 border-t">
                    <Button variant="outline" onClick={handleClose} disabled={isSaving}>Cancel</Button>
                    <Button onClick={handleSaveToLibrary} disabled={!selectedImage || isSaving || isGeneratingMetadata}>
                        {isSaving ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving ...
                            </>
                        ) : (
                            <>
                                <Save className="mr-2 h-4 w-4" /> Save to Library
                            </>
                        )}
                    </Button>
                </SheetFooter>
            </SheetContent >
        </Sheet >
    );
};
