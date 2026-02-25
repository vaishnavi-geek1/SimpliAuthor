import { apiGet } from '@/lib/api-client';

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
