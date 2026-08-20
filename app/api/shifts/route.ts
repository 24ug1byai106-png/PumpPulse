// ==================================================
// SHIFTS API
// GET /api/shifts?stationId=...
// ==================================================

import { NextRequest } from 'next/server';
import { apiSuccess, apiError } from '@/lib/apiHelper';
import { getShifts, DEFAULT_STATION_ID } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const stationId = searchParams.get('stationId') || DEFAULT_STATION_ID;

    const shifts = await getShifts(stationId);
    return apiSuccess(shifts);
  } catch (err: any) {
    return apiError('SHIFTS_FETCH_ERROR', err.message, 500);
  }
}
