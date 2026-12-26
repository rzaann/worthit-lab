export type CurrencyCode = 'IDR' | 'USD';

export type IncomeMode = 'monthly' | 'hourly' | 'allowance';

export type EvaluationType = 'one_time' | 'subscription';

export type UsagePeriod = 'day' | 'week' | 'month' | 'year' | 'total';

export type BillingCycle = 'weekly' | 'monthly' | 'quarterly' | 'yearly';

export type PriorityLevel = 'need' | 'want' | 'investment';

export type ItemCategory =
  | 'gadget'
  | 'fashion'
  | 'food_drink'
  | 'health_fitness'
  | 'entertainment'
  | 'productivity'
  | 'transport'
  | 'hobby'
  | 'home'
  | 'other';

export type VerdictLevel = 'worth_it' | 'consider' | 'rethink' | 'skip';

export type ItemStatus =
  | 'draft'
  | 'waiting'
  | 'bought'
  | 'skipped'
  | 'active'
  | 'cancelled';

export type WorkTimeStatus =
  | 'ok'
  | 'missing_income_profile'
  | 'non_positive_wage';

export type ScoreFactorKey =
  | 'cost_efficiency'
  | 'work_time_burden'
  | 'income_share'
  | 'priority_fit'
  | 'impulse_risk';

export type ReasonTone = 'positive' | 'neutral' | 'warning';

export interface IncomeProfile {
  mode: IncomeMode;
  currency: CurrencyCode;
  netAmount: number;
  workHoursPerWeek: number;
  commuteHoursPerWeek: number;
  monthlyWorkCost: number;
  updatedAt: string;
}

export interface RealHourlyWageResult {
  status: WorkTimeStatus;
  effectiveHourlyWage: number | null;
  nominalHourlyWage: number | null;
  monthlyNetIncome: number;
  monthlyDisposableWorkIncome: number;
  monthlyTotalWorkHours: number;
  workCostLeakRatioPct: number;
}

export interface ImpulseChecklist {
  alreadyOwnSimilar: boolean;
  wouldBuyWithoutDiscount: boolean;
  canPayCashWithoutDebt: boolean;
  hasSpaceAndTimeToUse: boolean;
  stillWantAfterSleep: boolean;
}

interface BaseEvaluationInput {
  id: string;
  name: string;
  category: ItemCategory;
  priority: PriorityLevel;
  status: ItemStatus;
  reviewDate: string | null;
  notes: string;
  impulseCheck: ImpulseChecklist | null;
  createdAt: string;
  updatedAt: string;
}

export interface OneTimeInput extends BaseEvaluationInput {
  type: 'one_time';
  price: number;
  extraOwnershipCost: number;
  annualMaintenanceCost: number;
  resaleValue: number;
  lifespanMonths: number;
  usageCount: number;
  usagePeriod: UsagePeriod;
}

export interface SubscriptionInput extends BaseEvaluationInput {
  type: 'subscription';
  pricePerCycle: number;
  billingCycle: BillingCycle;
  sharedMembers: number;
  monthlyUsageSessions: number | null;
  annualReturnRatePct: number;
  isAutoRenew: boolean;
}

export type EvaluationInput = OneTimeInput | SubscriptionInput;

export interface WorkTimeEquivalent {
  status: WorkTimeStatus;
  hours: number | null;
  workDays: number | null;
  percentOfMonthlyIncome: number | null;
}

export interface ScoreFactor {
  key: ScoreFactorKey;
  label: string;
  score: number;
  weight: number;
  detail: string;
}

export interface EvaluationReason {
  code: string;
  tone: ReasonTone;
  message: string;
}

export interface OpportunityCostProjection {
  annualReturnRatePct: number;
  oneYear: number;
  threeYears: number;
  fiveYears: number;
}

export interface OneTimeMetrics {
  kind: 'one_time';
  grossTotalCost: number;
  netTotalCost: number;
  totalUses: number;
  costPerUse: number | null;
  costPerDay: number;
  costPerMonth: number;
  isResaleProfit: boolean;
}

export interface SubscriptionMetrics {
  kind: 'subscription';
  effectivePricePerCycle: number;
  monthlyEquivalent: number;
  annualCost: number;
  threeYearCost: number;
  fiveYearCost: number;
  costPerSession: number | null;
  opportunityCost: OpportunityCostProjection;
}

export interface EvaluationResult {
  itemId: string;
  type: EvaluationType;
  score: number;
  verdict: VerdictLevel;
  summary: string;
  recommendedCoolingOffDays: number;
  recommendedReviewDate: string | null;
  headlineCost: number | null;
  upfrontWorkTime: WorkTimeEquivalent;
  effectiveWorkTime: WorkTimeEquivalent;
  metrics: OneTimeMetrics | SubscriptionMetrics;
  scoreBreakdown: ScoreFactor[];
  reasons: EvaluationReason[];
  impulseWarningCount: number;
}

export interface ComparisonPairResult {
  leftItemId: string;
  rightItemId: string;
  winnerItemId: string | null;
  monthlyCostDelta: number;
  breakEvenMonths: number | null;
  explanation: string;
}

export interface CategoryBenchmark {
  category: ItemCategory;
  label: string;
  suggestedLifespanMonths: number;
  goodCostPerUseMax: number;
  fairCostPerUseMax: number;
  exampleItem: string;
}

export interface ValidationIssue {
  field: string;
  code: string;
  message: string;
}

export interface WorthItState {
  schemaVersion: 1;
  incomeProfile: IncomeProfile | null;
  items: EvaluationInput[];
  activeItemId: string | null;
  storageWarning: string | null;
  lastUpdatedAt: string;
}

export interface StoragePayload {
  schemaVersion: 1;
  incomeProfile: IncomeProfile | null;
  items: EvaluationInput[];
  exportedAt: string;
}
