'use client';

import { useState, useRef } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { UploadCloud, Save, Loader2, Music } from 'lucide-react';
import { Asset } from '../types';
import { uploadFile, getFiles, updateFile } from '@/features/file-library/api/files.api';

interface UploadAudioSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (asset: Asset) => void;
}

export const UploadAudioSheet = ({ open, onOpenChange, onSave }: UploadAudioSheetProps) => {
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
            const fileName = selectedFile.name.toLowerCase();
            const isSupportedAudio = 
                selectedFile.type.startsWith('audio/') || 
                /\.(mp3|wav|m4a|ogg|opus|oga)$/i.test(fileName);

            if (!isSupportedAudio) {
                toast({
                    variant: 'destructive',
                    title: 'Invalid File Type',
                    description: 'Please select a supported audio file (MP3, WAV, M4A, OGG, etc.).'
                });
                return;
            }
            // Check file size (limit to 100MB for audio to be consistent with other blocks)
            if (selectedFile.size > 100 * 1024 * 1024) {
                toast({
                    variant: 'destructive',
                    title: 'File Too Large',
                    description: 'Please select a file smaller than 100MB.'
                });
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
            const uploadedFile = await uploadFile(file);

            // Construct full URL if fileUrl is relative
            let fullUrl = uploadedFile.fileUrl || '';
            if (uploadedFile.fileUrl && uploadedFile.fileUrl.startsWith('/api/')) {
                const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
                fullUrl = `${baseUrl}${uploadedFile.fileUrl}`;
            }

            // Persist metadata (description, tags)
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
                console.warn('Failed to persist metadata:', metaErr);
            }

            const newAsset: Asset = {
                id: uploadedFile.id || uploadedFile.fileId || crypto.randomUUID(),
                name: uploadedFile.originalFilename || file.name,
                description: description,
                alt: file.name,
                type: file.type,
                source: 'upload',
                size: uploadedFile.fileSize || file.size,
                uploadedBy: 'Current User',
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
            toast({ title: 'Audio Uploaded', description: `${file.name} has been added to the library.` });
        } catch (error) {
            console.error('Upload failed:', error);
            toast({
                variant: 'destructive',
                title: 'Upload Failed',
                description: 'Failed to upload audio file. Please try again.'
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
                    <SheetTitle>Upload Audio</SheetTitle>
                    <SheetDescription>Add a new audio track to your asset library.</SheetDescription>
                </SheetHeader>

                {validationError && (
                    <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                        <p className="text-sm text-red-700 font-semibold">{validationError}</p>
                    </div>
                )}

                <div className="py-6 space-y-4">
                    <div
                        className="group flex flex-col items-center justify-center w-full p-10 border-2 border-dashed rounded-xl cursor-pointer hover:border-emerald-500 hover:bg-emerald-50/30 transition-all duration-300"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        {file ? (
                            <>
                                <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center mb-3">
                                    <Music className="h-6 w-6 text-emerald-600" />
                                </div>
                                <p className="text-sm font-semibold text-slate-700">{file.name}</p>
                                <p className="text-xs text-slate-500 mt-1">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                            </>
                        ) : (
                            <>
                                 <UploadCloud className="h-10 w-10 text-slate-300 group-hover:text-emerald-500 transition-colors mb-3" />
                                 <p className="text-sm font-medium text-slate-600">Click to select audio file</p>
                                 <p className="text-xs text-slate-400 mt-1">MP3, WAV, M4A, OGG, OPUS, OGA (Max 100MB)</p>
                             </>
                         )}
                         <Input
                             ref={fileInputRef}
                             type="file"
                             accept=".mp3,.wav,.m4a,.ogg,.opus,.oga,audio/*"
                             className="hidden"
                             onChange={handleFileSelect}
                         />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="audio-description">Description</Label>
                        <Textarea
                            id="audio-description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="e.g. Background narration for Module 1"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="audio-tags">Tags</Label>
                        <Input
                            id="audio-tags"
                            value={tags}
                            onChange={(e) => setTags(e.target.value)}
                            placeholder="e.g. narration, voiceover"
                        />
                    </div>
                </div>

                <SheetFooter>
                    <Button variant="outline" onClick={handleClose} disabled={isUploading}>Cancel</Button>
                    <Button
                        onClick={handleSaveFile}
                        disabled={!file || isUploading}
                    >
                        {isUploading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Uploading...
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
