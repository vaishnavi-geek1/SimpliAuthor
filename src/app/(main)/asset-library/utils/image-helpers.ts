import { Asset } from '../types';

export const isSvgAsset = (asset: Asset) => {
    const type = (asset.type || '').toLowerCase();
    const name = (asset.name || '').toLowerCase();
    return type.includes('svg') || name.endsWith('.svg');
};

export const getImageAlt = (asset: Asset, options?: { prefix?: string }) => {
    if (asset.alt && asset.alt.trim()) return asset.alt.trim();
    const rawName = asset.name || '';
    const withoutExt = rawName.replace(/\.[^/.]+$/, '');
    const pretty = withoutExt.replace(/[-_]+/g, ' ').trim();
    const base = pretty || 'image asset';
    if (options?.prefix) return `${options.prefix} ${base}`;
    return `Image of ${base}`;
};
