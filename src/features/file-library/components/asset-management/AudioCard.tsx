import { Music, Play, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Asset } from '../../types';
import { AssetActionsMenu } from './AssetActionsMenu';

interface AudioCardProps {
    asset: Asset;
    isPlaying?: boolean;
    onPlayPause?: (asset: Asset) => void;
    onClick: (asset: Asset) => void;
    onDelete: (asset: Asset) => void;
}

export const AudioCard = ({ asset, isPlaying, onPlayPause, onClick, onDelete }: AudioCardProps) => {
    return (
        <div
            className="group cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none rounded-lg border bg-white p-4 hover:shadow-md transition-all"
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
            <div className="relative aspect-video rounded-lg overflow-hidden bg-primary/5 flex items-center justify-center mb-3">
                <Music className="h-12 w-12 text-primary/20" />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors flex items-center justify-center">
                    <Button
                        variant="secondary"
                        size="icon"
                        className="h-12 w-12 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => {
                            e.stopPropagation();
                            onPlayPause?.(asset);
                        }}
                    >
                        {isPlaying ? <Pause className="h-6 w-6 fill-current" /> : <Play className="h-6 w-6 fill-current ml-1" />}
                    </Button>
                </div>
                <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <AssetActionsMenu 
                        asset={asset} 
                        onViewDetails={onClick} 
                        onDelete={onDelete} 
                    />
                </div>
            </div>
            <p className="text-sm font-medium truncate" title={asset.name}>{asset.name}</p>
            <p className="text-xs text-muted-foreground mt-1">{asset.uploadedBy}</p>
        </div>
    );
};
