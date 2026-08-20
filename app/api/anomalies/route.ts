// ==================================================
// ANOMALIES ENGINE API
// GET /api/anomalies?stationId=...
// PATCH /api/anomalies
// ==================================================

import { NextRequest } from 'next/server';
import { apiSuccess, apiError } from '@/lib/apiHelper';
import { getAnomalies, resolveAnomaly, DEFAULT_STATION_ID } from '@/lib/db';
import { z } from 'zod';

const PatchAnomalySchema = z.object({
  anomalyId: z.string().min(1),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const stationId = searchParams.get('stationId') || DEFAULT_STATION_ID;

    const anomalies = await getAnomalies(stationId);
    return apiSuccess(anomalies);
  } catch (err: any) {
    return apiError('ANOMALIES_FETCH_ERROR', err.message, 500);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = PatchAnomalySchema.parse(body);

    await resolveAnomaly(parsed.anomalyId);
    return apiSuccess({ message: 'Anomaly marked as resolved.' });
  } catch (err: any) {
    return apiError('PATCH_ANOMALY_ERROR', err.message, 400);
  }
}
