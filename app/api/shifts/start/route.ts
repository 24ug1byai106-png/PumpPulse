// ==================================================
// START SHIFT API
// POST /api/shifts/start
// ==================================================

import { NextRequest } from 'next/server';
import { apiSuccess, apiError, StartShiftSchema } from '@/lib/apiHelper';
import { startShift, DEFAULT_STATION_ID } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = StartShiftSchema.parse(body);

    const shift = await startShift(
      parsed.station_id || DEFAULT_STATION_ID,
      parsed.shift_name,
      parsed.operator_id,
      parsed.petrol_meter_start,
      parsed.diesel_meter_start
    );

    return apiSuccess(shift, 201);
  } catch (err: any) {
    return apiError('START_SHIFT_ERROR', err.message || 'Could not start shift', 400);
  }
}
