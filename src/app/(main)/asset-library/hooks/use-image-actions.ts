import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useDeleteFile, useFileDetails, useUpdateFile } from '@/features/file-library/api/use-files';
import { Asset } from '../types';

export function useImageActions(refetch: () => void) {
    const { toast } = useToast();
    const deleteFileMutation = useDeleteFile();
    const updateFileMutation = useUpdateFile();
    const fileDetails = useFileDetails();

    const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
    const [assetToDelete, setAssetToDelete] = useState<Asset | null>(null);
    const [isImageSliderOpen, setIsImageSliderOpen] = useState(false);

    const enrichAssetWithDetails = (asset: Asset, details: any): Asset => {
        if (!details || !details.data) return asset;
        const d = details.data;
        const createdBy = d.createdByUser ? [d.createdByUser.firstName, d.createdByUser.lastName].filter(Boolean).join(' ') || d.createdByUser.email : asset.uploadedBy;
        
        let url = d.fileUrl || asset.url;
        if (url && url.startsWith('/')) {
            const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
            url = `${baseUrl}${url}`;
        }
        
        return {
            ...asset,
            name: d.originalFilename || asset.name,
            alt: d.altText || asset.alt,
            type: d.contentType || asset.type,
            size: typeof d.fileSize === 'number' ? d.fileSize : asset.size,
            uploadedBy: createdBy || asset.uploadedBy,
            url,
        };
    };

    const handleAssetClick = async (asset: Asset) => {
        setSelectedAsset(asset);
        setIsImageSliderOpen(true);
        try {
            const details = await fileDetails.mutateAsync(asset.id);
            setSelectedAsset((prev) => prev ? enrichAssetWithDetails(prev, details) : enrichAssetWithDetails(asset, details));
        } catch (e) {
            console.error('Failed to load file details for image:', e);
        }
    };

    const handleSaveAsset = async (updatedAsset: Asset) => {
        try {
            await updateFileMutation.mutateAsync({
                filename: updatedAsset.name,
                fileId: updatedAsset.id,
                altText: updatedAsset.alt || undefined,
                description: updatedAsset.description || undefined,
                tag: (updatedAsset.tags && updatedAsset.tags.length > 0) ? updatedAsset.tags.join(', ') : undefined,
            });
            
            setSelectedAsset((prev) => 
                prev && prev.id === updatedAsset.id 
                ? { ...prev, alt: updatedAsset.alt, description: updatedAsset.description, tags: updatedAsset.tags } 
                : prev
            );
            
            toast({ title: 'Saved', description: 'Image details updated successfully' });
            refetch();
        } catch (e) {
            const msg = e instanceof Error ? e.message : 'Failed to update image';
            toast({ title: 'Error', description: msg, variant: 'destructive' });
        }
    };

    const handleDeleteAsset = async () => {
        if (!assetToDelete) return;

        try {
            await deleteFileMutation.mutateAsync(assetToDelete.id);
            toast({
                title: "Success",
                description: "Image deleted successfully",
            });
            setAssetToDelete(null);
            refetch();
        } catch (error) {
            console.error('Failed to delete asset:', error);
            const raw = error instanceof Error ? error.message : String(error);
            const inUse = /in use|used in|referenced|associated/i.test(raw);
            const errorMessage = inUse 
                ? 'This image is used in a course or lesson and cannot be deleted.' 
                : (raw || 'Failed to delete image. Please try again.');
            
            toast({
                title: "Error",
                description: errorMessage,
                variant: "destructive",
            });
        }
    };

    return {
        selectedAsset,
        setSelectedAsset,
        assetToDelete,
        setAssetToDelete,
        isImageSliderOpen,
        setIsImageSliderOpen,
        handleAssetClick,
        handleSaveAsset,
        handleDeleteAsset,
        isDeleting: deleteFileMutation.isPending
    };
}
