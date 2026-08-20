// ==================================================
// DEMO DATA MANAGEMENT API
// POST /api/demo-data (action: load | clear)
// POST /api/demo-data/load
// POST /api/demo-data/clear
// ==================================================

import { NextRequest } from 'next/server';
import { apiSuccess, apiError } from '@/lib/apiHelper';
import { generate30DayDemoData, clearDemoData } from '@/lib/demoDataGenerator';
import { DEFAULT_STATION_ID } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({ action: 'load' }));
    const stationId = body.stationId || DEFAULT_STATION_ID;

    if (body.action === 'clear') {
      clearDemoData(stationId);
      return apiSuccess({ message: 'Demo data cleared successfully.' });
    }

    const result = generate30DayDemoData(stationId);
    return apiSuccess({
      message: '30-Day realistic petrol pump demo dataset generated successfully.',
      details: result,
    });
  } catch (err: any) {
    return apiError('DEMO_DATA_ERROR', err.message, 500);
  }
}
