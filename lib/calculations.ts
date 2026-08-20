// ==================================================
// PUMP PULSE CALCULATION ENGINE
// Decimal-safe financial and inventory calculation library
// ==================================================

/**
 * Safely rounds numbers to 2 decimal places to avoid floating-point errors.
 */
export function round2(val: number): number {
  if (isNaN(val) || !isFinite(val)) return 0;
  return Math.round((val + Number.EPSILON) * 100) / 100;
}

/**
 * Safely rounds numbers to 4 decimal places for precise percentages.
 */
export function round4(val: number): number {
  if (isNaN(val) || !isFinite(val)) return 0;
  return Math.round((val + Number.EPSILON) * 10000) / 10000;
}

export interface FuelRevenueResult {
  petrolRevenue: number;
  dieselRevenue: number;
  totalRevenue: number;
}

export function calculateFuelRevenue(
  petrolLitres: number,
  petrolSellingPrice: number,
  dieselLitres: number,
  dieselSellingPrice: number
): FuelRevenueResult {
  const petrolRevenue = round2(Math.max(0, petrolLitres) * Math.max(0, petrolSellingPrice));
  const dieselRevenue = round2(Math.max(0, dieselLitres) * Math.max(0, dieselSellingPrice));
  const totalRevenue = round2(petrolRevenue + dieselRevenue);

  return {
    petrolRevenue,
    dieselRevenue,
    totalRevenue,
  };
}

export interface GrossMarginResult {
  petrolMargin: number;
  dieselMargin: number;
  totalMargin: number;
}

export function calculateGrossMargin(
  petrolLitres: number,
  petrolSellingPrice: number,
  petrolPurchasePrice: number,
  dieselLitres: number,
  dieselSellingPrice: number,
  dieselPurchasePrice: number
): GrossMarginResult {
  const petrolUnitMargin = petrolSellingPrice - petrolPurchasePrice;
  const dieselUnitMargin = dieselSellingPrice - dieselPurchasePrice;

  const petrolMargin = round2(Math.max(0, petrolLitres) * petrolUnitMargin);
  const dieselMargin = round2(Math.max(0, dieselLitres) * dieselUnitMargin);
  const totalMargin = round2(petrolMargin + dieselMargin);

  return {
    petrolMargin,
    dieselMargin,
    totalMargin,
  };
}

export function calculateInventory(
  openingStock: number,
  received: number,
  sold: number
): number {
  const closing = Math.max(0, openingStock) + Math.max(0, received) - Math.max(0, sold);
  return round2(closing);
}

export function calculateDaysRemaining(
  currentStock: number,
  avgDailyConsumption: number
): number {
  if (avgDailyConsumption <= 0) return 999;
  const days = Math.max(0, currentStock) / avgDailyConsumption;
  return round2(days);
}

export interface ReconciliationResult {
  expectedAmount: number;
  actualAmount: number;
  cashAmount: number;
  upiAmount: number;
  cardAmount: number;
  creditAmount: number;
  variance: number;
  variancePercentage: number;
  status: 'MATCHED' | 'MINOR_VARIANCE' | 'INVESTIGATE';
}

export interface ReconciliationInput {
  expectedAmount: number;
  cashAmount: number;
  upiAmount: number;
  cardAmount: number;
  creditAmount: number;
  tolerancePercentage?: number;
}

export function calculateReconciliation(input: ReconciliationInput): ReconciliationResult {
  const cash = round2(Math.max(0, input.cashAmount || 0));
  const upi = round2(Math.max(0, input.upiAmount || 0));
  const card = round2(Math.max(0, input.cardAmount || 0));
  const credit = round2(Math.max(0, input.creditAmount || 0));

  const actualAmount = round2(cash + upi + card + credit);
  const expectedAmount = round2(Math.max(0, input.expectedAmount || 0));
  const variance = round2(actualAmount - expectedAmount);

  let variancePercentage = 0;
  if (expectedAmount > 0) {
    variancePercentage = round4((variance / expectedAmount) * 100);
  }

  const absVarPercent = Math.abs(variancePercentage);
  const tolerance = input.tolerancePercentage ?? 1.0; // default 1% tolerance

  let status: 'MATCHED' | 'MINOR_VARIANCE' | 'INVESTIGATE' = 'MATCHED';
  if (absVarPercent > 3.0 || Math.abs(variance) > 5000) {
    status = 'INVESTIGATE';
  } else if (absVarPercent > tolerance || Math.abs(variance) > 500) {
    status = 'MINOR_VARIANCE';
  }

  return {
    expectedAmount,
    actualAmount,
    cashAmount: cash,
    upiAmount: upi,
    cardAmount: card,
    creditAmount: credit,
    variance,
    variancePercentage,
    status,
  };
}
