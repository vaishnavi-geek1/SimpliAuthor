'use client';

import { useState, useMemo, useEffect } from 'react';
// Removed tabs for single-section layout
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Card } from '@/components/ui/card';
import { Search, MoreHorizontal, UploadCloud, FileText, Download, Trash2, Loader2, Database, AlertTriangle, Wand2 } from 'lucide-react';
import { format } from 'date-fns';
import { formatBytes } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

// Import the shared components and types
import { UploadFileSheet } from '../components';
import { Asset, mapApiFileToAsset } from '../types';
import { useFilesInfinite, useDeleteFile, useDownloadFile, useActiveUsers, useContentTypes } from '@/hooks/use-files';

export default function FilesPage() {
    const [isUploadFileSheetOpen, setIsUploadFileSheetOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [fileTypeFilter, setFileTypeFilter] = useState('all');
    const [uploaderFilter, setUploaderFilter] = useState('all');
    const [tagFilter, setTagFilter] = useState('');
    // Local debounced value hook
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
    // Key used to reset list UI when filters/search change, so stale rows don't linger
    const listResetKey = useMemo(() => JSON.stringify({
        search: debouncedSearchQuery || '',
        type: fileTypeFilter || 'all',
        uploader: uploaderFilter || 'all',
        tag: debouncedTagFilter || '',
    }), [debouncedSearchQuery, fileTypeFilter, uploaderFilter, debouncedTagFilter]);
    // Single-section layout; no tabs
    const [assetToDelete, setAssetToDelete] = useState<Asset | null>(null);
    const [deleteConfirmText, setDeleteConfirmText] = useState('');
    const { toast } = useToast();

    // Normalize empty dropdown values to 'all' so no filters are applied
    useEffect(() => {
        if (!fileTypeFilter) setFileTypeFilter('all');
        if (!uploaderFilter) setUploaderFilter('all');
    }, [fileTypeFilter, uploaderFilter]);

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

    // Build filters object and omit entirely when empty
    const apiFilters = useMemo(() => {
        const f: {
            contentTypeDetail?: string;
            uploader?: string;
            name?: string;
            tag?: string;
        } = {};
        const ct = (fileTypeFilter && fileTypeFilter !== 'all') ? fileTypeFilter : undefined;
        const up = (uploaderFilter && uploaderFilter !== 'all') ? (uploaderNameToIdMap[uploaderFilter] || uploaderFilter) : undefined;
        const name = debouncedSearchQuery && debouncedSearchQuery.trim() ? debouncedSearchQuery.trim() : undefined;
        const tag = debouncedTagFilter && debouncedTagFilter.trim() ? debouncedTagFilter.trim() : undefined;
        if (ct) f.contentTypeDetail = ct;
        if (up) f.uploader = up;
        if (name) f.name = name;
        if (tag) f.tag = tag;
        return Object.keys(f).length > 0 ? f : undefined;
    }, [fileTypeFilter, uploaderFilter, debouncedSearchQuery, debouncedTagFilter, uploaderNameToIdMap]);

    // Use API-side filtering for all filters
    // When "All Types" is selected (fileTypeFilter === 'all'), contentType is undefined
    // which fetches all file types from the API, then client-side filters exclude images and MP4 videos
    const infinite = useFilesInfinite(
        10, // page size
        'files',
        apiFilters
    );
    const deleteFileMutation = useDeleteFile();
    const downloadFileMutation = useDownloadFile();

    // allFiles contains all files (docs/pdfs/etc) filtered by API, excluding images and MP4 videos
    const allFiles = useMemo(() => {
        const files = infinite.data?.pages.flatMap(p => p.items) || [];
        try {
            // Files view should always exclude images and mp4 videos
            let selected = files.filter(file => {
                const contentType = (file.contentType || '').toLowerCase();
                const isImage = contentType.startsWith('image/');
                const isMp4 = contentType === 'video/mp4' || (file.originalFilename || '').toLowerCase().endsWith('.mp4');
                return !isImage && !isMp4;
            });
            const mappedAssets = selected
                .map(file => {
                    try {
                        return mapApiFileToAsset(file);
                    } catch (error) {
                        console.error('Error mapping individual file:', error, file);
                        return null;
                    }
                })
                .filter(asset => asset !== null);
            return mappedAssets as Asset[];
        } catch (error) {
            console.error('Error mapping files to assets:', error);
            return [];
        }
    }, [infinite.data]);
    // Get content types from API with pattern=files for dropdown
    const contentTypesQuery = useContentTypes('files');
    const uniqueTypes = useMemo(() => {
        const all = (contentTypesQuery.data?.data || []);
        if (all.length > 0) return all;
        // Fallback to current page-derived types if API returns none
        const set = new Set<string>();
        allFiles.forEach(a => set.add(a.type));
        return Array.from(set);
    }, [contentTypesQuery.data, allFiles]);

    // Uploader list from active users API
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
    const filteredFiles = allFiles; // already API filtered

    // When filters/search change, proactively refetch to clear previous pages quickly
    useEffect(() => {
        // react-query will refetch due to changed queryKey; explicit refetch ensures prompt UI
        infinite.refetch();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [listResetKey]);

    const handleSaveGeneratedAsset = (newAsset: Asset) => {
        infinite.refetch();
    };

    const handleSaveFile = (newFile: Asset) => {
        infinite.refetch();
    };

    const handleDeleteAsset = async () => {
        if (!assetToDelete) return;

        try {
            await deleteFileMutation.mutateAsync(assetToDelete.id);
            toast({
                title: "Success",
                description: "File deleted successfully",
            });
            setAssetToDelete(null);
            setDeleteConfirmText('');
        } catch (error) {
            console.error('Failed to delete asset:', error);
            let description =
                'Failed to delete file. Please try again.';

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
                title: 'Delete Failed',
                description: description
            });
        }
    };

    const handleDownloadAsset = async (asset: Asset) => {
        try {
            await downloadFileMutation.mutateAsync({ fileId: asset.id, filename: asset.name });
            toast({
                title: "Success",
                description: "File downloaded successfully",
            });
        } catch (error) {
            console.error('Failed to download asset:', error);
            let description =
                'Failed to download file. Please try again.';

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
                title: 'Download Failed',
                description: description
            });
        }
    };

    const getFileIcon = (fileType: string) => {
        if (fileType.includes('pdf')) return <FileText className="h-6 w-6 text-red-500" />;
        if (fileType.includes('word')) return <FileText className="h-6 w-6 text-blue-500" />;
        if (fileType.includes('presentation') || fileType.includes('powerpoint')) return <FileText className="h-6 w-6 text-orange-500" />;
        return <FileText className="h-6 w-6 text-muted-foreground" />;
    };

    const AssetActions = ({ asset }: { asset: Asset }) => (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" onClick={(e) => e.stopPropagation()}>
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem
                    onClick={(e) => {
                        e.stopPropagation();
                        handleDownloadAsset(asset);
                    }}
                    disabled={downloadFileMutation.isPending}
                >
                    <Download className="mr-2 h-4 w-4" />
                    {downloadFileMutation.isPending ? 'Downloading ...' : 'Download'}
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

    // Always render table/grid and let TableBody skeleton logic handle all loading.

    // Show error state
    if (infinite.isError) {
        return (
            <div className="h-full flex flex-col items-center justify-center">
                <p className="text-destructive mb-4">Failed to load files</p>
                <p className="text-sm text-muted-foreground mb-4">{(infinite.error as Error)?.message}</p>
                <Button onClick={() => infinite.refetch()}>Try Again</Button>
            </div>
        );
    }

    return (
        <div className="container-fluid  mx-auto p-4  flex flex-col h-full">
            {/* Content */}
            <div className="flex-1 overflow-auto">
                <div className="border bg-white rounded-lg">
                    <div className="px-6 pt-4">
                        {/* Header and Upload Button */}
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
                            <div>
                                <h2 className="text-xl font-semibold">Uploaded Files</h2>
                                <p className="text-sm text-muted-foreground">Documents and other files in your library.</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <Button onClick={() => setIsUploadFileSheetOpen(true)} className="w-full sm:w-auto">
                                    <UploadCloud className="mr-2 h-4 w-4" /> Upload File
                                </Button>
                            </div>
                        </div>
                        {/* Filters */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-6 items-start">
                            <div className="w-full relative">
                                <Input
                                    id="search-files"
                                    name="search"
                                    placeholder="Search by name ..."
                                    className="pl-8"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            </div>
                            <Select value={fileTypeFilter} onValueChange={setFileTypeFilter} disabled={contentTypesQuery.isLoading}>
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder={contentTypesQuery.isLoading ? "Loading ..." : "All File Types"} />
                                </SelectTrigger>
                                <SelectContent position="popper" side="bottom" sideOffset={4} avoidCollisions={false} className="max-h-80 overflow-auto">
                                    <SelectItem value="all">All File Types</SelectItem>
                                    {uniqueTypes.map(type => (
                                        <SelectItem key={type} value={type}>{type}</SelectItem>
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
                                    placeholder="Filter by tag ..."
                                    className="pl-8"
                                    value={tagFilter}
                                    onChange={(e) => setTagFilter(e.target.value)}
                                />
                                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            </div>
                        </div>

                        {filteredFiles.length === 0 && !(infinite.isLoading || infinite.isFetching) ? (
                            <div className="text-center py-12 text-muted-foreground">
                                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                <p className="text-lg font-medium mb-2">No document files found</p>
                                <p className="text-sm">No files found matching your criteria.</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <Table key={listResetKey}>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="w-20">Type</TableHead>
                                            <TableHead className="flex-1">File Name</TableHead>
                                            <TableHead className="w-28 hidden sm:table-cell">Size</TableHead>
                                            <TableHead className="w-36 hidden md:table-cell">Upload Date</TableHead>
                                            <TableHead className="w-36 hidden lg:table-cell">Uploaded By</TableHead>
                                            <TableHead className="text-right w-16">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {(infinite.isLoading || infinite.isFetching) ? (
                                            Array.from({ length: 10 }).map((_, i) => (
                                                <TableRow key={`skel-file-${i}`}>
                                                    <TableCell><Skeleton className="w-8 h-8 rounded" /></TableCell>
                                                    <TableCell><Skeleton className="h-4 w-40 rounded" /></TableCell>
                                                    <TableCell className="hidden sm:table-cell"><Skeleton className="h-4 w-16 rounded" /></TableCell>
                                                    <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-16 rounded" /></TableCell>
                                                    <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-16 rounded" /></TableCell>
                                                    <TableCell><Skeleton className="h-4 w-12 rounded" /></TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            filteredFiles.map(asset => (
                                                <TableRow key={asset.id}>
                                                    <TableCell>{getFileIcon(asset.type)}</TableCell>
                                                    <TableCell className="font-medium break-words max-w-[320px]">{asset.name}</TableCell>
                                                    <TableCell className="hidden sm:table-cell">{formatBytes(asset.size)}</TableCell>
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
                                {infinite.hasNextPage && filteredFiles.length > 0 && (
                                    <div className="flex justify-center mb-2 mt-4">
                                        <Button
                                            variant="outline"
                                            onClick={() => infinite.fetchNextPage()}
                                            disabled={infinite.isFetchingNextPage}
                                        >
                                            {infinite.isFetchingNextPage ? "Loading more ..." : "Load more"}
                                        </Button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal */}
            <UploadFileSheet
                open={isUploadFileSheetOpen}
                onOpenChange={setIsUploadFileSheetOpen}
                onSave={handleSaveFile}
            />

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={!!assetToDelete} onOpenChange={() => {
                setAssetToDelete(null);
                setDeleteConfirmText('');
            }}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2">
                            <AlertTriangle className="text-destructive" />
                            Are you absolutely sure?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the file <b>"{assetToDelete?.name}"</b>.
                            <br /><br />
                            To confirm, please type <strong>DELETE</strong> in the box below.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <Input
                        value={deleteConfirmText}
                        onChange={(e) => setDeleteConfirmText(e.target.value)}
                        placeholder="DELETE"
                        className="my-2"
                        autoFocus
                    />
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => {
                            setAssetToDelete(null);
                            setDeleteConfirmText('');
                        }}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-destructive hover:bg-destructive/90"
                            onClick={handleDeleteAsset}
                            disabled={deleteConfirmText !== 'DELETE' || deleteFileMutation.isPending}
                        >
                            {deleteFileMutation.isPending ? 'Deleting ...' : 'Delete Forever'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}