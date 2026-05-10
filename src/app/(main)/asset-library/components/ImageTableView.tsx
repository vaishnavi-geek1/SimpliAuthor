import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { 
    Table, 
    TableBody, 
    TableCell, 
    TableHead, 
    TableHeader, 
    TableRow 
} from '@/components/ui/table';
import { Asset } from '../types';
import { ImageRow } from './ImageRow';

interface ImageTableViewProps {
    assets: Asset[];
    isLoading: boolean;
    hasNextPage: boolean;
    isFetchingNextPage: boolean;
    fetchNextPage: () => void;
    onAssetClick: (asset: Asset) => void;
    onDeleteAsset: (asset: Asset) => void;
    emptyMessage: string;
    showPrompt?: boolean;
    listResetKey?: string;
}

export const ImageTableView = ({
    assets,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    onAssetClick,
    onDeleteAsset,
    emptyMessage,
    showPrompt,
    listResetKey
}: ImageTableViewProps) => {
    return (
        <div className="px-4 sm:px-8 pb-8">
            <div className="overflow-x-auto min-h-[200px]">
                <Table key={listResetKey} className="w-full">
                    <TableHeader>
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
                    </TableHeader>
                    <TableBody>
                        {isLoading
                            ? Array.from({ length: 10 }).map((_, i) => (
                                <TableRow key={`skel-row-${i}`}>
                                    <TableCell><Skeleton className="w-12 h-12 rounded-md" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-32 rounded" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-24 rounded" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-24 rounded" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-12 rounded" /></TableCell>
                                </TableRow>
                            ))
                            : assets.length === 0 && !hasNextPage ? (
                                <TableRow>
                                    <TableCell colSpan={5}>
                                        <div className="flex justify-center text-center text-muted-foreground py-8">
                                            <p>{emptyMessage}</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : assets.map(asset => (
                                <ImageRow 
                                    key={asset.id} 
                                    asset={asset} 
                                    onClick={onAssetClick} 
                                    onDelete={onDeleteAsset}
                                    showPrompt={showPrompt}
                                />
                            ))
                        }
                    </TableBody>
                </Table>
            </div>

            {hasNextPage && assets.length > 0 && (
                <div className="flex justify-center mt-6">
                    <Button
                        variant="outline"
                        onClick={fetchNextPage}
                        disabled={isFetchingNextPage}
                    >
                        {isFetchingNextPage ? "Loading more ..." : "Load more"}
                    </Button>
                </div>
            )}
        </div>
    );
};
