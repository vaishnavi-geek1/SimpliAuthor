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

interface UploadFileSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (asset: Asset) => void;
}

export const UploadFileSheet = ({ open, onOpenChange, onSave }: UploadFileSheetProps) => {
    const [file, setFile] = useState<File | null>(null);
    const [description, setDescription] = useState('');
    const [tags, setTags] = useState('');
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
        }
    };

    const handleSaveFile = () => {
        if (!file) {
            toast({ variant: 'destructive', title: 'No file selected.' });
            return;
        }

        const newAsset: Asset = {
            id: `file_${crypto.randomUUID()}`,
            name: file.name,
            description: description,
            alt: description,
            type: file.type,
            source: 'upload',
            size: file.size,
            uploadedBy: 'Current User', // Replace with actual user
            uploadedAt: new Date(),
            url: URL.createObjectURL(file), // This is temporary
            duration: null,
            dimensions: null,
            tags: tags.split(',').map(t => t.trim()).filter(t => t),
            isAiGenerated: false,
            exif: null,
        };

        onSave(newAsset);
        handleClose();
        toast({ title: 'File Uploaded', description: `${file.name} has been added to the library.` });
    };

    const handleClose = () => {
        setFile(null);
        setDescription('');
        setTags('');
        onOpenChange(false);
    };

    return (
        <Sheet open={open} onOpenChange={handleClose}>
            <SheetContent className="sm:max-w-md">
                <SheetHeader>
                    <SheetTitle>Upload a File</SheetTitle>
                    <SheetDescription>Add a new document or other file to your asset library.</SheetDescription>
                </SheetHeader>
                <div className="py-6 space-y-4">
                    <div
                        className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <UploadCloud className="h-8 w-8 text-muted-foreground" />
                        <p className="mt-2 text-sm text-muted-foreground">
                            {file ? file.name : 'Click to select a file'}
                        </p>
                        <Input
                            ref={fileInputRef}
                            type="file"
                            className="hidden"
                            onChange={handleFileSelect}
                        />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="file-description">Description</Label>
                        <Textarea id="file-description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="A brief description of the file." />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="file-tags">Tags</Label>
                        <Input id="file-tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="e.g., guide, internal, hr"/>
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
