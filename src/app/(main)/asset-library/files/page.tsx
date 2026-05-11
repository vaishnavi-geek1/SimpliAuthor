'use client';

import { useState } from 'react';
import { 
    UploadCloud, 
    Loader2 
} from 'lucide-react';

import { 
    AlertDialog, 
    AlertDialogAction, 
    AlertDialogCancel, 
    AlertDialogContent, 
    AlertDialogDescription, 
    AlertDialogFooter, 
    AlertDialogHeader, 
    AlertDialogTitle 
} from '@/components/ui/alert-dialog';

import { TableHead, TableRow } from '@/components/ui/table';

import { 
    UploadFileSheet, 
} from '../components';

import { 
    AssetLibraryHeader,
    AssetFilters,
    AssetTableView,
    FileRow
} from '@/features/file-library/components/asset-management';

import { useAssetLibrary, useAssetActions } from '@/features/file-library/hooks/index';

export default function FilesPage() {
    const {
        searchQuery,
        setSearchQuery,
        fileTypeFilter,
        setFileTypeFilter,
        uploaderFilter,
        setUploaderFilter,
        tagFilter,
        setTagFilter,
        assets,
        infinite,
        uniqueTypes,
        uniqueUploaders,
        listResetKey,
        isLoadingTypes,
        isLoadingUsers
    } = useAssetLibrary('files');

    const {
        selectedAsset,
        assetToDelete,
        setAssetToDelete,
        handleAssetClick,
        handleDeleteAsset,
        handleDownloadAsset,
        isDeleting
    } = useAssetActions(() => infinite.refetch(), 'File');

    const [isUploadFileSheetOpen, setIsUploadFileSheetOpen] = useState(false);

    const renderHeader = () => (
        <TableRow>
            <TableHead className="w-20">Type</TableHead>
            <TableHead className="flex-1">File Name</TableHead>
            <TableHead className="w-28 hidden sm:table-cell">Size</TableHead>
            <TableHead className="w-36 hidden md:table-cell">Upload Date</TableHead>
            <TableHead className="w-36 hidden lg:table-cell">Uploaded By</TableHead>
            <TableHead className="text-right w-16">Actions</TableHead>
        </TableRow>
    );

    return (
        <div className="container-fluid mx-auto p-4 flex flex-col h-full">
            <div className="flex-1 overflow-auto">
                <div className="border bg-white rounded-lg p-4 sm:p-6">
                    <AssetLibraryHeader 
                        title="Uploaded Files"
                        description="Documents and other files in your library."
                        actionButton={{
                            label: "Upload File",
                            icon: UploadCloud,
                            onClick: () => setIsUploadFileSheetOpen(true)
                        }}
                    />

                    <AssetFilters 
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                        fileTypeFilter={fileTypeFilter}
                        setFileTypeFilter={setFileTypeFilter}
                        uploaderFilter={uploaderFilter}
                        setUploaderFilter={setUploaderFilter}
                        tagFilter={tagFilter}
                        setTagFilter={setTagFilter}
                        uniqueTypes={uniqueTypes}
                        uniqueUploaders={uniqueUploaders}
                        isLoadingTypes={isLoadingTypes}
                        isLoadingUsers={isLoadingUsers}
                        typePlaceholder="All File Types"
                    />

                    <AssetTableView 
                        assets={assets}
                        isLoading={infinite.isLoading || infinite.isFetching}
                        hasNextPage={!!infinite.hasNextPage}
                        isFetchingNextPage={infinite.isFetchingNextPage}
                        fetchNextPage={() => infinite.fetchNextPage()}
                        emptyMessage="No uploaded files found matching your search."
                        renderHeader={() => renderHeader()}
                        renderRow={(asset) => (
                            <FileRow 
                                key={asset.id} 
                                asset={asset} 
                                onClick={handleAssetClick} 
                                onDelete={setAssetToDelete} 
                                onDownload={handleDownloadAsset}
                            />
                        )}
                        listResetKey={listResetKey}
                    />
                </div>
            </div>

            {/* Modals & Sheets */}
            <UploadFileSheet
                open={isUploadFileSheetOpen}
                onOpenChange={setIsUploadFileSheetOpen}
                onSave={() => infinite.refetch()}
            />

            <AlertDialog open={!!assetToDelete} onOpenChange={(open) => !open && setAssetToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will permanently delete "{assetToDelete?.name}". This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={(e) => {
                                e.preventDefault();
                                handleDeleteAsset();
                            }}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            disabled={isDeleting}
                        >
                            {isDeleting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Deleting...
                                </>
                            ) : (
                                'Delete'
                            )}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}