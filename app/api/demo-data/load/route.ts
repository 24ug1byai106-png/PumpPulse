import { NextRequest } from 'next/server';
import { apiSuccess, apiError } from '@/lib/apiHelper';
import { generate30DayDemoData } from '@/lib/demoDataGenerator';
import { DEFAULT_STATION_ID } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const stationId = body.stationId || DEFAULT_STATION_ID;

    const result = generate30DayDemoData(stationId);
    return apiSuccess({
      message: '30-Day realistic demo data loaded successfully.',
      result,
    });
  } catch (err: any) {
    return apiError('LOAD_DEMO_DATA_ERROR', err.message, 500);
  }
}
