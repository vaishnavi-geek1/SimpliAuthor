'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Wand2, Save, Loader2, Image as ImageIcon, CheckCircle2 } from 'lucide-react';
import { Asset } from '../types';
import { generateImage, saveAiGeneratedImage } from '@/features/file-library/api/files.api';
import { cn } from '@/lib/utils'; // Assuming cn exists, standard in shadcn
import generateImageMetadata from '@/features/editor/components/blocks/common/generateImageMetaData';
import { Input } from '@/components/ui/input';
import { getLowCreditStatus } from '@/features/billing/api/usage.api';
import { LowCreditModal } from '@/components/common/LowCreditModal';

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
    const [sessionId, setSessionId] = useState<string>('');
    const [imageSize, setImageSize] = useState<"256x256" | "512x512" | "1024x1024">("512x512");
    const [numImages, setNumImages] = useState<string>("1");
    const [validationError, setValidationError] = useState<string | null>(null);
    const { toast } = useToast();

    // Low Credit State
    const [lowCreditState, setLowCreditState] = useState<{
        isOpen: boolean;
        type: 'warn' | 'block';
        balance: number;
    }>({ isOpen: false, type: 'warn', balance: 0 });

    const handleGenerate = async () => {
        setValidationError(null);
        if (!prompt.trim()) {
            setValidationError('Prompt is required to generate an image.');
            return;
        }

        // Check Low Credit Status
        try {
            const status = await getLowCreditStatus('IMAGE_CREATION');
            if (status && status.status === 'BLOCK') {
                setLowCreditState({ isOpen: true, type: 'block', balance: status.currentBalance });
                return;
            }
            if (status && status.status === 'WARN') {
                setLowCreditState({ isOpen: true, type: 'warn', balance: status.currentBalance });
                setPendingAction('GENERATE');
                return;
            }
        } catch (error) {
            console.error("Failed to check credit status", error);
        }

        executeGenerate();
    };

    const executeGenerate = async () => {
        setIsGenerating(true);
        setGeneratedImages([]);
        setSelectedImage(null);

        try {
            const { imageUrls, sessionId } = await generateImage({
                prompt,
                n: parseInt(numImages),
                size: imageSize
            });

            setGeneratedImages(imageUrls);
            setSessionId(sessionId);
            if (imageUrls.length > 0) {
                setSelectedImage(imageUrls[0]);
            }
            toast({ title: 'Success', description: 'Images generated successfully!' });
        } catch (error) {
            let errorMessage = 'Failed to generate images. Please try again.';

            if (error instanceof Error) {
                try {
                    const errorData = JSON.parse(error.message);
                    errorMessage = errorData.message || errorData.error || error.message;

                    if (typeof errorMessage === "string" && errorMessage.includes("{")) {
                        try {
                            const jsonPart = errorMessage.substring(errorMessage.indexOf("{"));
                            const nestedError = JSON.parse(jsonPart);
                            if (nestedError.error?.message) {
                                errorMessage = nestedError.error.message;
                            } else if (nestedError.message) {
                                errorMessage = nestedError.message;
                            }
                        } catch {
                            // Ignore nested parsing failures
                        }
                    }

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

    const [pendingAction, setPendingAction] = useState<'GENERATE' | 'SAVE' | null>(null);

    const handleSaveToLibrary = async (arg?: boolean | unknown) => {
        const skipCheck = typeof arg === 'boolean' ? arg : false;
        if (!selectedImage) return;

        if (!skipCheck) {
            try {
                const status = await getLowCreditStatus('TEXT_GENERATION');
                if (status && status.status === 'BLOCK') {
                    setLowCreditState({ isOpen: true, type: 'block', balance: status.currentBalance });
                    return;
                }
                if (status && status.status === 'WARN') {
                    setLowCreditState({ isOpen: true, type: 'warn', balance: status.currentBalance });
                    setPendingAction('SAVE');
                    return;
                }
            } catch (error) {
                console.error("Failed to check credit status", error);
            }
        }

        setIsSaving(true);
        // const metadata = await generateImageMetadata(prompt);
        try {
            const uploadedFile = await saveAiGeneratedImage(selectedImage, prompt, sessionId, {
                altText: prompt,
                description: `AI generated image: ${prompt}`,
                tag: 'AI',
            });

            let fullUrl = uploadedFile.fileUrl || selectedImage;
            if (uploadedFile.fileUrl && uploadedFile.fileUrl.startsWith('/api/')) {
                const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
                fullUrl = `${baseUrl}${uploadedFile.fileUrl}`;
            }

            const newAsset: Asset = {
                id: uploadedFile.id || uploadedFile.fileId || crypto.randomUUID(),
                name: uploadedFile.originalFilename || `AI Generated - ${new Date().getTime()}.png`,
                description: prompt,
                alt: prompt,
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
        setIsGenerating(false);
        setIsSaving(false);
        setPendingAction(null);
        setValidationError(null);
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
                {validationError && (
                    <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-md" role="alert">
                        <p className="text-sm text-red-700 font-semibold">{validationError}</p>
                    </div>
                )}
                <div className="flex-1 py-6 space-y-6 overflow-y-auto">
                    <div className="space-y-2">
                        <Label htmlFor="prompt">Prompt</Label>
                        <Textarea
                            id="prompt"
                            name="prompt"
                            placeholder="e.g. A photorealistic cat wearing a wizard hat"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            className="h-24 resize-none"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="numImages">Number of Images</Label>
                        <Select
                            value={numImages}
                            onValueChange={(val) => setNumImages(val)}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select number of images" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="1">1</SelectItem>
                                <SelectItem value="2">2</SelectItem>
                                <SelectItem value="3">3</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="imageSize">Dimension</Label>
                        <Input
                            id="imageSize"
                            name="imageSize"
                            className='hidden'
                        />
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
                        <Label htmlFor="preview">Preview</Label>
                        <Input
                            id="preview"
                            name="preview"
                            className='hidden'
                        />
                        {generatedImages.length > 0 ? (
                            <div className="grid grid-cols-2 gap-2 p-1">
                                {generatedImages.map((imgUrl, index) => (
                                    <div
                                        key={index}
                                        className={cn(
                                            "relative aspect-square rounded-md overflow-hidden cursor-pointer border-2 transition-all focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none focus-visible:ring-offset-2",
                                            selectedImage === imgUrl ? "border-primary ring-2 ring-primary ring-offset-2" : "border-transparent hover:border-muted-foreground/50"
                                        )}
                                        onClick={() => setSelectedImage(imgUrl)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                                e.preventDefault();
                                                setSelectedImage(imgUrl);
                                            }
                                        }}
                                        tabIndex={0}
                                        role="button"
                                        aria-label={`Select AI generated image ${index + 1}`}
                                    >
                                        <Image
                                            src={imgUrl}
                                            alt={`Generated ${index + 1}`}
                                            fill
                                            sizes="(max-width: 600px) 50vw, 250px"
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
                </div>

                <SheetFooter className="mt-auto pt-4 border-t">
                    <Button variant="outline" onClick={handleClose} disabled={isSaving}>Cancel</Button>
                    <Button onClick={handleSaveToLibrary} disabled={!selectedImage || isSaving}>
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
            </SheetContent>
            <LowCreditModal
                isOpen={lowCreditState.isOpen}
                onClose={() => setLowCreditState(prev => ({ ...prev, isOpen: false }))}
                type={lowCreditState.type}
                balance={lowCreditState.balance}
                onConfirm={() => {
                    setLowCreditState(prev => ({ ...prev, isOpen: false }));
                    if (pendingAction === 'GENERATE') {
                        executeGenerate();
                    } else if (pendingAction === 'SAVE') {
                        handleSaveToLibrary(true);
                    }
                    setPendingAction(null);
                }}
            />
        </Sheet>
    );
};
