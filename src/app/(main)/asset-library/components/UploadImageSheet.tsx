'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { UploadCloud, Save } from 'lucide-react';
import { Asset } from '../types';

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
            const img = new Image();
            img.onload = () => {
                setImageDimensions({ width: img.naturalWidth, height: img.naturalHeight });
            };
            img.src = url;
        }
    };

    const handleSaveFile = () => {
        if (!file) {
            toast({ variant: 'destructive', title: 'No image selected.' });
            return;
        }

        const newAsset: Asset = {
            id: `upload_${crypto.randomUUID()}`,
            name: file.name,
            description: description,
            alt: altText,
            type: file.type,
            source: 'upload',
            size: file.size,
            uploadedBy: 'Current User', // Replace with actual user
            uploadedAt: new Date(),
            url: previewUrl || '', // Use the preview URL
            duration: null,
            dimensions: imageDimensions,
            tags: tags.split(',').map(t => t.trim()).filter(t => t),
            isAiGenerated: false,
            exif: null,
        };

        onSave(newAsset);
        handleClose();
        toast({ title: 'Image Uploaded', description: `${file.name} has been added to the library.` });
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
        onOpenChange(false);
    };

    return (
        <Sheet open={open} onOpenChange={handleClose}>
            <SheetContent className="sm:max-w-md overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>Upload an Image</SheetTitle>
                    <SheetDescription>Add a new image to your asset library.</SheetDescription>
                </SheetHeader>
                <div className="py-6 space-y-4">
                    <div
                        className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 aspect-video relative"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        {previewUrl ? (
                            <div className="relative w-full h-full">
                                <Image src={previewUrl} alt="Image preview" fill className="object-contain rounded-md" />
                            </div>
                        ) : (
                            <>
                                <UploadCloud className="h-8 w-8 text-muted-foreground" />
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
                        <Textarea id="image-description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="A brief description of the image." />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="image-alt">Alt Text</Label>
                        <Input id="image-alt" value={altText} onChange={(e) => setAltText(e.target.value)} placeholder="Descriptive text for screen readers." />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="image-tags">Tags</Label>
                        <Input id="image-tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="e.g., marketing, product, banner"/>
                        <p className="text-xs text-muted-foreground">Separate tags with commas.</p>
                    </div>
                </div>
                <SheetFooter>
                    <Button variant="outline" onClick={handleClose}>Cancel</Button>
                    <Button onClick={handleSaveFile} disabled={!file}>
                        <Save className="mr-2 h-4 w-4" /> Save to Library
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
};
