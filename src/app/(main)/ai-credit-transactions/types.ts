/** AI Credit transaction types - structured for easy API integration */

export type FeatureType =
  | "AI Course Generation"
  | "AI Image Creation"
  | "AI Text Enhancement"
  | "AI Video Generation"
  | "Voucher Applied";

export interface AICreditTransaction {
  id: string;
  featureUsed: FeatureType;
  dateTime: string; // ISO date string
  usedBy: string;
  consumption: number; // positive = top-up, negative = usage
}

export interface ConsumptionSummary {
  aiCourseGeneration: number;
  aiImageCreation: number;
  aiTextEnhancement: number;
  aiVideoGeneration: number;
  totalConsumption: number;
}

export interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}
