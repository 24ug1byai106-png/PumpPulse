// ==================================================
// SALES API & TRANSACTION RECORDING
// GET /api/sales?stationId=...
// POST /api/sales
// ==================================================

import { NextRequest } from 'next/server';
import { apiSuccess, apiError, RecordTransactionSchema } from '@/lib/apiHelper';
import { getDailySales, getTransactions, recordTransaction, DEFAULT_STATION_ID } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const stationId = searchParams.get('stationId') || DEFAULT_STATION_ID;
    const limit = parseInt(searchParams.get('limit') || '100', 10);

    const sales = await getDailySales(stationId);
    const txs = await getTransactions(stationId, limit);

    return apiSuccess({
      dailySales: sales,
      recentTransactions: txs,
    });
  } catch (err: any) {
    return apiError('SALES_FETCH_ERROR', err.message, 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = RecordTransactionSchema.parse(body);

    const tx = await recordTransaction({
      station_id: parsed.station_id || DEFAULT_STATION_ID,
      fuel_type: parsed.fuel_type,
      litres: parsed.litres,
      amount: parsed.amount,
      payment_method: parsed.payment_method,
      customer_type: parsed.customer_type,
      shift_id: parsed.shift_id,
      date: new Date().toISOString(),
    });

    return apiSuccess(tx, 201);
  } catch (err: any) {
    return apiError('RECORD_TRANSACTION_ERROR', err.message || 'Invalid transaction payload', 400);
  }
}
