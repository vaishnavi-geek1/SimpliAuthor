import { LayoutGrid, List, LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ViewType } from '../../hooks/use-asset-library';

interface AssetLibraryHeaderProps {
    title: string;
    description: string;
    actionButton?: {
        label: string;
        icon: LucideIcon;
        onClick: () => void;
    };
    view?: ViewType;
    setView?: (view: ViewType) => void;
}

export const AssetLibraryHeader = ({
    title,
    description,
    actionButton,
    view,
    setView
}: AssetLibraryHeaderProps) => {
    const showToggle = !!(view && setView);
    return (
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
            <div>
                <h2 className="text-xl font-semibold mb-1">{title}</h2>
                <p className="text-sm text-muted-foreground">{description}</p>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
                {actionButton && (
                    <Button onClick={actionButton.onClick} className="w-full sm:w-auto">
                        <actionButton.icon className="mr-2 h-4 w-4" />
                        {actionButton.label}
                    </Button>
                )}

                {showToggle && (
                    <div className="flex items-center gap-1 rounded-md p-1">
                        <Button
                            variant={view === 'grid' ? 'secondary' : 'outline'}
                            size="sm"
                            onClick={() => setView('grid')}
                            className="h-10 px-3"
                            title="Grid view"
                        >
                            <LayoutGrid className="h-4 w-4" />
                        </Button>
                        <Button
                            variant={view === 'table' ? 'secondary' : 'outline'}
                            size="sm"
                            onClick={() => setView('table')}
                            className="h-10 px-3"
                            title="Table view"
                        >
                            <List className="h-4 w-4" />
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
};
