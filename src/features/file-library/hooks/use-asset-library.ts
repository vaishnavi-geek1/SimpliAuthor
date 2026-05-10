import { useState, useMemo, useEffect } from 'react';
import { useFilesInfinite, useContentTypes, useActiveUsers } from '../api/use-files';
import { mapApiFileToAsset } from '../utils/asset-mapping';

export type ViewType = 'grid' | 'table';
export type AssetType = 'image' | 'video' | 'audio' | 'files';

export function useDebouncedValue<T>(value: T, delayMs: number) {
    const [debounced, setDebounced] = useState<T>(value);
    useEffect(() => {
        const handle = setTimeout(() => setDebounced(value), delayMs);
        return () => clearTimeout(handle);
    }, [value, delayMs]);
    return debounced;
}

export function useAssetLibrary(assetType: AssetType) {
    const [view, setView] = useState<ViewType>(() => {
        if (typeof window !== 'undefined') {
            const saved = window.localStorage.getItem(`asset_${assetType}_view`);
            if (saved === 'grid' || saved === 'table') return saved as ViewType;
        }
        return 'table';
    });
    
    const [searchQuery, setSearchQuery] = useState('');
    const [fileTypeFilter, setFileTypeFilter] = useState('all');
    const [uploaderFilter, setUploaderFilter] = useState('all');
    const [tagFilter, setTagFilter] = useState('');
    const [activeTab, setActiveTab] = useState('uploaded');

    const debouncedSearchQuery = useDebouncedValue(searchQuery, 400);
    const debouncedTagFilter = useDebouncedValue(tagFilter, 400);

    const activeUsersQuery = useActiveUsers();
    const uploaderNameToIdMap = useMemo(() => {
        const map: Record<string, string> = {};
        const users = activeUsersQuery.data?.data || [];
        users.forEach(u => {
            const fullName = [u.firstName, u.lastName].filter(Boolean).join(' ');
            const display = fullName || u.email || '';
            const id = u.email || u.id || u.userId || '';
            if (display && id) map[display] = id;
        });
        return map;
    }, [activeUsersQuery.data]);

    const generatedByAI = useMemo(() => {
        if (activeTab === 'uploaded') return false;
        if (activeTab === 'ai') return true;
        return undefined;
    }, [activeTab]);

    const infinite = useFilesInfinite(10, assetType, {
        contentTypeDetail: fileTypeFilter !== 'all' ? fileTypeFilter : undefined,
        uploader: uploaderFilter !== 'all' ? (uploaderNameToIdMap[uploaderFilter] || uploaderFilter) : undefined,
        name: debouncedSearchQuery || undefined,
        tag: debouncedTagFilter.trim() || undefined,
        generatedByAI: generatedByAI
    });

    const assets = useMemo(() => {
        const allFiles = infinite.data?.pages.flatMap(page => page.items) || [];
        try {
            if (assetType === 'files') {
                const filtered = allFiles.filter(file => {
                    const contentType = (file.contentType || '').toLowerCase();
                    const isImage = contentType.startsWith('image/');
                    const isMp4 = contentType === 'video/mp4' || (file.originalFilename || '').toLowerCase().endsWith('.mp4');
                    const isAudio = contentType.startsWith('audio/');
                    return !isImage && !isMp4 && !isAudio;
                });
                return filtered.map(mapApiFileToAsset);
            }
            
            const typePrefix = assetType === 'files' ? '' : `${assetType}/`;
            const filtered = typePrefix 
                ? allFiles.filter(file => (file.contentType || '').startsWith(typePrefix))
                : allFiles;
                
            return filtered.map(mapApiFileToAsset);
        } catch (error) {
            console.error(`Error mapping ${assetType} files to assets:`, error);
            return [];
        }
    }, [infinite.data, assetType]);

    const contentTypesQuery = useContentTypes(assetType);
    const uniqueTypes = contentTypesQuery.data?.data || [];

    const uniqueUploaders = useMemo(() => {
        const users = activeUsersQuery.data?.data || [];
        const set = new Set<string>();
        users.forEach(u => {
            const fullName = [u.firstName, u.lastName].filter(Boolean).join(' ');
            const display = fullName || u.email || '';
            if (display) set.add(display);
        });
        return Array.from(set);
    }, [activeUsersQuery.data]);

    const listResetKey = useMemo(() => JSON.stringify({
        search: debouncedSearchQuery || '',
        type: fileTypeFilter || 'all',
        uploader: uploaderFilter || 'all',
        tag: debouncedTagFilter || '',
        tab: activeTab
    }), [debouncedSearchQuery, fileTypeFilter, uploaderFilter, debouncedTagFilter, activeTab]);

    useEffect(() => {
        infinite.refetch();
    }, [listResetKey]);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            window.localStorage.setItem(`asset_${assetType}_view`, view);
        }
    }, [view, assetType]);

    return {
        view,
        setView,
        searchQuery,
        setSearchQuery,
        fileTypeFilter,
        setFileTypeFilter,
        uploaderFilter,
        setUploaderFilter,
        tagFilter,
        setTagFilter,
        activeTab,
        setActiveTab,
        assets,
        infinite,
        uniqueTypes,
        uniqueUploaders,
        listResetKey,
        isLoadingTypes: contentTypesQuery.isLoading,
        isLoadingUsers: activeUsersQuery.isLoading
    };
}
