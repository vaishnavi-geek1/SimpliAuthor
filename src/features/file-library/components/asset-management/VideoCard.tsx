import Image from 'next/image';
import { Play, Loader2 } from 'lucide-react';
import { Asset } from '../../types';
import { AssetActionsMenu } from './AssetActionsMenu';
import { formatDuration, getVideoThumbnailAlt } from '../../utils/video-utils';

interface VideoCardProps {
    asset: Asset;
    thumbnailUrl?: string;
    duration?: number;
    onClick: (asset: Asset) => void;
    onDelete: (asset: Asset) => void;
}

export const VideoCard = ({ asset, thumbnailUrl, duration, onClick, onDelete }: VideoCardProps) => {
    const displayDuration = duration ?? asset.duration;

    return (
        <div
            className="group cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none rounded-lg"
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
            <div className="relative aspect-video rounded-lg overflow-hidden border bg-muted flex items-center justify-center">
                {thumbnailUrl ? (
                    <Image
                        src={thumbnailUrl}
                        alt={getVideoThumbnailAlt(asset)}
                        fill
                        className="object-cover"
                        unoptimized
                    />
                ) : (
                    <div className="flex flex-col items-center gap-2 opacity-50">
                        <Play className="h-8 w-8" />
                    </div>
                )}
                
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                        <Play className="h-5 w-5 text-white fill-white" />
                    </div>
                </div>

                <div className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded bg-black/60 text-[10px] text-white font-medium">
                    {displayDuration === null ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                        formatDuration(displayDuration)
                    )}
                </div>

                <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <AssetActionsMenu 
                        asset={asset} 
                        onViewDetails={onClick} 
                        onDelete={onDelete} 
                    />
                </div>
            </div>
            <p className="text-sm font-medium truncate mt-2" title={asset.name}>{asset.name}</p>
        </div>
    );
};
