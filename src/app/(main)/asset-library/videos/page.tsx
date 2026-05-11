'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
    UploadCloud, 
    Wand2, 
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
    VideoDetailsSlider, 
    UploadVideoSheet, 
} from '../components';

import { 
    AssetLibraryHeader,
    AssetFilters,
    AssetGridView,
    AssetTableView,
    VideoCard,
    VideoRow
} from '@/features/file-library/components/asset-management';

import { useAssetLibrary, useAssetActions } from '@/features/file-library/hooks/index';
import { useVideoMetadata } from '@/features/file-library/hooks/use-video-metadata';

export default function VideosPage() {
    const {
        view,
        setView,
        searchQuery,
        setSearchQuery,
        fileTypeFilter,
        setFileTypeFilter,
        uploaderFilter,
        setUploaderFilter,
        tagFilter,
        setTagFilter,
        activeTab,
        setActiveTab,
        assets,
        infinite,
        uniqueTypes,
        uniqueUploaders,
        listResetKey,
        isLoadingTypes,
        isLoadingUsers
    } = useAssetLibrary('video');

    const {
        selectedAsset,
        assetToDelete,
        setAssetToDelete,
        isDetailsSliderOpen,
        setIsDetailsSliderOpen,
        handleAssetClick,
        handleSaveAsset,
        handleDeleteAsset,
        isDeleting
    } = useAssetActions(() => infinite.refetch(), 'Video');

    const { durationById, thumbnailById } = useVideoMetadata(assets);

    const [isUploadVideoSheetOpen, setIsUploadVideoSheetOpen] = useState(false);

    const renderHeader = () => (
        <TableRow>
            <TableHead className="w-20">Thumbnail</TableHead>
            <TableHead className="flex-1">File Name</TableHead>
            <TableHead className="w-24">Duration</TableHead>
            <TableHead className="hidden md:table-cell w-32">Upload Date</TableHead>
            <TableHead className="hidden lg:table-cell w-32">Uploaded By</TableHead>
            <TableHead className="text-right w-16">Actions</TableHead>
        </TableRow>
    );

    return (
        <div className="h-full flex flex-col">
            <div className="flex-1 overflow-auto p-4 sm:p-6">
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <div className="pt-6">
                        <TabsList className="inline-flex h-9 items-center justify-start rounded-lg bg-muted p-1 text-muted-foreground w-full sm:w-auto mb-2 overflow-x-auto overflow-y-hidden no-scrollbar">
                            <TabsTrigger value="uploaded" className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all">
                                <UploadCloud className="h-4 w-4 mr-2" />
                                Uploaded
                            </TabsTrigger>
                            <TabsTrigger value="ai" disabled className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all">
                                <Wand2 className="h-4 w-4 mr-2" />
                                AI Generated (Coming soon)
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    <TabsContent value="uploaded" className="mt-0 border bg-white rounded-lg p-4 sm:p-6">
                        <AssetLibraryHeader 
                            title="Uploaded Videos"
                            description="Videos uploaded manually by your team."
                            actionButton={{
                                label: "Upload Video",
                                icon: UploadCloud,
                                onClick: () => setIsUploadVideoSheetOpen(true)
                            }}
                            view={view}
                            setView={setView}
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
                        />

                        {view === 'grid' ? (
                            <AssetGridView 
                                assets={assets}
                                isLoading={infinite.isLoading || infinite.isFetching}
                                hasNextPage={!!infinite.hasNextPage}
                                isFetchingNextPage={infinite.isFetchingNextPage}
                                fetchNextPage={() => infinite.fetchNextPage()}
                                emptyMessage="No uploaded videos found matching your search."
                                renderItem={(asset) => (
                                    <VideoCard 
                                        key={asset.id} 
                                        asset={asset} 
                                        thumbnailUrl={thumbnailById[asset.id]}
                                        duration={durationById[asset.id]}
                                        onClick={handleAssetClick} 
                                        onDelete={setAssetToDelete} 
                                    />
                                )}
                            />
                        ) : (
                            <AssetTableView 
                                assets={assets}
                                isLoading={infinite.isLoading || infinite.isFetching}
                                hasNextPage={!!infinite.hasNextPage}
                                isFetchingNextPage={infinite.isFetchingNextPage}
                                fetchNextPage={() => infinite.fetchNextPage()}
                                emptyMessage="No uploaded videos found matching your search."
                                renderHeader={() => renderHeader()}
                                renderRow={(asset) => (
                                    <VideoRow 
                                        key={asset.id} 
                                        asset={asset} 
                                        thumbnailUrl={thumbnailById[asset.id]}
                                        duration={durationById[asset.id]}
                                        onClick={handleAssetClick} 
                                        onDelete={setAssetToDelete} 
                                    />
                                )}
                                listResetKey={listResetKey}
                            />
                        )}
                    </TabsContent>
                </Tabs>
            </div>

            {/* Modals & Sheets */}
            {selectedAsset && (
                <VideoDetailsSlider
                    asset={selectedAsset}
                    open={isDetailsSliderOpen}
                    onOpenChange={setIsDetailsSliderOpen}
                    onSave={handleSaveAsset}
                />
            )}

            <UploadVideoSheet
                open={isUploadVideoSheetOpen}
                onOpenChange={setIsUploadVideoSheetOpen}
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
