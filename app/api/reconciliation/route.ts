// ==================================================
// FINANCIAL RECONCILIATION ENGINE API
// GET /api/reconciliation?stationId=...
// POST /api/reconciliation
// ==================================================

import { NextRequest } from 'next/server';
import { apiSuccess, apiError, SaveReconciliationSchema } from '@/lib/apiHelper';
import { getReconciliationRecords, saveReconciliation, DEFAULT_STATION_ID } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const stationId = searchParams.get('stationId') || DEFAULT_STATION_ID;

    const records = await getReconciliationRecords(stationId);
    return apiSuccess(records);
  } catch (err: any) {
    return apiError('RECONCILIATION_FETCH_ERROR', err.message, 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = SaveReconciliationSchema.parse(body);

    const record = await saveReconciliation({
      station_id: parsed.station_id || DEFAULT_STATION_ID,
      date: parsed.date,
      expected_amount: parsed.expected_amount,
      cash_amount: parsed.cash_amount,
      upi_amount: parsed.upi_amount,
      card_amount: parsed.card_amount,
      credit_amount: parsed.credit_amount,
      actual_amount: 0,
      variance: 0,
      variance_percentage: 0,
      status: 'MATCHED',
      notes: parsed.notes,
    });

    return apiSuccess(record, 201);
  } catch (err: any) {
    return apiError('RECONCILIATION_SAVE_ERROR', err.message || 'Could not save reconciliation', 400);
  }
}
