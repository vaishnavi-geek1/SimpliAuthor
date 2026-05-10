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
import { Asset } from '../../types';

interface AssetTableViewProps {
    assets: Asset[];
    isLoading: boolean;
    hasNextPage: boolean;
    isFetchingNextPage: boolean;
    fetchNextPage: () => void;
    emptyMessage: string;
    renderHeader: () => React.ReactNode;
    renderRow: (asset: Asset) => React.ReactNode;
    listResetKey?: string;
}

export const AssetTableView = ({
    assets,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    emptyMessage,
    renderHeader,
    renderRow,
    listResetKey
}: AssetTableViewProps) => {
    return (
        <div className="px-4 sm:px-8 pb-8">
            <div className="overflow-x-auto min-h-[200px]">
                <Table key={listResetKey} className="w-full">
                    <TableHeader>
                        {renderHeader()}
                    </TableHeader>
                    <TableBody>
                        {isLoading
                            ? Array.from({ length: 10 }).map((_, i) => (
                                <TableRow key={`skel-row-${i}`}>
                                    <TableCell><Skeleton className="w-12 h-12 rounded-md" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-32 rounded" /></TableCell>
                                    <TableCell className="hidden md:table-cell"><Skeleton className="h-4 w-24 rounded" /></TableCell>
                                    <TableCell className="hidden lg:table-cell"><Skeleton className="h-4 w-24 rounded" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-12 rounded" /></TableCell>
                                </TableRow>
                            ))
                            : assets.length === 0 && !hasNextPage ? (
                                <TableRow>
                                    <TableCell colSpan={10}>
                                        <div className="flex justify-center text-center text-muted-foreground py-8">
                                            <p>{emptyMessage}</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : assets.map(renderRow)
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
