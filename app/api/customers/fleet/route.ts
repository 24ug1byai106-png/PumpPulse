// ==================================================
// FLEET ACCOUNTS API
// GET /api/customers/fleet?stationId=...
// ==================================================

import { NextRequest } from 'next/server';
import { apiSuccess, apiError } from '@/lib/apiHelper';
import { getCustomers, DEFAULT_STATION_ID } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const stationId = searchParams.get('stationId') || DEFAULT_STATION_ID;

    const customers = await getCustomers(stationId);
    const fleetCustomers = customers.filter((c) => c.customer_type === 'FLEET' || c.customer_type === 'CREDIT');

    return apiSuccess(fleetCustomers);
  } catch (err: any) {
    return apiError('FLEET_FETCH_ERROR', err.message, 500);
  }
}
