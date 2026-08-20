import { NextRequest } from 'next/server';
import { apiSuccess, apiError } from '@/lib/apiHelper';
import { clearDemoData } from '@/lib/demoDataGenerator';
import { DEFAULT_STATION_ID } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const stationId = body.stationId || DEFAULT_STATION_ID;

    clearDemoData(stationId);
    return apiSuccess({ message: 'Demo data cleared.' });
  } catch (err: any) {
    return apiError('CLEAR_DEMO_DATA_ERROR', err.message, 500);
  }
}
