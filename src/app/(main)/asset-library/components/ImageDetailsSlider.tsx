'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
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
import { Save, Camera, Wand2 } from 'lucide-react';
import { Asset } from '../types';

interface ImageDetailsSliderProps {
  asset: Asset | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (updatedAsset: Asset) => void;
}

export const ImageDetailsSlider = ({ asset, open, onOpenChange, onSave }: ImageDetailsSliderProps) => {
    const [formData, setFormData] = useState<Partial<Asset>>({});
    const [computedDimensions, setComputedDimensions] = useState<{ width: number; height: number } | null>(null);
    const { toast } = useToast();

    const isSvgAsset = (a?: Asset | null) => {
        if (!a) return false;
        const type = (a.type || '').toLowerCase();
        const name = (a.name || '').toLowerCase();
        return type.includes('svg') || name.endsWith('.svg');
    };

    useEffect(() => {
        if (asset) {
            setFormData({
                name: asset.name,
                description: asset.description,
                alt: asset.alt,
                tags: asset.tags,
            });
            // console.log(asset);
            // Compute dimensions client-side if missing
            if (!asset.dimensions && asset.url) {
                const img = new window.Image();
                img.src = asset.url;
                img.onload = () => {
                    setComputedDimensions({ width: img.naturalWidth, height: img.naturalHeight });
                };
            } else {
                setComputedDimensions(asset.dimensions || null);
            }
        }
    }, [asset]);

    if (!asset || !asset.type.startsWith('image')) return null;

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
                    description: 'File extension is required and cannot be removed for images.',
                });
                return;
            }
            if (originalExt && newExt && originalExt !== newExt) {
                toast({
                    variant: 'destructive',
                    title: 'Invalid File Name',
                    description: 'Changing the file extension is not allowed for images.',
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
                    <SheetTitle>Image Details</SheetTitle>
                     <SheetDescription>
                        {asset.type} - {formatBytes(asset.size)}
                    </SheetDescription>
                </SheetHeader>
                <div className="py-6 space-y-6">
                    <div className="relative aspect-video rounded-lg overflow-hidden border">
                        {isSvgAsset(asset) ? (
                            <img src={asset.url} alt={formData.alt || asset.alt || asset.name} className="absolute inset-0 w-full h-full object-contain" />
                        ) : (
                            <Image src={asset.url} alt={formData.alt || asset.alt || asset.name} fill />
                        )}
                    </div>
                    
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="asset-name">File Name</Label>
                            <Input id="asset-name" value={formData.name || ''} onChange={(e) => handleFormChange('name', e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="asset-description">Description</Label>
                            <Textarea id="asset-description" value={formData.description || ''} onChange={(e) => handleFormChange('description', e.target.value)} placeholder="A brief description of the image." />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="asset-alt">Alt Text</Label>
                            <Input id="asset-alt" value={formData.alt || ''} onChange={(e) => handleFormChange('alt', e.target.value)} placeholder="Descriptive text for screen readers."/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="asset-tags">Tags</Label>
                            <Input id="asset-tags" value={formData.tags?.join(', ') || ''} onChange={handleTagChange} placeholder="e.g., product, marketing, banner"/>
                            <p className="text-xs text-muted-foreground">Separate tags with commas.</p>
                        </div>
                    </div>
                    
                    <Separator />
                    
                    <div className="space-y-4 text-sm">
                         <div className="flex justify-between">
                            <span className="text-muted-foreground">Dimensions</span>
                            <span className="font-medium">
                                {(asset.dimensions?.width || computedDimensions?.width || '?')} x {(asset.dimensions?.height || computedDimensions?.height || '?')} px
                            </span>
                        </div>
                         <div className="flex justify-between">
                            <span className="text-muted-foreground">Uploaded By</span>
                            <span className="font-medium">{asset.uploadedBy}</span>
                        </div>
                         <div className="flex justify-between">
                            <span className="text-muted-foreground">Upload Date</span>
                            <span className="font-medium">{format(asset.uploadedAt, "PP")}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-muted-foreground">AI Generated</span>
                            <span className={cn("font-medium flex items-center gap-1", asset.isAiGenerated ? 'text-primary' : 'text-foreground')}>
                                {asset.isAiGenerated && <Wand2 className="h-3.5 w-3.5" />}
                                {asset.isAiGenerated ? 'Yes' : 'No'}
                            </span>
                        </div>
                    </div>
                    {asset.exif && (
                        <div>
                            <Separator className="my-4" />
                            <h4 className="font-semibold text-base mb-3 flex items-center gap-2"><Camera className="h-4 w-4" /> Metadata (EXIF)</h4>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Camera</span>
                                    <span className="font-mono text-xs">{asset.exif.camera}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Exposure</span>
                                    <span className="font-mono text-xs">{asset.exif.exposure}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">ISO</span>
                                    <span className="font-mono text-xs">{asset.exif.iso}</span>
                                </div>
                                 <div className="flex justify-between">
                                    <span className="text-muted-foreground">Focal Length</span>
                                    <span className="font-mono text-xs">{asset.exif.focalLength}</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                 <SheetFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={handleSaveChanges}><Save className="mr-2 h-4 w-4" /> Save Changes</Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    )
}
