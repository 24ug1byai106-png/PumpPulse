// ==================================================
// SALES SUMMARY API
// GET /api/sales/summary?stationId=...
// ==================================================

import { NextRequest } from 'next/server';
import { apiSuccess, apiError } from '@/lib/apiHelper';
import { getDailySales, DEFAULT_STATION_ID } from '@/lib/db';
import { round2 } from '@/lib/calculations';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const stationId = searchParams.get('stationId') || DEFAULT_STATION_ID;

    const sales = await getDailySales(stationId);

    if (sales.length === 0) {
      return apiSuccess({
        petrol: { litres: 0, revenue: 0, margin: 0, avgDaily: 0, bestDay: null, weakestDay: null },
        diesel: { litres: 0, revenue: 0, margin: 0, avgDaily: 0, bestDay: null, weakestDay: null },
        comparison: { volumeRatio: '0:0', revenueRatio: '0:0', marginRatio: '0:0' },
      });
    }

    const daysCount = sales.length;

    // Petrol totals
    const petrolLitres = round2(sales.reduce((acc, s) => acc + s.petrol_litres, 0));
    const petrolRevenue = round2(sales.reduce((acc, s) => acc + s.petrol_revenue, 0));
    const petrolMargin = round2(sales.reduce((acc, s) => acc + s.petrol_litres * (s.petrol_price - s.petrol_purchase_price), 0));
    const petrolAvgDaily = round2(petrolLitres / daysCount);

    const bestPetrolDay = [...sales].sort((a, b) => b.petrol_litres - a.petrol_litres)[0];
    const weakestPetrolDay = [...sales].sort((a, b) => a.petrol_litres - b.petrol_litres)[0];

    // Diesel totals
    const dieselLitres = round2(sales.reduce((acc, s) => acc + s.diesel_litres, 0));
    const dieselRevenue = round2(sales.reduce((acc, s) => acc + s.diesel_revenue, 0));
    const dieselMargin = round2(sales.reduce((acc, s) => acc + s.diesel_litres * (s.diesel_price - s.diesel_purchase_price), 0));
    const dieselAvgDaily = round2(dieselLitres / daysCount);

    const bestDieselDay = [...sales].sort((a, b) => b.diesel_litres - a.diesel_litres)[0];
    const weakestDieselDay = [...sales].sort((a, b) => a.diesel_litres - b.diesel_litres)[0];

    return apiSuccess({
      petrol: {
        litresSold: petrolLitres,
        revenue: petrolRevenue,
        margin: petrolMargin,
        avgDailySales: petrolAvgDaily,
        bestDay: bestPetrolDay ? { date: bestPetrolDay.date, litres: bestPetrolDay.petrol_litres, revenue: bestPetrolDay.petrol_revenue } : null,
        weakestDay: weakestPetrolDay ? { date: weakestPetrolDay.date, litres: weakestPetrolDay.petrol_litres, revenue: weakestPetrolDay.petrol_revenue } : null,
      },
      diesel: {
        litresSold: dieselLitres,
        revenue: dieselRevenue,
        margin: dieselMargin,
        avgDailySales: dieselAvgDaily,
        bestDay: bestDieselDay ? { date: bestDieselDay.date, litres: bestDieselDay.diesel_litres, revenue: bestDieselDay.diesel_revenue } : null,
        weakestDay: weakestDieselDay ? { date: weakestDieselDay.date, litres: weakestDieselDay.diesel_litres, revenue: weakestDieselDay.diesel_revenue } : null,
      },
      comparison: {
        petrolVolumePercentage: round2((petrolLitres / (petrolLitres + dieselLitres || 1)) * 100),
        dieselVolumePercentage: round2((dieselLitres / (petrolLitres + dieselLitres || 1)) * 100),
        petrolRevenuePercentage: round2((petrolRevenue / (petrolRevenue + dieselRevenue || 1)) * 100),
        dieselRevenuePercentage: round2((dieselRevenue / (petrolRevenue + dieselRevenue || 1)) * 100),
        petrolMarginPercentage: round2((petrolMargin / (petrolMargin + dieselMargin || 1)) * 100),
        dieselMarginPercentage: round2((dieselMargin / (petrolMargin + dieselMargin || 1)) * 100),
      },
    });
  } catch (err: any) {
    return apiError('SALES_SUMMARY_ERROR', err.message, 500);
  }
}
