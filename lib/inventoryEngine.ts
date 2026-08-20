// ==================================================
// PUMP PULSE INVENTORY INTELLIGENCE ENGINE
// Status calculations, stock level warnings, consumption tracking
// ==================================================

import { round2, calculateDaysRemaining } from './calculations';

export interface TankStatusInput {
  id: string;
  tankName: string;
  fuelType: 'PETROL' | 'DIESEL';
  capacityLitres: number;
  currentStock: number;
  reorderLevel: number;
  avgDailyConsumption: number;
}

export type InventoryStatus = 'SAFE' | 'LOW' | 'REORDER_SOON' | 'CRITICAL';

export interface TankIntelligenceResult {
  id: string;
  tankName: string;
  fuelType: 'PETROL' | 'DIESEL';
  capacityLitres: number;
  currentStock: number;
  fillPercentage: number;
  avgDailyConsumption: number;
  daysRemaining: number;
  reorderLevel: number;
  status: InventoryStatus;
  alertMessage: string | null;
}

export function analyzeTankIntelligence(tank: TankStatusInput): TankIntelligenceResult {
  const current = round2(Math.max(0, tank.currentStock));
  const capacity = round2(Math.max(1, tank.capacityLitres));
  const fillPercentage = round2((current / capacity) * 100);
  const avgConsumption = round2(Math.max(0, tank.avgDailyConsumption));
  const daysRemaining = calculateDaysRemaining(current, avgConsumption);
  const reorder = round2(Math.max(0, tank.reorderLevel));

  let status: InventoryStatus = 'SAFE';
  let alertMessage: string | null = null;

  // Critical threshold: stock < 15% of capacity OR days remaining < 1.5 days
  if (fillPercentage <= 15 || (daysRemaining < 1.5 && avgConsumption > 0)) {
    status = 'CRITICAL';
    alertMessage = `CRITICAL: ${tank.tankName} has only ${current.toLocaleString()} L (${fillPercentage}% capacity). ${daysRemaining} days of stock remaining! Immediate replenishment required.`;
  } 
  // Reorder Soon: current stock <= reorderLevel OR days remaining < 3 days
  else if (current <= reorder || daysRemaining <= 3.0) {
    status = 'REORDER_SOON';
    alertMessage = `REORDER WARNING: ${tank.tankName} stock (${current.toLocaleString()} L) is below reorder threshold (${reorder.toLocaleString()} L). ~${daysRemaining} days remaining.`;
  } 
  // Low: stock < 30% of capacity
  else if (fillPercentage <= 30) {
    status = 'LOW';
    alertMessage = `NOTICE: ${tank.tankName} fill level is low (${fillPercentage}%). Monitor usage closely.`;
  }

  return {
    id: tank.id,
    tankName: tank.tankName,
    fuelType: tank.fuelType,
    capacityLitres: capacity,
    currentStock: current,
    fillPercentage,
    avgDailyConsumption: avgConsumption,
    daysRemaining,
    reorderLevel: reorder,
    status,
    alertMessage,
  };
}
