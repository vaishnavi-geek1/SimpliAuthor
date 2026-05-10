import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Asset } from '../types';
import { ImageCard } from './ImageCard';

interface ImageGridViewProps {
    assets: Asset[];
    isLoading: boolean;
    hasNextPage: boolean;
    isFetchingNextPage: boolean;
    fetchNextPage: () => void;
    onAssetClick: (asset: Asset) => void;
    onDeleteAsset: (asset: Asset) => void;
    emptyMessage: string;
    showPrompt?: boolean;
}

export const ImageGridView = ({
    assets,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    onAssetClick,
    onDeleteAsset,
    emptyMessage,
    showPrompt
}: ImageGridViewProps) => {
    return (
        <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                {isLoading
                    ? Array.from({ length: 10 }).map((_, i) => (
                        <div key={`skel-card-${i}`} className="flex flex-col items-center">
                            <Skeleton className="w-full aspect-video rounded-lg mb-2" />
                            <Skeleton className="h-4 w-32 rounded" />
                        </div>
                    ))
                    : assets.length === 0 && !hasNextPage ? (
                        <div className="col-span-full text-center text-muted-foreground py-8">
                            <p>{emptyMessage}</p>
                        </div>
                    ) : assets.map(asset => (
                        <ImageCard 
                            key={asset.id} 
                            asset={asset} 
                            onClick={onAssetClick} 
                            onDelete={onDeleteAsset}
                            showPrompt={showPrompt}
                        />
                    ))
                }
            </div>

            {hasNextPage && assets.length > 0 && (
                <div className="flex justify-center mt-8 mb-4">
                    <Button
                        variant="outline"
                        onClick={fetchNextPage}
                        disabled={isFetchingNextPage}
                    >
                        {isFetchingNextPage ? "Loading more ..." : "Load more"}
                    </Button>
                </div>
            )}
        </>
    );
};
