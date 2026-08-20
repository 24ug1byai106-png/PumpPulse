// ==================================================
// REPORTING AGGREGATION API
// GET /api/reports?type=daily|shift|fuel|inventory|reconciliation|ai&startDate=...&endDate=...
// ==================================================

import { NextRequest } from 'next/server';
import { apiSuccess, apiError } from '@/lib/apiHelper';
import { getDailySales, getFuelTanks, getShifts, getReconciliationRecords, store, DEFAULT_STATION_ID } from '@/lib/db';
import { round2 } from '@/lib/calculations';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'daily';
    const stationId = searchParams.get('stationId') || DEFAULT_STATION_ID;
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const sales = await getDailySales(stationId, startDate || undefined, endDate || undefined);
    const tanks = await getFuelTanks(stationId);
    const shifts = await getShifts(stationId);
    const reconciliations = await getReconciliationRecords(stationId);

    let reportTitle = 'Daily Station Report';
    let summary: any = {};
    let rows: any[] = [];

    if (type === 'fuel') {
      reportTitle = 'Fuel Sales & Margin Report';
      const petrolTotal = round2(sales.reduce((acc, s) => acc + s.petrol_litres, 0));
      const dieselTotal = round2(sales.reduce((acc, s) => acc + s.diesel_litres, 0));
      const revTotal = round2(sales.reduce((acc, s) => acc + s.total_revenue, 0));
      const marginTotal = round2(sales.reduce((acc, s) => acc + s.total_margin, 0));

      summary = { petrolLitres: petrolTotal, dieselLitres: dieselTotal, totalRevenue: revTotal, totalMargin: marginTotal };
      rows = sales.map((s) => ({
        date: s.date,
        petrol_litres: s.petrol_litres,
        diesel_litres: s.diesel_litres,
        total_litres: s.petrol_litres + s.diesel_litres,
        total_revenue: s.total_revenue,
        total_margin: s.total_margin,
      }));
    } else if (type === 'shift') {
      reportTitle = 'Shift Operations & Operator Log Report';
      summary = { totalShifts: shifts.length, closedShifts: shifts.filter((s) => s.status === 'CLOSED').length };
      rows = shifts.map((s) => ({
        id: s.id,
        shift_name: s.shift_name,
        operator: s.operator_name,
        start_time: s.start_time,
        end_time: s.end_time || 'ACTIVE',
        expected_amount: s.expected_amount,
        actual_amount: s.actual_amount,
        variance: s.variance,
        status: s.status,
      }));
    } else if (type === 'inventory') {
      reportTitle = 'Fuel Inventory & Tank Stock Report';
      summary = { totalTanks: tanks.length };
      rows = tanks.map((t) => ({
        tank_name: t.tank_name,
        fuel_type: t.fuel_type,
        capacity: t.capacity_litres,
        current_stock: t.current_stock,
        fill_percentage: round2((t.current_stock / t.capacity_litres) * 100),
        reorder_level: t.reorder_level,
      }));
    } else if (type === 'reconciliation') {
      reportTitle = 'Daily Financial Reconciliation Audit Report';
      summary = {
        matchedDays: reconciliations.filter((r) => r.status === 'MATCHED').length,
        investigateDays: reconciliations.filter((r) => r.status === 'INVESTIGATE').length,
      };
      rows = reconciliations.map((r) => ({
        date: r.date,
        expected: r.expected_amount,
        actual: r.actual_amount,
        variance: r.variance,
        variance_percentage: r.variance_percentage,
        status: r.status,
        notes: r.notes || '',
      }));
    } else if (type === 'ai') {
      reportTitle = 'AI Strategic Business Intelligence Report';
      summary = { insightsGenerated: store.aiInsights.length };
      rows = store.aiInsights.map((i) => ({
        date: i.date,
        category: i.category,
        title: i.title,
        insight: i.insight,
        recommendation: i.recommendation,
      }));
    } else {
      // Default daily
      summary = {
        totalDays: sales.length,
        totalRevenue: round2(sales.reduce((acc, s) => acc + s.total_revenue, 0)),
        totalVolume: round2(sales.reduce((acc, s) => acc + s.petrol_litres + s.diesel_litres, 0)),
      };
      rows = sales;
    }

    return apiSuccess({
      reportType: type,
      title: reportTitle,
      generatedAt: new Date().toISOString(),
      summary,
      rows,
    });
  } catch (err: any) {
    return apiError('REPORTS_ERROR', err.message, 500);
  }
}
