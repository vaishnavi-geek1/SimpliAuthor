import { format } from 'date-fns';
import { Music, Play, Pause } from 'lucide-react';
import { TableCell, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Asset } from '../../types';
import { AssetActionsMenu } from './AssetActionsMenu';
import { formatBytes } from '@/lib/utils';

interface AudioRowProps {
    asset: Asset;
    isPlaying?: boolean;
    onPlayPause?: (asset: Asset) => void;
    onClick: (asset: Asset) => void;
    onDelete: (asset: Asset) => void;
}

export const AudioRow = ({ asset, isPlaying, onPlayPause, onClick, onDelete }: AudioRowProps) => {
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
                <div className="flex items-center justify-center w-10 h-10 rounded bg-primary/10 text-primary">
                    <Music className="h-5 w-5" />
                </div>
            </TableCell>
            <TableCell className="font-medium">
                <div className="flex items-center gap-3">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-full"
                        onClick={(e) => {
                            e.stopPropagation();
                            onPlayPause?.(asset);
                        }}
                    >
                        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </Button>
                    <div className="truncate max-w-[300px]" title={asset.name}>{asset.name}</div>
                </div>
            </TableCell>
            <TableCell className="hidden sm:table-cell">{formatBytes(asset.size)}</TableCell>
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
