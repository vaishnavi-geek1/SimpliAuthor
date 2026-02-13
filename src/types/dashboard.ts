
export interface DashboardFeatureItem {
    featureKey: string;
    label: string;
    usedCount: number;
}

export interface DashboardFeatureUsage {
    items: DashboardFeatureItem[];
}

export interface DashboardAiUsage {
    generatedCourses: number;
    generatedImages: number;
    generatedTextEnhancements: number;
}

export interface DashboardOverview {
    totalCourses: number;
    courseTemplates: number;
    lessonTemplates: number;
}

export interface DashboardSubscription {
    planName: string;
    currentBalance: number;
    currency: string;
    totalBalance: number;
    usedBalance: number;
    expiryDate: string;
}

export interface DashboardData {
    overview: DashboardOverview;
    aiUsage: DashboardAiUsage;
    featureUsage: DashboardFeatureUsage;
    subscription: DashboardSubscription;
}

export interface DashboardSummaryResponse {
    success: boolean;
    status: number;
    data: DashboardData;
    count: number | null;
    errorCode: string | null;
    timestamp: string;
    message: string;
}
