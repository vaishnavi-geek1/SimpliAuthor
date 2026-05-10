import { MoreHorizontal, Eye, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
    DropdownMenu, 
    DropdownMenuContent, 
    DropdownMenuItem, 
    DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Asset } from '../types';

interface ImageActionsMenuProps {
    asset: Asset;
    onViewDetails: (asset: Asset) => void;
    onDelete: (asset: Asset) => void;
}

export const ImageActionsMenu = ({ asset, onViewDetails, onDelete }: ImageActionsMenuProps) => (
    <DropdownMenu>
        <DropdownMenuTrigger asChild>
            <Button
                variant="ghost"
                size="icon"
                onClick={(e) => e.stopPropagation()}
                aria-label="Open asset actions menu"
                title="Open asset actions menu"
            >
                <MoreHorizontal className="h-4 w-4" />
            </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onViewDetails(asset); }}>
                <Eye className="mr-2 h-4 w-4" />
                View Details
            </DropdownMenuItem>
            <DropdownMenuItem
                className="text-destructive focus:text-destructive focus:bg-destructive/10"
                onClick={(e) => {
                    e.stopPropagation();
                    onDelete(asset);
                }}
            >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
            </DropdownMenuItem>
        </DropdownMenuContent>
    </DropdownMenu>
);
