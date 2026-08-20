// ==================================================
// PUMP PULSE DETERMINISTIC ANOMALY DETECTION ENGINE
// Statistical analysis (Mean, Standard Deviation, Z-Score, Percentage Deviation)
// ==================================================

import { round2, round4 } from './calculations';

export interface MetricDataPoint {
  date: string; // YYYY-MM-DD
  value: number;
}

export interface DetectedAnomaly {
  stationId: string;
  date: string;
  metric: string;
  actualValue: number;
  expectedValue: number;
  deviationPercentage: number;
  zScore: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
}

/**
 * Calculates mean (average) of an array of numbers.
 */
export function calculateMean(values: number[]): number {
  if (values.length === 0) return 0;
  const sum = values.reduce((a, b) => a + b, 0);
  return sum / values.length;
}

/**
 * Calculates sample standard deviation.
 */
export function calculateStdDev(values: number[], mean: number): number {
  if (values.length <= 1) return 0;
  const squareDiffs = values.map((val) => Math.pow(val - mean, 2));
  const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / (values.length - 1);
  return Math.sqrt(avgSquareDiff);
}

/**
 * Computes Z-Score: (x - mean) / stdDev
 */
export function calculateZScore(value: number, mean: number, stdDev: number): number {
  if (stdDev === 0) return 0;
  return (value - mean) / stdDev;
}

/**
 * Analyzes a series of data points for a specific metric and flags statistical anomalies.
 */
export function analyzeMetricAnomalies(
  stationId: string,
  metricName: string,
  history: MetricDataPoint[],
  currentPoint: MetricDataPoint
): DetectedAnomaly | null {
  const values = history.map((h) => h.value);
  if (values.length < 3) {
    // Insufficient historical baseline
    return null;
  }

  const mean = calculateMean(values);
  const stdDev = calculateStdDev(values, mean);
  const zScore = calculateZScore(currentPoint.value, mean, stdDev);
  const absZ = Math.abs(zScore);

  let devPercent = 0;
  if (mean !== 0) {
    devPercent = round2(((currentPoint.value - mean) / mean) * 100);
  }

  const absDevPercent = Math.abs(devPercent);

  // Determine severity based on Z-score and percentage deviation
  let severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | null = null;

  if (absZ >= 3.5 || absDevPercent >= 50) {
    severity = 'CRITICAL';
  } else if (absZ >= 3.0 || absDevPercent >= 35) {
    severity = 'HIGH';
  } else if (absZ >= 2.0 || absDevPercent >= 20) {
    severity = 'MEDIUM';
  } else if (absZ >= 1.5 || absDevPercent >= 15) {
    severity = 'LOW';
  }

  if (!severity) {
    return null; // Normal variation
  }

  const direction = currentPoint.value > mean ? 'spike' : 'drop';
  const description = `Unusual ${direction} in ${metricName}. Actual value (${round2(
    currentPoint.value
  )}) deviates by ${devPercent > 0 ? '+' : ''}${devPercent}% from the 30-day baseline average (${round2(
    mean
  )}), with a Z-Score of ${round2(zScore)}.`;

  return {
    stationId,
    date: currentPoint.date,
    metric: metricName,
    actualValue: round2(currentPoint.value),
    expectedValue: round2(mean),
    deviationPercentage: devPercent,
    zScore: round2(zScore),
    severity,
    description,
  };
}

/**
 * Runs full anomaly detection across all metrics for a given station's daily dataset.
 */
export function runFullAnomalyDetection(
  stationId: string,
  targetDate: string,
  dailySalesHistory: Array<{
    date: string;
    total_revenue: number;
    petrol_litres: number;
    diesel_litres: number;
    transaction_count?: number;
  }>,
  reconciliationHistory: Array<{
    date: string;
    variance: number;
  }>,
  inventoryHistory: Array<{
    date: string;
    sold: number;
  }>
): DetectedAnomaly[] {
  const anomalies: DetectedAnomaly[] = [];

  const targetSale = dailySalesHistory.find((d) => d.date === targetDate);
  if (targetSale) {
    const historicalSales = dailySalesHistory.filter((d) => d.date < targetDate);

    // 1. Revenue Anomaly
    const revHistory = historicalSales.map((h) => ({ date: h.date, value: h.total_revenue }));
    const revAnomaly = analyzeMetricAnomalies(
      stationId,
      'Total Revenue',
      revHistory,
      { date: targetDate, value: targetSale.total_revenue }
    );
    if (revAnomaly) anomalies.push(revAnomaly);

    // 2. Petrol Volume Anomaly
    const petrolHistory = historicalSales.map((h) => ({ date: h.date, value: h.petrol_litres }));
    const petrolAnomaly = analyzeMetricAnomalies(
      stationId,
      'Petrol Sales Volume (L)',
      petrolHistory,
      { date: targetDate, value: targetSale.petrol_litres }
    );
    if (petrolAnomaly) anomalies.push(petrolAnomaly);

    // 3. Diesel Volume Anomaly
    const dieselHistory = historicalSales.map((h) => ({ date: h.date, value: h.diesel_litres }));
    const dieselAnomaly = analyzeMetricAnomalies(
      stationId,
      'Diesel Sales Volume (L)',
      dieselHistory,
      { date: targetDate, value: targetSale.diesel_litres }
    );
    if (dieselAnomaly) anomalies.push(dieselAnomaly);

    // 4. Transaction Count Anomaly
    if (targetSale.transaction_count !== undefined) {
      const txHistory = historicalSales
        .filter((h) => h.transaction_count !== undefined)
        .map((h) => ({ date: h.date, value: h.transaction_count! }));
      const txAnomaly = analyzeMetricAnomalies(
        stationId,
        'Daily Transaction Volume',
        txHistory,
        { date: targetDate, value: targetSale.transaction_count }
      );
      if (txAnomaly) anomalies.push(txAnomaly);
    }
  }

  // 5. Reconciliation Variance Anomaly
  const targetRecon = reconciliationHistory.find((r) => r.date === targetDate);
  if (targetRecon) {
    const historicalRecon = reconciliationHistory
      .filter((r) => r.date < targetDate)
      .map((r) => ({ date: r.date, value: Math.abs(r.variance) }));
    const reconAnomaly = analyzeMetricAnomalies(
      stationId,
      'Reconciliation Cash Variance',
      historicalRecon,
      { date: targetDate, value: Math.abs(targetRecon.variance) }
    );
    if (reconAnomaly) anomalies.push(reconAnomaly);
  }

  // 6. Inventory Movement Anomaly
  const targetInv = inventoryHistory.find((i) => i.date === targetDate);
  if (targetInv) {
    const historicalInv = inventoryHistory
      .filter((i) => i.date < targetDate)
      .map((i) => ({ date: i.date, value: i.sold }));
    const invAnomaly = analyzeMetricAnomalies(
      stationId,
      'Fuel Inventory Sold',
      historicalInv,
      { date: targetDate, value: targetInv.sold }
    );
    if (invAnomaly) anomalies.push(invAnomaly);
  }

  return anomalies;
}
