// ==================================================
// CLOSE SHIFT API
// POST /api/shifts/close
// ==================================================

import { NextRequest } from 'next/server';
import { apiSuccess, apiError, CloseShiftSchema } from '@/lib/apiHelper';
import { closeShift } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = CloseShiftSchema.parse(body);

    const shift = await closeShift(
      parsed.shift_id,
      parsed.petrol_meter_end,
      parsed.diesel_meter_end,
      parsed.actual_amount_collected
    );

    return apiSuccess(shift);
  } catch (err: any) {
    return apiError('CLOSE_SHIFT_ERROR', err.message || 'Could not close shift', 400);
  }
}
