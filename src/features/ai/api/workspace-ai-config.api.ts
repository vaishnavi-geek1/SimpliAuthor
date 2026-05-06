import { apiGet, apiPost } from '@/lib/api-client';

export type AiProvider = {
    id: string;
    code: string;
    displayName: string;
    baseUrl: string;
    responsesUrl?: string;
    imageUrl?: string;
    createdAt?: string;
    updatedAt?: string;
};

export type AiModel = {
    id: string;
    modelName: string;
    /** Human-readable label from API (e.g. "GPT-4o mini") */
    displayName?: string | null;
    modelType: string;
    description?: string | null;
};

export type AiModelsResponse = {
    IMAGE: AiModel[];
    TEXT: AiModel[];
};

export async function getAiProviders() {
    const response = await apiGet<{ success: boolean; data: AiProvider[] }>('/workspace-ai-config/providers');
    return response?.data || [];
}

export async function getAiModelsByProvider(providerCode: string) {
    const response = await apiGet<{ success: boolean; data: AiModelsResponse }>(`/workspace-ai-config/models/${providerCode}`);
    return response?.data || null;
}

export type WorkspaceAiConfigPayload = {
    workspaceId: string;
    source: "usePlatformAIKey" | "useCustomKey";
    models: {
        ai_TYPE: "TEXT" | "IMAGE";
        provider_code: string;
        api_key: string;
        model_id: string;
    }[];
};

export async function getWorkspaceAiConfig(workspaceId: string) {
    const response = await apiGet<{ success: boolean; data: any }>(`/workspace-ai-config?workspaceId=${workspaceId}`);
    return response?.data || null;
}

export async function saveWorkspaceAiConfig(payload: WorkspaceAiConfigPayload) {
    const response = await apiPost<{ success: boolean; data: any }>('/workspace-ai-config', payload);
    return response;
}
