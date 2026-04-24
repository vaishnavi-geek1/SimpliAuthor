'use client';

import { useState, useRef } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { UploadCloud, Save, Loader2 } from 'lucide-react';
import { Asset } from '../types';
import { uploadFile, getFiles, updateFile } from '@/features/file-library/api/files.api';

interface UploadFileSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (asset: Asset) => void;
}

export const UploadFileSheet = ({ open, onOpenChange, onSave }: UploadFileSheetProps) => {
    const [file, setFile] = useState<File | null>(null);
    const [description, setDescription] = useState('');
    const [tags, setTags] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    const [validationError, setValidationError] = useState<string | null>(null);
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            // Reject images and videos in Files category
            if (selectedFile.type.startsWith('image/') || selectedFile.type.startsWith('video/')) {
                toast({ variant: 'destructive', title: 'Invalid File Type', description: 'Please select a document or other non-media file.' });
                return;
            }
            // Check file size (limit to 10MB)
            if (selectedFile.size > 10 * 1024 * 1024) {
                toast({ variant: 'destructive', title: 'File Too Large', description: 'Please select a file smaller than 10MB.' });
                return;
            }

            setFile(selectedFile);
        }
    };

    const handleSaveFile = async () => {
        setValidationError(null);
        if (!file) {
            setValidationError('No file selected. Please click the area above to select a file.');
            return;
        }

        setIsUploading(true);
        try {
            // Duplicate name detection within files (documents)
            try {
                const existing = await getFiles(1, 1, undefined, { name: file.name });
                const exists = (existing.data?.files || []).some(f => (f.originalFilename || '').toLowerCase() === file.name.toLowerCase());
                if (exists) {
                    const append = window.confirm('A file with this name already exists. Click OK to auto-append a timestamp, or Cancel to choose another name.');
                    if (append) {
                        const ext = file.name.includes('.') ? file.name.substring(file.name.lastIndexOf('.')) : '';
                        const base = file.name.replace(ext, '');
                        const newName = `${base}-${Date.now()}${ext}`;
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
            let fullUrl = uploadedFile.fileUrl || '';
            if (uploadedFile.fileUrl && uploadedFile.fileUrl.startsWith('/api/')) {
                const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
                fullUrl = `${baseUrl}${uploadedFile.fileUrl}`;
            }

            // Persist metadata (description, tags) on the uploaded file
            try {
                const uploadedId = uploadedFile.id || uploadedFile.fileId;
                if (uploadedId) {
                    await updateFile({
                        fileId: uploadedId,
                        description: description || "",
                        tag: (tags && tags.split(',').map(t => t.trim()).filter(Boolean).join(', ')) || "",
                    });
                }
            } catch (metaErr) {
                // Non-fatal: continue, but inform user
                console.warn('Failed to persist file metadata after upload:', metaErr);
            }

            const newAsset: Asset = {
                id: uploadedFile.id || uploadedFile.fileId || crypto.randomUUID(),
                name: uploadedFile.originalFilename || file.name,
                description: description,
                alt: file.name,
                type: file.type,
                source: 'upload',
                size: uploadedFile.fileSize || file.size,
                uploadedBy: 'Current User', // Replace with actual user
                uploadedAt: new Date(),
                url: fullUrl,
                duration: null,
                dimensions: null,
                tags: tags.split(',').map(t => t.trim()).filter(t => t),
                isAiGenerated: false,
                exif: null,
            };

            onSave(newAsset);
            handleClose();
            toast({ title: 'File Uploaded', description: `${file.name} has been added to the library.` });
        } catch (error) {
            console.error('Upload failed:', error);
            let description =
                'Failed to upload file. Please try again.';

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
        setFile(null);
        setDescription('');
        setTags('');
        setValidationError(null);
        onOpenChange(false);
    };

    return (
        <Sheet open={open} onOpenChange={handleClose}>
            <SheetContent className="sm:max-w-md overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>Upload a File</SheetTitle>
                    <SheetDescription>Add a new document or other file to your asset library.</SheetDescription>
                </SheetHeader>
                {validationError && (
                    <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-md" role="alert">
                        <p className="text-sm text-red-700 font-semibold">{validationError}</p>
                    </div>
                )}
                <div className="py-6 space-y-4">
                    <div
                        className="group flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg cursor-pointer hover:border-primary hover:bg-primary/5 transition-all duration-300 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                        onClick={() => fileInputRef.current?.click()}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                fileInputRef.current?.click();
                            }
                        }}
                        tabIndex={0}
                        role="button"
                        aria-label="Click or press enter to select a file"
                    >
                        {file ? (
                            <>
                                <UploadCloud className="h-8 w-8 text-muted-foreground transition-transform duration-300 group-hover:scale-110 group-hover:text-primary" />
                                <p className="mt-2 text-sm text-muted-foreground">{file.name}</p>
                                <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(2)} KB</p>
                            </>
                        ) : (
                            <>
                                <UploadCloud className="h-8 w-8 text-muted-foreground transition-transform duration-300 group-hover:scale-110 group-hover:text-primary" />
                                <p className="mt-2 text-sm text-muted-foreground">Click to select a file</p>
                            </>
                        )}
                        <Input
                            ref={fileInputRef}
                            type="file"
                            className="hidden"
                            onChange={handleFileSelect}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="file-description">Description</Label>
                        <Textarea id="file-description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="A brief description of the file." className="focus-visible:ring-primary" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="file-tags">Tags</Label>
                        <Input id="file-tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="e.g. guide, internal, hr" className="focus-visible:ring-primary" />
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