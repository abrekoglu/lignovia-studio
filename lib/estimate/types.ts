export type EstimateSource = "gecmis_proje";

export type MatchQuality = "high" | "medium" | "low";

export type HistoricalItemRecord = {
  normalizedName: string;
  displayName: string;
  unitPrice: number;
  projectId: string;
  projectTitle: string;
  projectDurationDays: number | null;
};

export type QuoteLineEstimate = {
  lineId: string;
  description: string;
  quantity: number;
  unitPriceMin: number | null;
  unitPriceMax: number | null;
  unitPriceSuggested: number | null;
  durationDaysMin: number | null;
  durationDaysMax: number | null;
  durationDaysSuggested: number | null;
  sampleCount: number;
  referenceProjects: string[];
  source: EstimateSource;
  matchQuality: MatchQuality | null;
};

export type QuoteEstimateResult = {
  intro: string;
  lines: QuoteLineEstimate[];
  deadlineMin: string | null;
  deadlineMax: string | null;
  deadlineSuggested: string | null;
  historicalProjectCount: number;
};
