'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { UploadCloud, Save, Loader2 } from 'lucide-react';
import { Asset } from '../types';
import { uploadFile, getFiles, updateFile } from '@/features/file-library/api/files.api';

interface UploadImageSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (asset: Asset) => void;
}

export const UploadImageSheet = ({ open, onOpenChange, onSave }: UploadImageSheetProps) => {
    const [file, setFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null);
    const [description, setDescription] = useState('');
    const [altText, setAltText] = useState('');
    const [tags, setTags] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    const [validationError, setValidationError] = useState<string | null>(null);
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            if (!selectedFile.type.startsWith('image/')) {
                toast({ variant: 'destructive', title: 'Invalid File Type', description: 'Please select an image file.' });
                return;
            }

            // Check file size (limit to 10MB)
            if (selectedFile.size > 10 * 1024 * 1024) {
                toast({ variant: 'destructive', title: 'File Too Large', description: 'Please select an image smaller than 10MB.' });
                return;
            }

            setFile(selectedFile);
            const url = URL.createObjectURL(selectedFile);
            setPreviewUrl(url);

            // Read image dimensions
            const img = new window.Image();
            img.onload = () => {
                setImageDimensions({ width: img.naturalWidth, height: img.naturalHeight });
            };
            img.src = url;
        }
    };

    const handleSaveFile = async () => {
        setValidationError(null);
        if (!file) {
            setValidationError('No image selected. Please click the area above to select an image.');
            return;
        }

        setIsUploading(true);
        try {
            // Duplicate name detection within images
            try {
                const existing = await getFiles(1, 1, 'image', { name: file.name });
                const exists = (existing.data?.files || []).some(f => (f.originalFilename || '').toLowerCase() === file.name.toLowerCase());
                if (exists) {
                    const append = window.confirm('An image with this name already exists. Click OK to auto-append a timestamp, or Cancel to choose another name.');
                    if (append) {
                        const ext = file.name.includes('.') ? file.name.substring(file.name.lastIndexOf('.')) : '';
                        const base = file.name.replace(ext, '');
                        const newName = `${base}-${Date.now()}${ext}`;
                        // Create a renamed File for upload
                        const renamed = new File([file], newName, { type: file.type });
                        (file as any) = renamed;
                    } else {
                        setIsUploading(false);
                        return;
                    }
                }
            } catch { }

            const uploadedFile = await uploadFile(file);

            // Construct full URL if fileUrl is relative
            let fullUrl = uploadedFile.fileUrl || previewUrl || '';
            if (uploadedFile.fileUrl && uploadedFile.fileUrl.startsWith('/api/')) {
                const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
                fullUrl = `${baseUrl}${uploadedFile.fileUrl}`;
            }

            // Persist metadata (alt, description, tags) on the uploaded file
            try {
                const uploadedId = uploadedFile.id || uploadedFile.fileId;
                if (uploadedId) {
                    await updateFile({
                        fileId: uploadedId,
                        altText: (altText || file.name) || undefined,
                        description: description || undefined,
                        tag: (tags && tags.split(',').map(t => t.trim()).filter(Boolean).join(', ')) || undefined,
                    });
                }
            } catch (metaErr) {
                // Non-fatal: continue, but inform user
                console.warn('Failed to persist image metadata after upload:', metaErr);
            }

            const newAsset: Asset = {
                id: uploadedFile.id || uploadedFile.fileId || crypto.randomUUID(),
                name: uploadedFile.originalFilename || file.name,
                description: description,
                alt: altText || file.name,
                type: file.type,
                source: 'upload',
                size: uploadedFile.fileSize || file.size,
                uploadedBy: 'Current User', // Replace with actual user
                uploadedAt: new Date(),
                url: fullUrl,
                duration: null,
                dimensions: imageDimensions,
                tags: tags.split(',').map(t => t.trim()).filter(t => t),
                isAiGenerated: false,
                exif: null,
            };

            onSave(newAsset);
            handleClose();
            toast({ title: 'Image Uploaded', description: `${file.name} has been added to the library.` });
        } catch (error) {
            console.error('Upload failed:', error);
            let description =
                'Failed to upload image. Please try again.';

            if (error instanceof Error && error.message) {
                try {
                    const parsed = JSON.parse(error.message);
                    description = parsed?.message ?? error.message;
                } catch {
                    description = error.message;
                }
            }
            toast({
                variant: 'destructive',
                title: 'Upload Failed',
                description: description
            });
        } finally {
            setIsUploading(false);
        }
    };

    const handleClose = () => {
        // Clean up object URL to prevent memory leaks
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setFile(null);
        setPreviewUrl(null);
        setImageDimensions(null);
        setDescription('');
        setAltText('');
        setTags('');
        setValidationError(null);
        onOpenChange(false);
    };

    return (
        <Sheet open={open} onOpenChange={handleClose}>
            <SheetContent className="sm:max-w-md overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>Upload an Image</SheetTitle>
                    <SheetDescription>Add a new image to your asset library.</SheetDescription>
                </SheetHeader>
                {validationError && (
                    <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-md" role="alert">
                        <p className="text-sm text-red-700 font-semibold">{validationError}</p>
                    </div>
                )}
                <div className="py-6 space-y-4">
                    <div
                        className="group flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg cursor-pointer hover:border-primary hover:bg-primary/5 transition-all duration-300 hover:scale-[1.02] aspect-video relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                        onClick={() => fileInputRef.current?.click()}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                fileInputRef.current?.click();
                            }
                        }}
                        tabIndex={0}
                        role="button"
                        aria-label="Click or press enter to select an image"
                    >
                        {previewUrl ? (
                            <div className="relative w-full h-full">
                                <Image src={previewUrl} alt="Image preview" fill sizes="384px" className="object-contain rounded-md" unoptimized />
                            </div>
                        ) : (
                            <>
                                <UploadCloud className="h-8 w-8 text-muted-foreground transition-transform duration-300 group-hover:scale-110 group-hover:text-primary" />
                                <p className="mt-2 text-sm text-muted-foreground">Click to select an image</p>
                            </>
                        )}
                        <Input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleFileSelect}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="image-description">Description</Label>
                        <Textarea id="image-description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="A brief description of the image." className="focus-visible:ring-primary" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="image-alt">Alt Text</Label>
                        <Input id="image-alt" value={altText} onChange={(e) => setAltText(e.target.value)} placeholder="Descriptive text for screen readers." className="focus-visible:ring-primary" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="image-tags">Tags</Label>
                        <Input id="image-tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="e.g. marketing, product, banner" className="focus-visible:ring-primary" />
                        <p className="text-xs text-muted-foreground">Separate tags with commas.</p>
                    </div>
                </div>
                <SheetFooter>
                    <Button variant="outline" onClick={handleClose} disabled={isUploading} className="focus-visible:ring-primary">Cancel</Button>
                    <Button onClick={handleSaveFile} disabled={!file || isUploading} className="focus-visible:ring-primary">
                        {isUploading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Uploading ...
                            </>
                        ) : (
                            <>
                                <Save className="mr-2 h-4 w-4" /> Save to Library
                            </>
                        )}
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
};
