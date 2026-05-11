import { format } from 'date-fns';
import { FileText } from 'lucide-react';
import { TableCell, TableRow } from '@/components/ui/table';
import { Asset } from '../../types';
import { AssetActionsMenu } from './AssetActionsMenu';
import { formatBytes } from '@/lib/utils';

interface FileRowProps {
    asset: Asset;
    onClick: (asset: Asset) => void;
    onDelete: (asset: Asset) => void;
    onDownload: (asset: Asset) => void;
}

export const FileRow = ({ asset, onClick, onDelete, onDownload }: FileRowProps) => {
    const getFileIcon = (fileType: string) => {
        if (fileType.includes('pdf')) return <FileText className="h-6 w-6 text-red-500" />;
        if (fileType.includes('word')) return <FileText className="h-6 w-6 text-blue-500" />;
        if (fileType.includes('presentation') || fileType.includes('powerpoint')) return <FileText className="h-6 w-6 text-orange-500" />;
        return <FileText className="h-6 w-6 text-muted-foreground" />;
    };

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
            <TableCell>{getFileIcon(asset.type)}</TableCell>
            <TableCell className="font-medium break-words max-w-[320px]">{asset.name}</TableCell>
            <TableCell className="hidden sm:table-cell">{formatBytes(asset.size)}</TableCell>
            <TableCell className="hidden md:table-cell">{format(asset.uploadedAt, 'PP')}</TableCell>
            <TableCell className="hidden lg:table-cell">{asset.uploadedBy}</TableCell>
            <TableCell className="text-right">
                <AssetActionsMenu 
                    asset={asset} 
                    onViewDetails={onClick} 
                    onDelete={onDelete} 
                    onDownload={onDownload}
                />
            </TableCell>
        </TableRow>
    );
};
