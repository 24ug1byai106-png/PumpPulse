// ==================================================
// PUMP PULSE CRITICAL CALCULATIONS UNIT TESTS
// ==================================================

import { describe, test, expect } from 'vitest';
import {
  calculateFuelRevenue,
  calculateGrossMargin,
  calculateInventory,
  calculateDaysRemaining,
  calculateReconciliation,
  round2,
} from '../lib/calculations';
import { analyzeMetricAnomalies, calculateZScore } from '../lib/anomalyEngine';

describe('PumpPulse Mathematical & Financial Engine Tests', () => {
  test('calculateFuelRevenue computes correct revenue with 2-decimal rounding', () => {
    const res = calculateFuelRevenue(1250.5, 104.5, 2300.25, 92.8);
    expect(res.petrolRevenue).toBe(130677.25);
    expect(res.dieselRevenue).toBe(213463.2);
    expect(res.totalRevenue).toBe(344140.45);
  });

  test('calculateFuelRevenue handles zero and negative litres gracefully', () => {
    const res = calculateFuelRevenue(-500, 104.5, 0, 92.8);
    expect(res.petrolRevenue).toBe(0);
    expect(res.dieselRevenue).toBe(0);
    expect(res.totalRevenue).toBe(0);
  });

  test('calculateGrossMargin computes exact profit margins', () => {
    // Petrol: 1000L * (104.5 - 94.2) = 1000 * 10.3 = 10300
    // Diesel: 2000L * (92.8 - 83.5) = 2000 * 9.3 = 18600
    const margin = calculateGrossMargin(1000, 104.5, 94.2, 2000, 92.8, 83.5);
    expect(margin.petrolMargin).toBe(10300);
    expect(margin.dieselMargin).toBe(18600);
    expect(margin.totalMargin).toBe(28900);
  });

  test('calculateInventory computes closing stock correctly', () => {
    const closing = calculateInventory(15000, 10000, 8500);
    expect(closing).toBe(16500);
  });

  test('calculateDaysRemaining handles zero consumption and normal cases', () => {
    expect(calculateDaysRemaining(4200, 1800)).toBe(2.33);
    expect(calculateDaysRemaining(4200, 0)).toBe(999);
    expect(calculateDaysRemaining(0, 1800)).toBe(0);
  });

  test('calculateReconciliation computes cash register variance and status', () => {
    const result = calculateReconciliation({
      expectedAmount: 383000,
      cashAmount: 145000,
      upiAmount: 165000,
      cardAmount: 48000,
      creditAmount: 25000,
    });

    expect(result.expectedAmount).toBe(383000);
    expect(result.actualAmount).toBe(383000);
    expect(result.variance).toBe(0);
    expect(result.variancePercentage).toBe(0);
    expect(result.status).toBe('MATCHED');
  });

  test('calculateReconciliation flags INVESTIGATE when cash shortfall occurs', () => {
    const result = calculateReconciliation({
      expectedAmount: 383000,
      cashAmount: 130000, // 15,000 shortfall
      upiAmount: 165000,
      cardAmount: 48000,
      creditAmount: 25000,
    });

    expect(result.variance).toBe(-15000);
    expect(result.status).toBe('INVESTIGATE');
  });

  test('Z-Score calculation and Anomaly Engine detection', () => {
    const z = calculateZScore(150, 100, 15);
    expect(round2(z)).toBe(3.33);

    const history = [
      { date: '2026-08-01', value: 100 },
      { date: '2026-08-02', value: 102 },
      { date: '2026-08-03', value: 98 },
      { date: '2026-08-04', value: 101 },
      { date: '2026-08-05', value: 99 },
    ];

    const anomaly = analyzeMetricAnomalies('stn-001', 'Total Revenue', history, {
      date: '2026-08-06',
      value: 280, // Massive spike
    });

    expect(anomaly).not.toBeNull();
    expect(anomaly?.severity).toBe('CRITICAL');
  });
});
