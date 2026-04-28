'use client';

import { useState, useMemo, useEffect } from 'react';
import Image from 'next/image';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Search, MoreHorizontal, UploadCloud, Database, Wand2, LayoutGrid, List, Loader2, Trash2, AlertTriangle, Eye } from 'lucide-react';
import { format } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';

// Import the shared components and types
import { ImageDetailsSlider, UploadImageSheet, GenerateImageSheet } from '../components';
import { Asset, mapApiFileToAsset } from '../types';
import { useFilesInfinite, useDeleteFile, useFileDetails, useUpdateFile, useContentTypes, useActiveUsers } from '@/features/file-library/api/use-files';
import { Skeleton } from '@/components/ui/skeleton';

type ViewType = 'grid' | 'table';

export default function ImagesPage() {
    const deleteFileMutation = useDeleteFile();
    const { toast } = useToast();
    const updateFileMutation = useUpdateFile();
    const [isImageSliderOpen, setIsImageSliderOpen] = useState(false);
    const [isUploadImageSheetOpen, setIsUploadImageSheetOpen] = useState(false);
    const [isGenerateSheetOpen, setIsGenerateSheetOpen] = useState(false);
    const [view, setView] = useState<ViewType>(() => {
        if (typeof window !== 'undefined') {
            const saved = window.localStorage.getItem('asset_images_view');
            if (saved === 'grid' || saved === 'table') return saved as ViewType;
        }
        return 'table';
    });
    const [searchQuery, setSearchQuery] = useState('');
    const [fileTypeFilter, setFileTypeFilter] = useState('all');
    const [uploaderFilter, setUploaderFilter] = useState('all');
    const [tagFilter, setTagFilter] = useState('');
    const [selectedAsset, setSelectedAsset] = useState<any>(null);
    const [assetToDelete, setAssetToDelete] = useState<any>(null);
    const [activeTab, setActiveTab] = useState('uploaded');

    // Local debounced value hook (kept local to avoid new file creation)
    function useDebouncedValue<T>(value: T, delayMs: number) {
        const [debounced, setDebounced] = useState<T>(value);
        useEffect(() => {
            const handle = setTimeout(() => setDebounced(value), delayMs);
            return () => clearTimeout(handle);
        }, [value, delayMs]);
        return debounced;
    }

    const debouncedSearchQuery = useDebouncedValue(searchQuery, 400);
    const debouncedTagFilter = useDebouncedValue(tagFilter, 400);
    // Key to reset list when filters/search change to prevent stale concatenated results
    const listResetKey = useMemo(() => JSON.stringify({
        search: debouncedSearchQuery || '',
        type: fileTypeFilter || 'all',
        uploader: uploaderFilter || 'all',
        tag: debouncedTagFilter || '',
        tab: activeTab
    }), [debouncedSearchQuery, fileTypeFilter, uploaderFilter, debouncedTagFilter, activeTab]);

    // Active users for uploader dropdown and mapping
    const activeUsersQuery = useActiveUsers();
    const uploaderNameToIdMap = useMemo(() => {
        const map: Record<string, string> = {};
        const users = activeUsersQuery.data?.data || [];
        users.forEach(u => {
            const fullName = [u.firstName, u.lastName].filter(Boolean).join(' ');
            const display = fullName || u.email || '';
            const id = u.email || u.id || u.userId || '';
            if (display && id) map[display] = id;
        });
        return map;
    }, [activeUsersQuery.data]);

    const generatedByAI = useMemo(() => {
        if (activeTab === 'uploaded') return false;
        if (activeTab === 'ai') return true;
        return undefined;
    }, [activeTab]);

    const infinite = useFilesInfinite(10, 'image', {
        contentTypeDetail: fileTypeFilter !== 'all' ? fileTypeFilter : undefined,
        uploader: uploaderFilter !== 'all' ? (uploaderNameToIdMap[uploaderFilter] || uploaderFilter) : undefined,
        name: debouncedSearchQuery || undefined,
        tag: debouncedTagFilter.trim() || undefined,
        generatedByAI: generatedByAI
    });

    // allImages should be all images from current API page(s), already filtered by the server
    const allImages = useMemo(() => {
        const allFiles = infinite.data?.pages.flatMap(page => page.items) || [];
        try {
            const imageFiles = allFiles.filter(file => {
                const contentType = file.contentType || '';
                return contentType.startsWith('image/');
            });
            return imageFiles.map(mapApiFileToAsset);
        } catch (error) {
            console.error('Error mapping files to assets:', error);
            return [];
        }
    }, [infinite.data]);

    // Get content types from API with pattern=image
    const contentTypesQuery = useContentTypes('image');
    const uniqueTypes = contentTypesQuery.data?.data || [];
    const formatTypeLabel = (t: string) => {
        const label = typeof t === 'string' && t.includes('/') ? t.split('/')[1] : t;
        return label.toUpperCase();
    };
    const isSvgAsset = (asset: Asset) => {
        const type = (asset.type || '').toLowerCase();
        const name = (asset.name || '').toLowerCase();
        return type.includes('svg') || name.endsWith('.svg');
    };
    const getImageAlt = (asset: Asset, options?: { prefix?: string }) => {
        if (asset.alt && asset.alt.trim()) return asset.alt.trim();
        const rawName = asset.name || '';
        const withoutExt = rawName.replace(/\.[^/.]+$/, '');
        const pretty = withoutExt.replace(/[-_]+/g, ' ').trim();
        const base = pretty || 'image asset';
        if (options?.prefix) return `${options.prefix} ${base}`;
        // Slightly more descriptive than just the filename to avoid "suspicious" alerts
        return `Image of ${base}`;
    };

    // Extract unique uploaders from active users for dropdown
    const uniqueUploaders = useMemo(() => {
        const users = activeUsersQuery.data?.data || [];
        const set = new Set<string>();
        users.forEach(u => {
            const fullName = [u.firstName, u.lastName].filter(Boolean).join(' ');
            const display = fullName || u.email || '';
            if (display) set.add(display);
        });
        return Array.from(set);
    }, [activeUsersQuery.data]);
    const filteredAssets = allImages; // already filtered by API

    // Proactively refetch when filters/search change to clear old pages from cache view
    useEffect(() => {
        infinite.refetch();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [listResetKey]);

    // Loader (infinite.isLoading) only shows for page API fetches, not for filters/search.
    const isLoadingAll = infinite.isLoading;
    const errorAll = infinite.error;
    const refetch = () => infinite.refetch();

    const fileDetails = useFileDetails();

    const enrichAssetWithDetails = (asset: Asset, details: any): Asset => {
        if (!details || !details.data) return asset;
        const d = details.data;
        const createdBy = d.createdByUser ? [d.createdByUser.firstName, d.createdByUser.lastName].filter(Boolean).join(' ') || d.createdByUser.email : asset.uploadedBy;
        // Ensure absolute URL when API returns a relative fileUrl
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
            setSelectedAsset((prev: any) => prev ? enrichAssetWithDetails(prev, details) : enrichAssetWithDetails(asset, details));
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
            // Reflect immediately in the slider and any open cards
            setSelectedAsset((prev: any) => prev && prev.id === updatedAsset.id ? { ...prev, alt: updatedAsset.alt, description: updatedAsset.description, tags: updatedAsset.tags } : prev);
            toast({ title: 'Saved', description: 'Image details updated successfully' });
            refetch();
        } catch (e) {
            const msg = e instanceof Error ? e.message : 'Failed to update image';
            toast({ title: 'Error', description: msg, variant: 'destructive' });
        }
    };

    const handleSaveGeneratedAsset = (newAsset: Asset) => {
        refetch();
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
        } catch (error) {
            console.error('Failed to delete asset:', error);
            const raw = error instanceof Error ? error.message : String(error);
            const inUse = /in use|used in|referenced|associated/i.test(raw);
            const errorMessage = inUse ? 'This image is used in a course or lesson and cannot be deleted.' : (raw || 'Failed to delete image. Please try again.');
            toast({
                title: "Error",
                description: errorMessage,
                variant: "destructive",
            });
        }
    };

    // Persist view mode per session
    useEffect(() => {
        if (typeof window !== 'undefined') {
            window.localStorage.setItem('asset_images_view', view);
        }
    }, [view]);


    const uploadedImages = filteredAssets.filter(a => a.source === 'upload');
    const aiImages = filteredAssets;
    const stockImages = filteredAssets.filter(a => a.source === 'stock');

    const AssetActions = ({ asset }: { asset: Asset }) => (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => e.stopPropagation()}
                    aria-label="Open asset actions menu"
                    title="Open asset actions menu"
                >
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleAssetClick(asset); }}>
                    <Eye className="mr-2 h-4 w-4" />
                    View Details
                </DropdownMenuItem>
                <DropdownMenuItem
                    className="text-destructive focus:text-destructive focus:bg-destructive/10"
                    onClick={(e) => {
                        e.stopPropagation();
                        setAssetToDelete(asset);
                    }}
                >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );

    return (
        <div className="h-full flex flex-col">
            {/* Tabs and Content */}
            <div className="flex-1 overflow-auto p-4 sm:p-6">
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <div className="pt-6">
                        <TabsList className="inline-flex h-9 items-center justify-start rounded-lg bg-muted p-1 text-muted-foreground w-full sm:w-auto mb-2 overflow-x-auto overflow-y-hidden no-scrollbar">
                            <TabsTrigger value="uploaded" className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                                <UploadCloud className="h-4 w-4 mr-2" />
                                Uploaded
                            </TabsTrigger>
                            <TabsTrigger value="ai" className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                                <Wand2 className="h-4 w-4 mr-2" />
                                AI Generated
                            </TabsTrigger>
                            <TabsTrigger
                                value="stock"
                                disabled
                                className="sr-only inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                            >
                                <Database className="h-4 w-4 mr-2" />
                                Stock Images (Coming soon)
                            </TabsTrigger>
                        </TabsList>
                    </div>
                    <TabsContent value="uploaded" className="mt-0 border bg-white rounded-lg">
                        <div className="p-4 sm:p-6">
                            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
                                <div>
                                    <h2 className="text-xl font-semibold mb-1">Uploaded Images</h2>
                                    <p className="text-sm text-muted-foreground">Images uploaded manually by your team.</p>
                                </div>
                                <div className="flex items-center gap-3 w-full sm:w-auto">
                                    <Button onClick={() => setIsUploadImageSheetOpen(true)} className="w-full sm:w-auto">
                                        <UploadCloud className="mr-2 h-4 w-4" />
                                        Upload Image
                                    </Button>

                                    <div className="flex items-center gap-1 rounded-md p-1">
                                        <Button
                                            variant={view === 'grid' ? 'secondary' : 'outline'}
                                            size="sm"
                                            onClick={() => setView('grid')}
                                            className="h-10 px-3"
                                            aria-label="Show images in grid view"
                                            aria-pressed={view === 'grid'}
                                            title="Grid view"
                                        >
                                            <LayoutGrid className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant={view === 'table' ? 'secondary' : 'outline'}
                                            size="sm"
                                            onClick={() => setView('table')}
                                            className="h-10 px-3"
                                            aria-label="Show images in table view"
                                            aria-pressed={view === 'table'}
                                            title="Table view"
                                        >
                                            <List className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>


                            {/* Filters */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                                <div className="w-full relative">
                                    <Input
                                        id="search-images"
                                        name="search"
                                        placeholder="Search by name"
                                        aria-label="Search uploaded images by name"
                                        className="pl-8"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                </div>
                                <Select value={fileTypeFilter} onValueChange={setFileTypeFilter} disabled={contentTypesQuery.isLoading}>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder={contentTypesQuery.isLoading ? "Loading ..." : "All Types"} />
                                    </SelectTrigger>
                                    <SelectContent position="popper" side="bottom" sideOffset={4} avoidCollisions={false} className="max-h-80 overflow-auto">
                                        <SelectItem value="all">All Types</SelectItem>
                                        {uniqueTypes.map(type => (
                                            <SelectItem key={type} value={type}>{formatTypeLabel(type)}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Select value={uploaderFilter} onValueChange={setUploaderFilter} disabled={activeUsersQuery.isLoading}>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder={activeUsersQuery.isLoading ? "Loading ..." : "All Uploaders"} />
                                    </SelectTrigger>
                                    <SelectContent position="popper" side="bottom" sideOffset={4} avoidCollisions={false} className="max-h-80 overflow-auto">
                                        <SelectItem value="all">All Uploaders</SelectItem>
                                        {uniqueUploaders.map(uploader => (
                                            <SelectItem key={uploader} value={uploader}>{uploader}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <div className="w-full relative">
                                    <Input
                                        id="tag-filter"
                                        name="tag-filter"
                                        placeholder="Filter by tag"
                                        aria-label="Filter uploaded images by tag"
                                        className="pl-8"
                                        value={tagFilter}
                                        onChange={(e) => setTagFilter(e.target.value)}
                                    />
                                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                </div>
                            </div>
                        </div>

                        {view === 'table' ? (
                            <div className="px-8 pb-8">
                                <div className="overflow-x-auto min-h-[200px]">
                                    <Table key={listResetKey} className="w-full">
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="w-20">Thumbnail</TableHead>
                                                <TableHead className="flex-1">File Name</TableHead>
                                                <TableHead className="hidden md:table-cell w-32">Upload Date</TableHead>
                                                <TableHead className="hidden lg:table-cell w-32">Uploaded By</TableHead>
                                                <TableHead className="text-right w-16">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {infinite.isLoading || infinite.isFetching ? (
                                                Array.from({ length: 10 }).map((_, i) => (
                                                    <TableRow key={`skel-img-${i}`}>
                                                        <TableCell><Skeleton className="w-12 h-12 rounded-md" /></TableCell>
                                                        <TableCell><Skeleton className="h-4 w-32 rounded" /></TableCell>
                                                        <TableCell><Skeleton className="h-4 w-24 rounded" /></TableCell>
                                                        <TableCell><Skeleton className="h-4 w-24 rounded" /></TableCell>
                                                        <TableCell><Skeleton className="h-4 w-12 rounded" /></TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                uploadedImages.length === 0 && !infinite.hasNextPage ? (
                                                    <TableRow>
                                                        <TableCell colSpan={5}>
                                                            <div className="flex justify-center text-center text-muted-foreground py-8">
                                                                <p>No uploaded images found matching your search.</p>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ) : uploadedImages.map(asset => (
                                                    <TableRow
                                                        key={asset.id}
                                                        className="cursor-pointer hover:bg-muted/50"
                                                        onClick={() => handleAssetClick(asset)}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter' || e.key === ' ') {
                                                                e.preventDefault();
                                                                handleAssetClick(asset);
                                                            }
                                                        }}
                                                        tabIndex={0}
                                                        role="button"
                                                        aria-label={`View details for ${asset.name}`}
                                                    >
                                                        <TableCell>
                                                            <div className="relative w-12 h-12 rounded-md overflow-hidden">
                                                                {isSvgAsset(asset) ? (
                                                                    <Image src={asset.url} alt={getImageAlt(asset)} className="w-full h-full object-contain" width={48} height={48} unoptimized />
                                                                ) : (
                                                                    <Image src={asset.url} alt={getImageAlt(asset)} fill className="object-cover" unoptimized />
                                                                )}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="font-medium" title={asset.name}>{asset.name}</TableCell>
                                                        <TableCell className="hidden md:table-cell">{format(asset.uploadedAt, 'PP')}</TableCell>
                                                        <TableCell className="hidden lg:table-cell">{asset.uploadedBy}</TableCell>
                                                        <TableCell className="text-right">
                                                            <AssetActions asset={asset} />
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                                {(infinite.isLoading || infinite.isFetching)
                                    ? Array.from({ length: 10 }).map((_, i) => (
                                        <div key={`skel-card-${i}`} className="flex flex-col items-center">
                                            <Skeleton className="w-full aspect-video rounded-lg mb-2" />
                                            <Skeleton className="h-4 w-32 rounded" />
                                        </div>
                                    ))
                                    : uploadedImages.length === 0 && !infinite.hasNextPage ? (
                                        <div className="col-span-full text-center text-muted-foreground py-8">
                                            <p>No uploaded images found matching your search.</p>
                                        </div>
                                    ) : uploadedImages.map(asset => (
                                        <div
                                            key={asset.id}
                                            className="group cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none rounded-lg"
                                            onClick={() => handleAssetClick(asset)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    handleAssetClick(asset);
                                                }
                                            }}
                                            tabIndex={0}
                                            role="button"
                                            aria-label={`View details for ${asset.name}`}
                                        >
                                            <div className="relative aspect-video rounded-lg overflow-hidden border">
                                                {isSvgAsset(asset) ? (
                                                    <Image src={asset.url} alt={getImageAlt(asset)} className="absolute inset-0 w-full h-full object-contain" fill unoptimized />
                                                ) : (
                                                    <Image src={asset.url} alt={getImageAlt(asset)} fill className="object-fill" unoptimized />
                                                )}
                                                <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <AssetActions asset={asset} />
                                                </div>
                                            </div>
                                            <p className="text-sm font-medium truncate mt-2" title={asset.name}>{asset.name}</p>
                                        </div>
                                    ))
                                }
                            </div>
                        )}

                        {/* Show Load more only when the server indicates more pages exist */}
                        {infinite.hasNextPage && uploadedImages.length > 0 && (
                            <div className="flex justify-center  mb-2">
                                <Button
                                    variant="outline"
                                    onClick={() => infinite.fetchNextPage()}
                                    disabled={infinite.isFetchingNextPage}
                                >
                                    {infinite.isFetchingNextPage ? "Loading more ..." : "Load more"}
                                </Button>
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="stock" className="mt-0">
                        <div className="px-8 pb-6">
                            <h2 className="text-xl font-semibold mb-2">Stock Images</h2>
                            <p className="text-sm text-muted-foreground mb-4">High-quality images from our stock library.</p>

                            {/* Filters */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                                <div className="w-full relative">
                                    <Input
                                        id="search-stock-images"
                                        name="search"
                                        placeholder="Search by name"
                                        aria-label="Search stock images by name"
                                        className="pl-8"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                </div>
                                <Select value={fileTypeFilter} onValueChange={setFileTypeFilter} disabled={contentTypesQuery.isLoading}>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder={contentTypesQuery.isLoading ? "Loading ..." : "All Types"} />
                                    </SelectTrigger>
                                    <SelectContent position="popper" side="bottom" sideOffset={4} avoidCollisions={false} className="max-h-80 overflow-auto">
                                        <SelectItem value="all">All Types</SelectItem>
                                        {uniqueTypes.map(type => (
                                            <SelectItem key={type} value={type}>{formatTypeLabel(type)}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Select value={uploaderFilter} onValueChange={setUploaderFilter} disabled={activeUsersQuery.isLoading}>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder={activeUsersQuery.isLoading ? "Loading ..." : "All Uploaders"} />
                                    </SelectTrigger>
                                    <SelectContent position="popper" side="bottom" sideOffset={4} avoidCollisions={false} className="max-h-80 overflow-auto">
                                        <SelectItem value="all">All Uploaders</SelectItem>
                                        {uniqueUploaders.map(uploader => (
                                            <SelectItem key={uploader} value={uploader}>{uploader}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <div className="w-full relative">
                                    <Input
                                        id="tag-filter-stock"
                                        name="tag-filter"
                                        placeholder="Filter by tag"
                                        aria-label="Filter stock images by tag"
                                        className="pl-8"
                                        value={tagFilter}
                                        onChange={(e) => setTagFilter(e.target.value)}
                                    />
                                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                </div>
                            </div>
                        </div>

                        {view === 'table' ? (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-20">Thumbnail</TableHead>
                                        <TableHead className="flex-1">File Name</TableHead>
                                        <TableHead className="hidden md:table-cell w-32">Upload Date</TableHead>
                                        <TableHead className="hidden lg:table-cell w-32">Uploaded By</TableHead>
                                        <TableHead className="text-right w-16">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {stockImages.map(asset => (
                                        <TableRow key={asset.id} className="cursor-pointer" onClick={() => handleAssetClick(asset)}>
                                            <TableCell>
                                                <Image src={asset.url} alt={getImageAlt(asset, { prefix: 'Stock image of' })} width={64} height={64} className="rounded-md object-cover w-16 h-16" unoptimized />
                                            </TableCell>
                                            <TableCell className="font-medium">{asset.name}</TableCell>
                                            <TableCell className="hidden md:table-cell">{format(asset.uploadedAt, 'PP')}</TableCell>
                                            <TableCell className="hidden lg:table-cell">{asset.uploadedBy}</TableCell>
                                            <TableCell className="text-right">
                                                <AssetActions asset={asset} />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                                {stockImages.map(asset => (
                                    <div key={asset.id} className="group cursor-pointer" onClick={() => handleAssetClick(asset)}>
                                        <div className="relative aspect-video rounded-lg overflow-hidden border">
                                            <Image src={asset.url} alt={getImageAlt(asset, { prefix: 'Stock image of' })} fill className="object-cover" unoptimized />
                                            <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <AssetActions asset={asset} />
                                            </div>
                                        </div>
                                        <p className="text-sm font-medium truncate mt-2" title={asset.name}>{asset.name}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                        {stockImages.length === 0 && (
                            <div className="text-center py-12 text-muted-foreground">
                                No stock images found matching your search.
                            </div>
                        )}
                    </TabsContent>

                    <TabsContent value="ai" className="mt-0 border bg-white rounded-lg">
                        <div className="p-4 sm:p-6">
                            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
                                <div>
                                    <h2 className="text-xl font-semibold mb-1">AI Generated Images</h2>
                                    <p className="text-sm text-muted-foreground">Images created using AI generation tools.</p>
                                </div>
                                <div className="flex items-center gap-3 w-full sm:w-auto">
                                    <Button onClick={() => setIsGenerateSheetOpen(true)} className="flex-1 sm:flex-none">
                                        <Wand2 className="mr-2 h-4 w-4" />
                                        Generate Image
                                    </Button>

                                    <div className="flex items-center gap-1 rounded-md p-1">
                                        <Button
                                            variant={view === 'grid' ? 'secondary' : 'outline'}
                                            size="sm"
                                            onClick={() => setView('grid')}
                                            className="h-10 px-3"
                                            aria-label="Show AI generated images in grid view"
                                            aria-pressed={view === 'grid'}
                                            title="Grid view"
                                        >
                                            <LayoutGrid className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant={view === 'table' ? 'secondary' : 'outline'}
                                            size="sm"
                                            onClick={() => setView('table')}
                                            className="h-10 px-3"
                                            aria-label="Show AI generated images in table view"
                                            aria-pressed={view === 'table'}
                                            title="Table view"
                                        >
                                            <List className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>

                            {/* Filters */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                                <div className="w-full relative">
                                    <Input
                                        id="search-ai-images"
                                        name="search"
                                        placeholder="Search by name"
                                        aria-label="Search AI generated images by name"
                                        className="pl-8"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                </div>
                                <Select value={fileTypeFilter} onValueChange={setFileTypeFilter} disabled={contentTypesQuery.isLoading}>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder={contentTypesQuery.isLoading ? "Loading ..." : "All Types"} />
                                    </SelectTrigger>
                                    <SelectContent position="popper" side="bottom" sideOffset={4} avoidCollisions={false} className="max-h-80 overflow-auto">
                                        <SelectItem value="all">All Types</SelectItem>
                                        {uniqueTypes.map(type => (
                                            <SelectItem key={type} value={type}>{formatTypeLabel(type)}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Select value={uploaderFilter} onValueChange={setUploaderFilter} disabled={activeUsersQuery.isLoading}>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder={activeUsersQuery.isLoading ? "Loading ..." : "All Uploaders"} />
                                    </SelectTrigger>
                                    <SelectContent position="popper" side="bottom" sideOffset={4} avoidCollisions={false} className="max-h-80 overflow-auto">
                                        <SelectItem value="all">All Uploaders</SelectItem>
                                        {uniqueUploaders.map(uploader => (
                                            <SelectItem key={uploader} value={uploader}>{uploader}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <div className="w-full relative">
                                    <Input
                                        id="tag-filter-ai"
                                        name="tag-filter"
                                        placeholder="Filter by tag"
                                        aria-label="Filter AI generated images by tag"
                                        className="pl-8"
                                        value={tagFilter}
                                        onChange={(e) => setTagFilter(e.target.value)}
                                    />
                                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                </div>
                            </div>
                        </div>

                        {view === 'table' ? (
                            <div className="px-8 pb-8">
                                <div className="overflow-x-auto min-h-[200px]">
                                    <Table key="ai-table" className="w-full">
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="w-20">Thumbnail</TableHead>
                                                <TableHead className="flex-1">File Name</TableHead>
                                                <TableHead className="hidden md:table-cell w-32">Created Date</TableHead>
                                                <TableHead className="hidden lg:table-cell w-32">Created By</TableHead>
                                                <TableHead className="text-right w-16">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {infinite.isLoading || infinite.isFetching ? (
                                                Array.from({ length: 10 }).map((_, i) => (
                                                    <TableRow key={`skel-ai-${i}`}>
                                                        <TableCell><Skeleton className="w-12 h-12 rounded-md" /></TableCell>
                                                        <TableCell><Skeleton className="h-4 w-32 rounded" /></TableCell>
                                                        <TableCell><Skeleton className="h-4 w-24 rounded" /></TableCell>
                                                        <TableCell><Skeleton className="h-4 w-24 rounded" /></TableCell>
                                                        <TableCell><Skeleton className="h-4 w-12 rounded" /></TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                aiImages.length === 0 && !infinite.hasNextPage ? (
                                                    <TableRow>
                                                        <TableCell colSpan={5}>
                                                            <div className="flex justify-center text-center text-muted-foreground py-8">
                                                                <p>No AI generated images found matching your search.</p>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ) : aiImages.map(asset => (
                                                    <TableRow
                                                        key={asset.id}
                                                        className="cursor-pointer hover:bg-muted/50"
                                                        onClick={() => handleAssetClick(asset)}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter' || e.key === ' ') {
                                                                e.preventDefault();
                                                                handleAssetClick(asset);
                                                            }
                                                        }}
                                                        tabIndex={0}
                                                        role="button"
                                                        aria-label={`View details for ${asset.name}`}
                                                    >
                                                        <TableCell>
                                                            <div className="relative w-12 h-12 rounded-md overflow-hidden">
                                                                <Image src={asset.url} alt={getImageAlt(asset, { prefix: 'AI generated image of' })} fill className="object-cover" unoptimized />
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="font-medium">
                                                            <div className="truncate max-w-[300px]" title={asset.name}>{asset.name}</div>
                                                            {asset.promptText && <div className="text-xs text-muted-foreground truncate max-w-[300px]" title={asset.promptText}>Prompt: {asset.promptText}</div>}
                                                        </TableCell>
                                                        <TableCell className="hidden md:table-cell">{format(asset.uploadedAt, 'PP')}</TableCell>
                                                        <TableCell className="hidden lg:table-cell">{asset.uploadedBy}</TableCell>
                                                        <TableCell className="text-right">
                                                            <AssetActions asset={asset} />
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                                {(infinite.isLoading || infinite.isFetching)
                                    ? Array.from({ length: 10 }).map((_, i) => (
                                        <div key={`skel-card-ai-${i}`} className="flex flex-col items-center">
                                            <Skeleton className="w-full aspect-video rounded-lg mb-2" />
                                            <Skeleton className="h-4 w-32 rounded" />
                                        </div>
                                    ))
                                    : aiImages.length === 0 && !infinite.hasNextPage ? (
                                        <div className="col-span-full text-center text-muted-foreground py-8">
                                            <p>No AI generated images found matching your search.</p>
                                        </div>
                                    ) : aiImages.map(asset => (
                                        <div
                                            key={asset.id}
                                            className="group cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none rounded-lg"
                                            onClick={() => handleAssetClick(asset)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' || e.key === ' ') {
                                                    e.preventDefault();
                                                    handleAssetClick(asset);
                                                }
                                            }}
                                            tabIndex={0}
                                            role="button"
                                            aria-label={`View details for ${asset.name}`}
                                        >
                                            <div className="relative aspect-video rounded-lg overflow-hidden border">
                                                <Image src={asset.url} alt={getImageAlt(asset, { prefix: 'AI generated image of' })} fill className="object-cover" unoptimized />
                                                <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <AssetActions asset={asset} />
                                                </div>
                                            </div>
                                            <p className="text-sm font-medium truncate mt-2" title={asset.name}>{asset.name}</p>
                                            {asset.promptText && <p className="text-xs text-muted-foreground truncate" title={asset.promptText}>Prompt: {asset.promptText}</p>}
                                        </div>
                                    ))
                                }
                            </div>
                        )}

                        {/* Show Load more only when the server indicates more pages exist */}
                        {infinite.hasNextPage && aiImages.length > 0 && (
                            <div className="flex justify-center mb-8">
                                <Button
                                    variant="outline"
                                    onClick={() => infinite.fetchNextPage()}
                                    disabled={infinite.isFetchingNextPage}
                                >
                                    {infinite.isFetchingNextPage ? "Loading more ..." : "Load more"}
                                </Button>
                            </div>
                        )}
                    </TabsContent>

                </Tabs>
            </div>

            {/* Modals */}
            <ImageDetailsSlider
                asset={selectedAsset}
                open={isImageSliderOpen}
                onOpenChange={setIsImageSliderOpen}
                onSave={handleSaveAsset}
            />
            <UploadImageSheet
                open={isUploadImageSheetOpen}
                onOpenChange={setIsUploadImageSheetOpen}
                onSave={handleSaveGeneratedAsset}
            />
            <GenerateImageSheet
                open={isGenerateSheetOpen}
                onOpenChange={setIsGenerateSheetOpen}
                onSave={handleSaveGeneratedAsset}
            />

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={!!assetToDelete} onOpenChange={() => {
                setAssetToDelete(null);
            }}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2">
                            <AlertTriangle className="text-destructive" />
                            Are you absolutely sure?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the image <b>"{assetToDelete?.name}"</b>.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => {
                            setAssetToDelete(null);
                        }}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-destructive hover:bg-destructive/90"
                            onClick={handleDeleteAsset}
                            disabled={deleteFileMutation.isPending}
                        >
                            {deleteFileMutation.isPending ? 'Deleting ...' : 'Delete Forever'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}