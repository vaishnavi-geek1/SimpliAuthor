'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
    UploadCloud, 
    Wand2, 
    Database, 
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
    ImageDetailsSlider, 
    UploadImageSheet, 
    GenerateImageSheet,
} from '../components';

import { 
    AssetLibraryHeader,
    AssetFilters,
    AssetGridView,
    AssetTableView,
    ImageCard,
    ImageRow
} from '@/features/file-library/components/asset-management';

import { useAssetLibrary, useAssetActions } from '@/features/file-library/hooks/index';

export default function ImagesPage() {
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
    } = useAssetLibrary('image');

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
    } = useAssetActions(() => infinite.refetch(), 'Image');

    const [isUploadImageSheetOpen, setIsUploadImageSheetOpen] = useState(false);
    const [isGenerateSheetOpen, setIsGenerateSheetOpen] = useState(false);

    const renderHeader = (showPrompt?: boolean) => (
        <TableRow>
            <TableHead className="w-20">Thumbnail</TableHead>
            <TableHead className="flex-1">File Name</TableHead>
            <TableHead className="hidden md:table-cell w-32">
                {showPrompt ? 'Created Date' : 'Upload Date'}
            </TableHead>
            <TableHead className="hidden lg:table-cell w-32">
                {showPrompt ? 'Created By' : 'Uploaded By'}
            </TableHead>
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
                            <TabsTrigger value="ai" className="inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all">
                                <Wand2 className="h-4 w-4 mr-2" />
                                AI Generated
                            </TabsTrigger>
                            <TabsTrigger value="stock" disabled className="sr-only">
                                <Database className="h-4 w-4 mr-2" />
                                Stock Images (Coming soon)
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    <TabsContent value="uploaded" className="mt-0 border bg-white rounded-lg p-4 sm:p-6">
                        <AssetLibraryHeader 
                            title="Uploaded Images"
                            description="Images uploaded manually by your team."
                            actionButton={{
                                label: "Upload Image",
                                icon: UploadCloud,
                                onClick: () => setIsUploadImageSheetOpen(true)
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
                                emptyMessage="No uploaded images found matching your search."
                                renderItem={(asset) => (
                                    <ImageCard 
                                        key={asset.id} 
                                        asset={asset} 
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
                                emptyMessage="No uploaded images found matching your search."
                                renderHeader={() => renderHeader()}
                                renderRow={(asset) => (
                                    <ImageRow 
                                        key={asset.id} 
                                        asset={asset} 
                                        onClick={handleAssetClick} 
                                        onDelete={setAssetToDelete} 
                                    />
                                )}
                                listResetKey={listResetKey}
                            />
                        )}
                    </TabsContent>

                    <TabsContent value="ai" className="mt-0 border bg-white rounded-lg p-4 sm:p-6">
                        <AssetLibraryHeader 
                            title="AI Generated Images"
                            description="Images created using AI generation tools."
                            actionButton={{
                                label: "Generate Image",
                                icon: Wand2,
                                onClick: () => setIsGenerateSheetOpen(true)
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
                                emptyMessage="No AI generated images found matching your search."
                                renderItem={(asset) => (
                                    <ImageCard 
                                        key={asset.id} 
                                        asset={asset} 
                                        onClick={handleAssetClick} 
                                        onDelete={setAssetToDelete} 
                                        showPrompt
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
                                emptyMessage="No AI generated images found matching your search."
                                renderHeader={() => renderHeader(true)}
                                renderRow={(asset) => (
                                    <ImageRow 
                                        key={asset.id} 
                                        asset={asset} 
                                        onClick={handleAssetClick} 
                                        onDelete={setAssetToDelete} 
                                        showPrompt
                                    />
                                )}
                                listResetKey="ai-table"
                            />
                        )}
                    </TabsContent>
                </Tabs>
            </div>

            {/* Modals & Sheets */}
            {selectedAsset && (
                <ImageDetailsSlider
                    asset={selectedAsset}
                    open={isDetailsSliderOpen}
                    onOpenChange={setIsDetailsSliderOpen}
                    onSave={handleSaveAsset}
                />
            )}

            <UploadImageSheet
                open={isUploadImageSheetOpen}
                onOpenChange={setIsUploadImageSheetOpen}
                onSave={() => infinite.refetch()}
            />

            <GenerateImageSheet
                open={isGenerateSheetOpen}
                onOpenChange={setIsGenerateSheetOpen}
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