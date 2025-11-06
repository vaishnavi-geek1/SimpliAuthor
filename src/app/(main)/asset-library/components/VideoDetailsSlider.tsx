'use client';

import { useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { formatBytes } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { Save, Wand2 } from 'lucide-react';
import { Asset } from '../types';

interface VideoDetailsSliderProps {
  asset: Asset | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (updatedAsset: Asset) => void;
}

const formatDuration = (seconds: number | null) => {
    if (seconds === null) return 'N/A';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

export const VideoDetailsSlider = ({ asset, open, onOpenChange, onSave }: VideoDetailsSliderProps) => {
    const [formData, setFormData] = useState<Partial<Asset>>({});
    const [computedDimensions, setComputedDimensions] = useState<{ width: number; height: number } | null>(null);
    const [computedDuration, setComputedDuration] = useState<number | null>(null);
    const { toast } = useToast();

    useEffect(() => {
        if (asset) {
            setFormData({
                name: asset.name,
                description: asset.description,
                tags: asset.tags,
            });
            if (asset.url) {
                // Compute video intrinsic dimensions when metadata is loaded
                const video = document.createElement('video');
                video.src = asset.url;
                video.addEventListener('loadedmetadata', () => {
                    setComputedDimensions({ width: video.videoWidth, height: video.videoHeight });
                    if (asset.duration == null || asset.duration === 0) {
                        setComputedDuration(Math.floor(video.duration));
                    }
                });
            } else {
                setComputedDimensions(asset.dimensions || null);
            }
        }
    }, [asset]);

    if (!asset || !asset.type.startsWith('video')) return null;

    const handleFormChange = (field: keyof typeof formData, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleTagChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const tags = e.target.value.split(',').map(tag => tag.trim());
        handleFormChange('tags', tags);
    }
    
    const handleSaveChanges = () => {
        if (!asset) return;
        // Prevent file extension change or removal
        if (formData.name && typeof formData.name === 'string') {
            const originalExt = (asset.name.includes('.') ? asset.name.substring(asset.name.lastIndexOf('.')) : '').toLowerCase();
            const hasNewExt = formData.name.includes('.');
            const newExt = hasNewExt ? formData.name.substring(formData.name.lastIndexOf('.')).toLowerCase() : '';
            if (!hasNewExt) {
                toast({
                    variant: 'destructive',
                    title: 'Invalid File Name',
                    description: 'File extension is required and cannot be removed for videos.',
                });
                return;
            }
            if (originalExt && newExt && originalExt !== newExt) {
                toast({
                    variant: 'destructive',
                    title: 'Invalid File Name',
                    description: 'Changing the file extension is not allowed for videos.',
                });
                return;
            }
        }
        const updatedAsset: Asset = {
            ...asset,
            ...formData,
            tags: formData.tags || [],
        };
        onSave(updatedAsset);
        toast({
            title: "Asset Updated",
            description: `${updatedAsset.name} has been updated successfully.`,
        });
        onOpenChange(false);
    }

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="sm:max-w-lg overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>Video Details</SheetTitle>
                     <SheetDescription>
                        {asset.type} - {formatBytes(asset.size)}
                    </SheetDescription>
                </SheetHeader>
                <div className="py-6 space-y-6">
                    <div className="relative aspect-video rounded-lg overflow-hidden border">
                       <video src={asset.url} controls className="w-full h-full" />
                    </div>
                    
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="video-name">File Name</Label>
                            <Input id="video-name" value={formData.name || ''} onChange={(e) => handleFormChange('name', e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="video-description">Description</Label>
                            <Textarea id="video-description" value={formData.description || ''} onChange={(e) => handleFormChange('description', e.target.value)} placeholder="A brief description of the video." />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="video-tags">Tags</Label>
                            <Input id="video-tags" value={formData.tags?.join(', ') || ''} onChange={handleTagChange} placeholder="e.g., tutorial, marketing, demo"/>
                            <p className="text-xs text-muted-foreground">Separate tags with commas.</p>
                        </div>
                    </div>
                    
                    <Separator />
                    
                    <div className="space-y-4 text-sm">
                        <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">Video URL</span>
                            <a href={asset.url} target="_blank" rel="noreferrer" className="font-medium text-primary truncate max-w-[60%]">
                                {asset.url}
                            </a>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">Dimensions</span>
                            <span className="font-medium">{(asset.dimensions?.width || computedDimensions?.width || '?')} x {(asset.dimensions?.height || computedDimensions?.height || '?')} px</span>
                        </div>
                         <div className="flex justify-between">
                            <span className="text-muted-foreground">Duration</span>
                            <span className="font-medium">{formatDuration(asset.duration ?? computedDuration)}</span>
                        </div>
                         <div className="flex justify-between">
                            <span className="text-muted-foreground">Uploaded By</span>
                            <span className="font-medium">{asset.uploadedBy}</span>
                        </div>
                         <div className="flex justify-between">
                            <span className="text-muted-foreground">Upload Date</span>
                            <span className="font-medium">{format(asset.uploadedAt, 'PPp')}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">AI Generated</span>
                            <span className={cn("font-medium flex items-center gap-1", asset.isAiGenerated ? 'text-primary' : 'text-foreground')}>
                                {asset.isAiGenerated && <Wand2 className="h-3.5 w-3.5" />}
                                {asset.isAiGenerated ? 'Yes' : 'No'}
                            </span>
                        </div>
                    </div>
                </div>
                 <SheetFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSaveChanges}><Save className="mr-2 h-4 w-4" /> Save Changes</Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    )
}
