// ==================================================
// SALES TRENDS TIME-SERIES API
// GET /api/sales/trends?stationId=...&period=7d|30d|90d
// ==================================================

import { NextRequest } from 'next/server';
import { apiSuccess, apiError } from '@/lib/apiHelper';
import { getDailySales, DEFAULT_STATION_ID } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const stationId = searchParams.get('stationId') || DEFAULT_STATION_ID;
    const period = searchParams.get('period') || '30d';

    const sales = await getDailySales(stationId);

    let daysToInclude = 30;
    if (period === '7d') daysToInclude = 7;
    if (period === '90d') daysToInclude = 90;

    const slice = sales.slice(-daysToInclude);

    const trends = slice.map((s) => ({
      date: s.date,
      petrol_litres: s.petrol_litres,
      diesel_litres: s.diesel_litres,
      total_volume: s.petrol_litres + s.diesel_litres,
      petrol_revenue: s.petrol_revenue,
      diesel_revenue: s.diesel_revenue,
      total_revenue: s.total_revenue,
      total_margin: s.total_margin,
    }));

    return apiSuccess({
      period,
      count: trends.length,
      trends,
    });
  } catch (err: any) {
    return apiError('SALES_TRENDS_ERROR', err.message, 500);
  }
}
