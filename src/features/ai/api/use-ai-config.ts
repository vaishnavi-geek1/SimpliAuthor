"use client";

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAiProviders, getAiModelsByProvider, getWorkspaceAiConfig, saveWorkspaceAiConfig, WorkspaceAiConfigPayload } from '@/features/ai/api/workspace-ai-config.api';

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

export function useWorkspaceAiConfig(workspaceId: string | null) {
    return useQuery({
        queryKey: ['workspace-ai-config', workspaceId],
        queryFn: () => getWorkspaceAiConfig(workspaceId!),
        enabled: !!workspaceId,
    });
}

export function useSaveWorkspaceAiConfig() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (payload: WorkspaceAiConfigPayload) => saveWorkspaceAiConfig(payload),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['workspace-ai-config', variables.workspaceId] });
        },
    });
}
