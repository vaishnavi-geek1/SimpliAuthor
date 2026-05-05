import React, { useRef } from 'react';
import { Block, AttachmentContent } from '@/types/course';
import { BlockEditorProps } from '../registry';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Upload, File, Trash2, Loader2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useAttachmentUpload } from '@/features/editor/hooks/useAttachmentUpload';
import { getFileDetails } from '@/features/file-library/api/files.api';
import { formatBytes, cn } from '@/lib/utils';

const AttachmentEditor: React.FC<BlockEditorProps> = ({ block, onBlockUpdate, lesson, onUploadingChange }) => {
    const content = (block.content as AttachmentContent) || { fileId: '' };
    const { uploadFile, deleteFile, isUploading } = useAttachmentUpload(lesson?.id);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = React.useState(false);
    const [pendingAction, setPendingAction] = React.useState<'remove' | 'replace' | null>(null);

    // Fetch file details if missing but fileId exists
    React.useEffect(() => {
        const fetchDetails = async () => {
            if (content.fileId && (!content.originalFilename || content.originalFilename === '')) {
                try {
                    const response = await getFileDetails(content.fileId);
                    if (response.success && response.data) {
                        onBlockUpdate({
                            ...block,
                            content: {
                                ...content,
                                originalFilename: response.data.originalFilename,
                                fileSize: response.data.fileSize,
                                contentType: response.data.contentType,
                            }
                        });
                    }
                } catch (error) {
                    console.error('Failed to fetch file details:', error);
                }
            }
        };

        fetchDetails();
    }, [content.fileId, content.originalFilename]);

    const handleChange = (updates: Partial<AttachmentContent>) => {
        onBlockUpdate({
            ...block,
            content: { ...content, ...updates }
        });
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        onUploadingChange?.(true);
        const data = await uploadFile(file);
        onUploadingChange?.(false);

        if (data) {
            if (content.fileId) {
                await deleteFile(content.fileId);
            }

            const nameWithoutExt = data.originalFilename.replace(/\.[^/.]+$/, "");

            handleChange({
                fileId: data.fileId,
                displayName: content.displayName || nameWithoutExt,
                description: content.description || "Download file",
                allowDownload: true,
                // Keep metadata for UI preview
                originalFilename: data.originalFilename,
                fileSize: data.fileSize,
                contentType: data.contentType,
            });
        }

        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const confirmAction = (action: 'remove' | 'replace') => {
        setPendingAction(action);
        setDeleteConfirmOpen(true);
    };

    const handleConfirm = () => {
        setDeleteConfirmOpen(false);
        if (pendingAction === 'replace') {
            fileInputRef.current?.click();
        } else if (pendingAction === 'remove') {
            executeRemoveFile();
        }
    };

    const executeRemoveFile = async () => {
        if (content.fileId) {
            await deleteFile(content.fileId);
        }
        handleChange({
            fileId: '',
            displayName: '',
            description: '',
            allowDownload: true,
            originalFilename: '',
            fileSize: 0,
            contentType: '',
        });
    };

    return (
        <div className="space-y-6 p-6 bg-slate-50/50 rounded-xl border border-slate-100 shadow-sm">
            <div className="space-y-4">
                <Label className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                    Resource File
                </Label>

                {!content.fileId ? (
                    <div
                        onClick={() => !isUploading && fileInputRef.current?.click()}
                        className={cn(
                            "group cursor-pointer relative border-2 border-dashed border-slate-200 rounded-2xl p-10 transition-all hover:border-emerald-500/50 hover:bg-emerald-50/30 flex flex-col items-center justify-center gap-4",
                            isUploading && "pointer-events-none opacity-60"
                        )}
                    >
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            className="hidden"
                        />

                        <div className="w-16 h-16 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center transition-transform group-hover:scale-110 group-hover:rotate-3">
                            {isUploading ? (
                                <Loader2 className="h-8 w-8 text-emerald-500 animate-spin" />
                            ) : (
                                <Upload className="h-8 w-8 text-slate-400 group-hover:text-emerald-500 transition-colors" />
                            )}
                        </div>

                        <div className="text-center space-y-1">
                            <p className="text-sm font-semibold text-slate-700">
                                {isUploading ? "Uploading file..." : "Click to upload resource"}
                            </p>
                            <p className="text-xs text-slate-400">
                                Maximum file size: 100MB
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="relative group overflow-hidden bg-white border border-slate-200 rounded-2xl p-4 transition-all hover:shadow-md hover:border-emerald-500/30">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                                <File className="h-6 w-6" />
                            </div>

                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-slate-800 truncate" title={content.originalFilename || content.displayName || 'Attached File'}>
                                    {content.originalFilename || content.displayName || 'Attached File'}
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    disabled={isUploading}
                                    onClick={() => confirmAction('replace')}
                                    className="h-9 w-9 rounded-lg hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
                                    title="Replace file"
                                >
                                    {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    disabled={isUploading}
                                    onClick={() => confirmAction('remove')}
                                    className="h-9 w-9 rounded-lg hover:bg-red-50 hover:text-red-600 transition-colors text-slate-400"
                                    title="Remove file"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>

                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            className="hidden"
                        />
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                <div className="space-y-3">
                    <Label htmlFor="display-name" className="text-sm font-bold text-slate-800">
                        Display Name
                    </Label>
                    <Input
                        id="display-name"
                        placeholder="e.g. Supplementary Guide"
                        value={content.displayName || ''}
                        onChange={(e) => handleChange({
                            displayName: e.target.value
                        })}
                        className="bg-white border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20 transition-all rounded-lg h-11"
                    />
                </div>

                <div className="space-y-3">
                    <Label htmlFor="description" className="text-sm font-bold text-slate-800">
                        Description (Optional)
                    </Label>
                    <Input
                        id="description"
                        placeholder="Briefly describe this resource..."
                        value={content.description || ''}
                        onChange={(e) => handleChange({ description: e.target.value })}
                        className="bg-white border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20 transition-all rounded-lg h-11"
                    />
                </div>
            </div>

            <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action will permanently delete the current file from the system. If this file is used in any other blocks or lessons, it will be removed from there as well.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => setPendingAction(null)}>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleConfirm} className="bg-red-600 hover:bg-red-700 text-white">
                            Continue
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
};

export default AttachmentEditor;
