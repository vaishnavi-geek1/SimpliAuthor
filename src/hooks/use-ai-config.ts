"use client";

import { useQuery } from '@tanstack/react-query';
import { getAiProviders, getAiModelsByProvider } from '@/store/feature/api/workspace-ai-config';

export function useAiProviders() {
    return useQuery({
        queryKey: ['ai-providers'],
        queryFn: getAiProviders,
    });
}

export function useAiModels(providerCode?: string) {
    return useQuery({
        queryKey: ['ai-models', providerCode],
        queryFn: () => getAiModelsByProvider(providerCode!),
        enabled: !!providerCode,
    });
}
