'use client';

import { useState, useMemo } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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

// Import the shared components and types
import { UploadFileSheet } from '../components';
import { Asset, mapApiFileToAsset } from '../types';
import { useFiles, useDeleteFile, useDownloadFile } from '@/hooks/use-files';

export default function FilesPage() {
    const [isUploadFileSheetOpen, setIsUploadFileSheetOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [fileTypeFilter, setFileTypeFilter] = useState('all');
    const [uploaderFilter, setUploaderFilter] = useState('all');
    const [tagFilter, setTagFilter] = useState('');
    const [activeTab, setActiveTab] = useState('uploaded');
    const [assetToDelete, setAssetToDelete] = useState<Asset | null>(null);
    const [deleteConfirmText, setDeleteConfirmText] = useState('');
    const { toast } = useToast();

    // Fetch files from API (server-side filtering)
    const { data: allFilesResponse, isLoading, error, refetch } = useFiles(
        1,
        50,
        undefined,
        {
            contentTypeDetail: fileTypeFilter !== 'all' ? fileTypeFilter : undefined,
            name: searchQuery || undefined,
            tag: tagFilter || undefined,
            uploader: uploaderFilter !== 'all' ? uploaderFilter : undefined,
        }
    );
    const deleteFileMutation = useDeleteFile();
    const downloadFileMutation = useDownloadFile();
    
    // Convert API response to Asset format and filter for files (exclude images and videos)
    const allFiles = useMemo(() => {
        console.log('Processing files response for documents:', allFilesResponse);
        
        if (!allFilesResponse) {
            console.log('No filesResponse data');
            return [];
        }
        
        // Extract files from the API response structure
        let files = [];
        
        if (allFilesResponse && allFilesResponse.data && allFilesResponse.data.files) {
            files = allFilesResponse.data.files;
        } else {
            console.log('Unexpected API response structure:', allFilesResponse);
            return [];
        }
        
        console.log('All files from API:', files.length);
        
        if (!Array.isArray(files)) {
            console.error('Files is not an array:', files);
            return [];
        }
        
        try {
            // Filter for document files only (exclude images and videos)
            const documentFiles = files.filter(file => {
                const contentType = (file.contentType || '').toLowerCase();
                // Exclude images and videos, include everything else
                const isImage = contentType.startsWith('image/');
                const isVideo = contentType.startsWith('video/');
                
                // Include files that are not images or videos
                const isValidDocument = !isImage && !isVideo;
                
                console.log(`File ${file.originalFilename || file.id}: contentType="${contentType}", isImage=${isImage}, isVideo=${isVideo}, isValidDocument=${isValidDocument}`);
                
                return isValidDocument;
            });
            
            console.log(`Found ${documentFiles.length} documents out of ${files.length} total files`);
            
            // Map the document files to assets with error handling
            const mappedAssets = documentFiles
                .map(file => {
                    try {
                        return mapApiFileToAsset(file);
                    } catch (error) {
                        console.error('Error mapping individual file:', error, file);
                        return null;
                    }
                })
                .filter(asset => asset !== null);
            
            console.log('Mapped assets:', mappedAssets);
            
            return mappedAssets as Asset[];
        } catch (error) {
            console.error('Error mapping files to assets:', error);
            return [];
        }
    }, [allFilesResponse]);
    

    const { filteredFiles, uniqueTypes, uniqueUploaders } = useMemo(() => {
        const types = new Set<string>();
        const uploaders = new Set<string>();
        allFiles.forEach(asset => {
            types.add(asset.type);
            uploaders.add(asset.uploadedBy);
        });

        const filtered = allFiles.filter(asset => {
            const searchMatch = asset.name.toLowerCase().includes(searchQuery.toLowerCase());
            const typeMatch = fileTypeFilter === 'all' || asset.type === fileTypeFilter;
            const uploaderMatch = uploaderFilter === 'all' || asset.uploadedBy === uploaderFilter;
            const tagMatch = tagFilter.trim() === '' || (asset.tags && asset.tags.some(tag => tag.toLowerCase().includes(tagFilter.toLowerCase().trim())));
            return searchMatch && typeMatch && uploaderMatch && tagMatch;
        });

        return {
            filteredFiles: filtered,
            uniqueTypes: Array.from(types),
            uniqueUploaders: Array.from(uploaders),
        };
    }, [allFiles, searchQuery, fileTypeFilter, uploaderFilter, tagFilter]);

    const handleSaveGeneratedAsset = (newAsset: Asset) => {
        // In a real implementation, you would call an API to save the new asset
        // For now, we'll just refetch the data
        refetch();
    };

    const handleSaveFile = (newFile: Asset) => {
        // In a real implementation, you would call an API to save the new file
        // For now, we'll just refetch the data
        refetch();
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
            const errorMessage = error instanceof Error ? error.message : 'Failed to delete file. Please try again.';
            toast({
                title: "Error",
                description: errorMessage,
                variant: "destructive",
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
            const errorMessage = error instanceof Error ? error.message : 'Failed to download file. Please try again.';
            toast({
                title: "Error",
                description: errorMessage,
                variant: "destructive",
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
                    {downloadFileMutation.isPending ? 'Downloading...' : 'Download'}
                </DropdownMenuItem>
                <DropdownMenuItem 
                    className="text-destructive focus:text-destructive"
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

    // Show loading state
    if (isLoading) {
        return (
            <div className="h-full flex flex-col items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin mb-4" />
                <p className="text-muted-foreground">Loading files...</p>
            </div>
        );
    }

    // Show error state
    if (error) {
        return (
            <div className="h-full flex flex-col items-center justify-center">
                <p className="text-destructive mb-4">Failed to load files</p>
                <p className="text-sm text-muted-foreground mb-4">{error.message}</p>
                <Button onClick={() => refetch()}>Try Again</Button>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col">
            {/* Tabs and Content */}
            <div className="flex-1 overflow-auto px-2">
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <div className="pt-6 pb-2">
                        <TabsList className="inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground w-auto mb-6">
                            <TabsTrigger value="uploaded" className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                                <UploadCloud className="h-4 w-4 mr-2" />
                                Uploaded
                            </TabsTrigger>
                            <TabsTrigger value="ai-generated" className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm">
                                <Wand2 className="h-4 w-4 mr-2" />
                                AI Generated (Coming Soon)
                            </TabsTrigger>
                        </TabsList>
                    </div>
                    
                    <TabsContent value="uploaded" className="border rounded-lg">
                        <div className="px-4 pt-6 max-w-5xl">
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
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
                    <div className="w-full sm:w-80 relative">
                        <Input
                            placeholder="Search by name..."
                            className="pl-8"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    </div>
                    <Select value={fileTypeFilter} onValueChange={setFileTypeFilter}>
                        <SelectTrigger className="w-full sm:w-[140px]">
                            <SelectValue placeholder="All File Types" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All File Types</SelectItem>
                            {uniqueTypes.map(type => (
                                <SelectItem key={type} value={type}>{type}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Select value={uploaderFilter} onValueChange={setUploaderFilter}>
                        <SelectTrigger className="w-full sm:w-[150px]">
                            <SelectValue placeholder="All Uploaders" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Uploaders</SelectItem>
                            {uniqueUploaders.map(uploader => (
                                <SelectItem key={uploader} value={uploader}>{uploader}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <div className="w-full sm:w-80 relative">
                        <Input
                            placeholder="Filter by tag..."
                            className="pl-8"
                            value={tagFilter}
                            onChange={(e) => setTagFilter(e.target.value)}
                        />
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    </div>
                </div>
                
                {filteredFiles.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                        <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p className="text-lg font-medium mb-2">No document files found</p>
                        {allFiles.length === 0 && (allFilesResponse?.data?.files?.length ?? 0) > 0 ? (
                            <div className="space-y-2">
                                <p className="text-sm">
                                    The Files page only shows document files (PDF, Word, Excel, etc.). 
                                    Images and videos are shown on their respective pages.
                                </p>
                                <p className="text-xs">
                                    You have {(allFilesResponse?.data?.files?.length ?? 0)} total files in your library, 
                                    but none are document files.
                                </p>
                            </div>
                        ) : (
                            <p className="text-sm">No files found matching your criteria.</p>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-20">Type</TableHead>
                                    <TableHead className="flex-1 w-21 ">File Name</TableHead>
                                    <TableHead className="w-32">Size</TableHead>
                                    <TableHead className="w-32">Upload Date</TableHead>
                                    <TableHead className="w-32">Uploaded By</TableHead>
                                    <TableHead className="text-right w-16">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredFiles.map(asset => (
                                    <TableRow key={asset.id}>
                                        <TableCell>{getFileIcon(asset.type)}</TableCell>
                                        <TableCell className="font-medium">{asset.name}</TableCell>
                                        <TableCell>{formatBytes(asset.size)}</TableCell>
                                        <TableCell>{format(asset.uploadedAt, 'PP')}</TableCell>
                                        <TableCell>{asset.uploadedBy}</TableCell>
                                        <TableCell className="text-right">
                                            <AssetActions asset={asset} />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}
                        </div>
                    </TabsContent>
                </Tabs>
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
                            {deleteFileMutation.isPending ? 'Deleting...' : 'Delete Forever'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}