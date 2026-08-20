// ==================================================
// GEMINI AI "ASK YOUR BUSINESS DATA" CHAT API
// POST /api/ai/chat
// ==================================================

import { NextRequest } from 'next/server';
import { apiSuccess, apiError, AIChatSchema } from '@/lib/apiHelper';
import { getDailySales, getFuelTanks, getAnomalies, getReconciliationRecords, DEFAULT_STATION_ID } from '@/lib/db';
import { chatWithBusinessData } from '@/lib/gemini';
import { round2 } from '@/lib/calculations';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = AIChatSchema.parse(body);
    const stationId = parsed.station_id || DEFAULT_STATION_ID;

    // 1. Gather verified database context
    const sales = await getDailySales(stationId);
    const tanks = await getFuelTanks(stationId);
    const reconciliations = await getReconciliationRecords(stationId);
    const anomalies = await getAnomalies(stationId);

    const totalRevenue = round2(sales.reduce((acc, s) => acc + s.total_revenue, 0));
    const petrolLitres = round2(sales.reduce((acc, s) => acc + s.petrol_litres, 0));
    const dieselLitres = round2(sales.reduce((acc, s) => acc + s.diesel_litres, 0));
    const grossMargin = round2(sales.reduce((acc, s) => acc + s.total_margin, 0));

    const petrolRevenue = round2(sales.reduce((acc, s) => acc + s.petrol_revenue, 0));
    const dieselRevenue = round2(sales.reduce((acc, s) => acc + s.diesel_revenue, 0));

    const topFuel = petrolRevenue > dieselRevenue ? 'PETROL' : 'DIESEL';

    const verifiedContext = {
      stationId,
      totalRevenue,
      totalVolume: petrolLitres + dieselLitres,
      petrolVolume: petrolLitres,
      dieselVolume: dieselLitres,
      petrolRevenue,
      dieselRevenue,
      highestRevenueFuel: topFuel,
      grossMargin,
      tanks: tanks.map((t) => ({
        name: t.tank_name,
        fuel: t.fuel_type,
        currentStock: t.current_stock,
        capacity: t.capacity_litres,
        daysRemaining: t.fuel_type === 'DIESEL' ? round2(t.current_stock / 2200) : round2(t.current_stock / 1200),
      })),
      recentReconciliationVariance: reconciliations[0]?.variance || 0,
      activeAnomaliesCount: anomalies.filter((a) => !a.resolved).length,
    };

    // 2. Query Gemini with user question and verified database metrics
    const result = await chatWithBusinessData(parsed.question, verifiedContext);

    return apiSuccess(result);
  } catch (err: any) {
    return apiError('AI_CHAT_ERROR', err.message || 'Failed to process AI query', 400);
  }
}
