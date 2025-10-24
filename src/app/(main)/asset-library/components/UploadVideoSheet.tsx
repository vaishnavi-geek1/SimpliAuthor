'use client';

import { useState, useRef } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { UploadCloud, Save } from 'lucide-react';
import { Asset } from '../types';

interface UploadVideoSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (asset: Asset) => void;
}

export const UploadVideoSheet = ({ open, onOpenChange, onSave }: UploadVideoSheetProps) => {
    const [file, setFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [description, setDescription] = useState('');
    const [tags, setTags] = useState('');
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            if (!selectedFile.type.startsWith('video/')) {
                toast({ variant: 'destructive', title: 'Invalid File Type', description: 'Please select a video file.' });
                return;
            }
            setFile(selectedFile);
            setPreviewUrl(URL.createObjectURL(selectedFile));
        }
    };

    const handleSaveFile = () => {
        if (!file) {
            toast({ variant: 'destructive', title: 'No video selected.' });
            return;
        }

        const newAsset: Asset = {
            id: `upload_${crypto.randomUUID()}`,
            name: file.name,
            description: description,
            alt: description, // using description as alt for video
            type: file.type,
            source: 'upload',
            size: file.size,
            uploadedBy: 'Current User',
            uploadedAt: new Date(),
            url: URL.createObjectURL(file),
            duration: null, // This would require a library to read video metadata
            dimensions: null,
            tags: tags.split(',').map(t => t.trim()).filter(t => t),
            isAiGenerated: false,
            exif: null,
        };

        onSave(newAsset);
        handleClose();
        toast({ title: 'Video Uploaded', description: `${file.name} has been added to the library.` });
    };

    const handleClose = () => {
        setFile(null);
        setPreviewUrl(null);
        setDescription('');
        setTags('');
        onOpenChange(false);
    };

    return (
        <Sheet open={open} onOpenChange={handleClose}>
            <SheetContent className="sm:max-w-md">
                <SheetHeader>
                    <SheetTitle>Upload a Video</SheetTitle>
                    <SheetDescription>Add a new video to your asset library.</SheetDescription>
                </SheetHeader>
                <div className="py-6 space-y-4">
                    <div
                        className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 aspect-video"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        {previewUrl ? (
                             <video src={previewUrl} controls className="w-full h-full rounded-md" />
                        ) : (
                            <>
                                <UploadCloud className="h-8 w-8 text-muted-foreground" />
                                <p className="mt-2 text-sm text-muted-foreground">Click to select a video</p>
                            </>
                        )}
                        <Input
                            ref={fileInputRef}
                            type="file"
                            accept="video/*"
                            className="hidden"
                            onChange={handleFileSelect}
                        />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="video-upload-description">Description</Label>
                        <Textarea id="video-upload-description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="A brief description of the video." />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="video-upload-tags">Tags</Label>
                        <Input id="video-upload-tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="e.g., tutorial, demo, marketing"/>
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
