import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Asset } from '../../types';

interface AssetGridViewProps {
    assets: Asset[];
    isLoading: boolean;
    hasNextPage: boolean;
    isFetchingNextPage: boolean;
    fetchNextPage: () => void;
    emptyMessage: string;
    renderItem: (asset: Asset) => React.ReactNode;
}

export const AssetGridView = ({
    assets,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    emptyMessage,
    renderItem
}: AssetGridViewProps) => {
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
                    ) : assets.map(renderItem)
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
