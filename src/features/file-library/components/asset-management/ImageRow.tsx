import Image from 'next/image';
import { format } from 'date-fns';
import { TableCell, TableRow } from '@/components/ui/table';
import { Asset } from '../../types';
import { AssetActionsMenu } from './AssetActionsMenu';
import { isSvgAsset, getImageAlt } from '../../utils/image-utils';

interface ImageRowProps {
    asset: Asset;
    onClick: (asset: Asset) => void;
    onDelete: (asset: Asset) => void;
    showPrompt?: boolean;
}

export const ImageRow = ({ asset, onClick, onDelete, showPrompt }: ImageRowProps) => {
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
                <div className="relative w-12 h-12 rounded-md overflow-hidden">
                    {isSvgAsset(asset) ? (
                        <Image 
                            src={asset.url} 
                            alt={getImageAlt(asset)} 
                            className="w-full h-full object-contain" 
                            width={48} 
                            height={48} 
                            unoptimized 
                        />
                    ) : (
                        <Image 
                            src={asset.url} 
                            alt={getImageAlt(asset)} 
                            fill 
                            className="object-cover" 
                            unoptimized 
                        />
                    )}
                </div>
            </TableCell>
            <TableCell className="font-medium">
                <div className="truncate max-w-[300px]" title={asset.name}>{asset.name}</div>
                {showPrompt && asset.promptText && (
                    <div className="text-xs text-muted-foreground truncate max-w-[300px]" title={asset.promptText}>
                        Prompt: {asset.promptText}
                    </div>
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
