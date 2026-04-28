import Image from "next/image";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useUploadScormEditorMedia } from "@/features/scorm/api/use-scorm";
import { useToast } from "@/hooks/use-toast";
import { Loader2, RefreshCw, UploadCloud } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import AuthImage from "./AuthImage";
import { Button } from "@/components/ui/button";
import { formatBytes } from "@/lib/utils";


const ACCEPTED_MIME = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

async function convertToJpeg(file: File): Promise<File> {
    return new Promise((resolve, reject) => {
        const img = new window.Image();
        const url = URL.createObjectURL(file);
        img.onload = () => {
            URL.revokeObjectURL(url);
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            const ctx = canvas.getContext('2d');
            if (!ctx) return reject(new Error('Canvas not supported'));
            ctx.drawImage(img, 0, 0);
            canvas.toBlob(blob => {
                if (!blob) return reject(new Error('Conversion failed'));
                resolve(new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), { type: 'image/jpeg' }));
            }, 'image/jpeg', 0.92);
        };
        img.onerror = () => reject(new Error('Failed to load image for conversion'));
        img.src = url;
    });
}


export default function ReplaceImageSheet({
    sessionId,
    target,
    onClose,
    onSuccess,
}: {
    sessionId: string;
    target: { id: string; name: string; mediaId: string; thumbnailSrc: string } | null;
    onClose: () => void;
    onSuccess: () => void;
}) {
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [fileError, setFileError] = useState<string | null>(null);
    const replaceInputRef = useRef<HTMLInputElement>(null);
    const { toast } = useToast();
    const { mutateAsync: uploadMedia, isPending } = useUploadScormEditorMedia();

    // Clean up preview on close / target change
    useEffect(() => {
        return () => { if (previewUrl) URL.revokeObjectURL(previewUrl); };
    }, [previewUrl]);

    const reset = useCallback(() => {
        setSelectedFile(null);
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
        setFileError(null);
    }, [previewUrl]);

    const handleClose = useCallback(() => { reset(); onClose(); }, [reset, onClose]);

    const handleFileSelect = useCallback((file: File) => {
        setFileError(null);
        if (!file.type.startsWith('image/')) {
            setFileError('Please select a valid image file.');
            return;
        }
        if (!ACCEPTED_MIME.includes(file.type) && !file.name.toLowerCase().match(/\.(jpg|jpeg|png|webp)$/)) {
            setFileError('Only JPG, JPEG, and PNG files are accepted.');
            return;
        }
        setSelectedFile(file);
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(URL.createObjectURL(file));
    }, [previewUrl]);

    const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        const file = e.dataTransfer.files?.[0];
        if (file) handleFileSelect(file);
    }, [handleFileSelect]);

    const handleConfirm = useCallback(async () => {
        if (!selectedFile || !target || !sessionId) return;

        let fileToUpload = selectedFile;

        // Determine original file extension from mediaId
        const originalExt = (target.mediaId.split('.').pop() ?? 'jpg').toLowerCase();
        const newExt = selectedFile.name.split('.').pop()?.toLowerCase() ?? '';
        const needsConversion = newExt !== originalExt && (originalExt === 'jpg' || originalExt === 'jpeg');

        if (needsConversion) {
            try {
                fileToUpload = await convertToJpeg(selectedFile);
            } catch {
                toast({ variant: 'destructive', title: 'Conversion failed', description: 'Could not convert image to required format.' });
                return;
            }
        }

        try {
            await uploadMedia({ sessionId, mediaId: target.mediaId, file: fileToUpload });
            toast({ title: 'Image replaced', description: `${target.name} has been updated.` });
            handleClose();
            onSuccess();
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Upload failed.';
            toast({ variant: 'destructive', title: 'Upload failed', description: msg });
        }
    }, [selectedFile, target, sessionId, uploadMedia, handleClose, onSuccess, toast]);

    const originalExt = target ? (target.mediaId.split('.').pop() ?? 'jpg').toLowerCase() : 'jpg';
    const newExt = selectedFile?.name.split('.').pop()?.toLowerCase() ?? '';
    const willConvert = !!selectedFile && newExt !== originalExt && (originalExt === 'jpg' || originalExt === 'jpeg');

    return (
        <Sheet open={!!target} onOpenChange={open => !open && handleClose()}>
            <SheetContent className="sm:max-w-md flex flex-col overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>
                        Replace Image
                    </SheetTitle>
                    <SheetDescription>
                        Upload a replacement for <span className="font-medium text-foreground">{target?.name}</span>.
                        Accepted formats: JPG, JPEG, PNG.
                    </SheetDescription>
                </SheetHeader>

                <div className="flex-1 py-6 space-y-5">
                    {/* Current image */}
                    {target && (
                        <div 
                            className="group relative cursor-pointer"
                            onClick={() => replaceInputRef.current?.click()}
                        >
                            <p className="text-xs font-medium text-muted-foreground mb-2">Current Image</p>
                            <div className="relative">
                                <AuthImage
                                    src={target.thumbnailSrc}
                                    alt={target.name}
                                    width={240}
                                    height={160}
                                    className="w-full h-40 object-contain rounded-md border bg-muted transition-opacity group-hover:opacity-80"
                                />
                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <div className="bg-black/50 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm">
                                        Click to replace
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Drop zone */}
                    <div>
                        <p className="text-xs font-medium text-muted-foreground mb-2">New Image</p>
                        <div
                            role="button"
                            tabIndex={0}
                            className={`flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-8 cursor-pointer transition-colors
                ${fileError ? 'border-destructive bg-destructive/5' : 'border-border hover:border-primary/50 hover:bg-muted/40'}`}
                            onClick={() => replaceInputRef.current?.click()}
                            onDrop={handleDrop}
                            onDragOver={e => e.preventDefault()}
                            onKeyDown={e => e.key === 'Enter' && replaceInputRef.current?.click()}
                        >
                            {previewUrl ? (
                                <Image src={previewUrl} alt="preview" className="max-h-36 rounded-md object-contain" width={300} height={144} unoptimized />
                            ) : (
                                <>
                                    <UploadCloud className="h-8 w-8 text-muted-foreground" />
                                    <p className="text-sm text-muted-foreground text-center">
                                        Drag &amp; drop or <span className="text-primary font-medium">click to browse</span>
                                    </p>
                                    <p className="text-xs text-muted-foreground/70">JPG, JPEG, PNG only</p>
                                </>
                            )}
                        </div>
                        <input
                            ref={replaceInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={e => { const f = e.target.files?.[0]; if (f) handleFileSelect(f); e.target.value = ''; }}
                        />
                        {fileError && <p className="mt-1 text-xs text-destructive" role="alert">{fileError}</p>}
                        {selectedFile && !fileError && (
                            <p className="mt-1 text-xs text-muted-foreground">{selectedFile.name} &bull; {formatBytes(selectedFile.size)}</p>
                        )}
                    </div>

                    {/* Conversion notice */}
                    {willConvert && (
                        <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-800 dark:bg-amber-900/20 dark:text-amber-200">
                            Your file will be automatically converted from <strong>.{newExt}</strong> to <strong>.{originalExt}</strong> before uploading to match the original format.
                        </div>
                    )}
                </div>

                <SheetFooter className="gap-2">
                    <Button type="button" variant="outline" onClick={handleClose} disabled={isPending}>Cancel</Button>
                    <Button onClick={handleConfirm} disabled={!selectedFile || !!fileError || isPending}>
                        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isPending ? 'Uploading…' : 'Replace Image'}
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}