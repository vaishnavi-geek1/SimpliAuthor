import Image from 'next/image';
import { format } from 'date-fns';
import { Play, Loader2 } from 'lucide-react';
import { TableCell, TableRow } from '@/components/ui/table';
import { Asset } from '../../types';
import { AssetActionsMenu } from './AssetActionsMenu';
import { formatDuration, getVideoThumbnailAlt } from '../../utils/video-utils';

interface VideoRowProps {
    asset: Asset;
    thumbnailUrl?: string;
    duration?: number;
    onClick: (asset: Asset) => void;
    onDelete: (asset: Asset) => void;
}

export const VideoRow = ({ asset, thumbnailUrl, duration, onClick, onDelete }: VideoRowProps) => {
    const displayDuration = duration ?? asset.duration;

    return (
        <TableRow
            className="cursor-pointer hover:bg-muted/50"
            onClick={() => onClick(asset)}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onClick(asset);
                }
            }}
            tabIndex={0}
            role="button"
            aria-label={`View details for ${asset.name}`}
        >
            <TableCell>
                <div className="relative w-12 h-12 rounded-md overflow-hidden bg-muted flex items-center justify-center">
                    {thumbnailUrl ? (
                        <Image
                            src={thumbnailUrl}
                            alt={getVideoThumbnailAlt(asset)}
                            fill
                            className="object-cover"
                            unoptimized
                        />
                    ) : (
                        <Play className="h-4 w-4 opacity-50" />
                    )}
                </div>
            </TableCell>
            <TableCell className="font-medium">
                <div className="truncate max-w-[300px]" title={asset.name}>{asset.name}</div>
            </TableCell>
            <TableCell>
                {displayDuration === null ? (
                    <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                ) : (
                    formatDuration(displayDuration)
                )}
            </TableCell>
            <TableCell className="hidden md:table-cell">{format(asset.uploadedAt, 'PP')}</TableCell>
            <TableCell className="hidden lg:table-cell">{asset.uploadedBy}</TableCell>
            <TableCell className="text-right">
                <AssetActionsMenu 
                    asset={asset} 
                    onViewDetails={onClick} 
                    onDelete={onDelete} 
                />
            </TableCell>
        </TableRow>
    );
};
