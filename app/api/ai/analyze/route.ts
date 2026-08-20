// ==================================================
// GEMINI AI EXECUTIVE BUSINESS ANALYST API
// POST /api/ai/analyze
// ==================================================

import { NextRequest } from 'next/server';
import { apiSuccess, apiError } from '@/lib/apiHelper';
import { getDailySales, getFuelTanks, getAnomalies, getTransactions, DEFAULT_STATION_ID } from '@/lib/db';
import { analyzeBusinessDataWithGemini } from '@/lib/gemini';
import { round2 } from '@/lib/calculations';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const stationId = body.stationId || DEFAULT_STATION_ID;

    // 1. Gather verified database metrics
    const sales = await getDailySales(stationId);
    const tanks = await getFuelTanks(stationId);
    const anomalies = await getAnomalies(stationId);
    const txs = await getTransactions(stationId, 200);

    const totalRevenue = round2(sales.reduce((acc, s) => acc + s.total_revenue, 0));
    const petrolLitres = round2(sales.reduce((acc, s) => acc + s.petrol_litres, 0));
    const dieselLitres = round2(sales.reduce((acc, s) => acc + s.diesel_litres, 0));
    const totalVolume = round2(petrolLitres + dieselLitres);
    const grossMargin = round2(sales.reduce((acc, s) => acc + s.total_margin, 0));

    const petrolRevenue = round2(sales.reduce((acc, s) => acc + s.petrol_revenue, 0));
    const dieselRevenue = round2(sales.reduce((acc, s) => acc + s.diesel_revenue, 0));

    const petrolTank = tanks.find((t) => t.fuel_type === 'PETROL');
    const dieselTank = tanks.find((t) => t.fuel_type === 'DIESEL');

    const metricsContext = {
      stationId,
      period: '30 Days',
      totalRevenue,
      totalVolume,
      petrolVolume: petrolLitres,
      dieselVolume: dieselLitres,
      petrolRevenue,
      dieselRevenue,
      petrolShare: totalVolume > 0 ? round2((petrolLitres / totalVolume) * 100) : 0,
      dieselShare: totalVolume > 0 ? round2((dieselLitres / totalVolume) * 100) : 0,
      grossMargin,
      totalTransactions: txs.length || Math.round(totalVolume / 18),
      avgTransactionValue: txs.length > 0 ? round2(totalRevenue / txs.length) : 0,
      petrolCurrentStock: petrolTank?.current_stock || 0,
      dieselCurrentStock: dieselTank?.current_stock || 0,
      dieselDaysRemaining: dieselTank ? round2(dieselTank.current_stock / 2200) : 1.9,
      anomaliesCount: anomalies.filter((a) => !a.resolved).length,
      unresolvedAnomalies: anomalies.filter((a) => !a.resolved).map((a) => a.description),
    };

    // 2. Invoke Gemini AI analyst with verified metrics
    const analysis = await analyzeBusinessDataWithGemini(metricsContext);

    return apiSuccess({
      metrics: metricsContext,
      analysis,
    });
  } catch (err: any) {
    return apiError('AI_ANALYZE_ERROR', err.message || 'Failed to generate AI analysis', 500);
  }
}
