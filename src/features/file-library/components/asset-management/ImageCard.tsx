import Image from 'next/image';
import { Asset } from '../../types';
import { AssetActionsMenu } from './AssetActionsMenu';
import { isSvgAsset, getImageAlt } from '../../utils/image-utils';

interface ImageCardProps {
    asset: Asset;
    onClick: (asset: Asset) => void;
    onDelete: (asset: Asset) => void;
    showPrompt?: boolean;
}

export const ImageCard = ({ asset, onClick, onDelete, showPrompt }: ImageCardProps) => {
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
            <div className="relative aspect-video rounded-lg overflow-hidden border">
                {isSvgAsset(asset) ? (
                    <Image 
                        src={asset.url} 
                        alt={getImageAlt(asset)} 
                        className="absolute inset-0 w-full h-full object-contain" 
                        fill 
                        unoptimized 
                    />
                ) : (
                    <Image 
                        src={asset.url} 
                        alt={getImageAlt(asset)} 
                        fill 
                        className="object-fill" 
                        unoptimized 
                    />
                )}
                <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <AssetActionsMenu 
                        asset={asset} 
                        onViewDetails={onClick} 
                        onDelete={onDelete} 
                    />
                </div>
            </div>
            <p className="text-sm font-medium truncate mt-2" title={asset.name}>{asset.name}</p>
            {showPrompt && asset.promptText && (
                <p className="text-xs text-muted-foreground truncate" title={asset.promptText}>
                    Prompt: {asset.promptText}
                </p>
            )}
        </div>
    );
};
