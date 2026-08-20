// ==================================================
// CUSTOMERS & FLEET CREDIT API
// GET /api/customers?stationId=...
// POST /api/customers
// ==================================================

import { NextRequest } from 'next/server';
import { apiSuccess, apiError } from '@/lib/apiHelper';
import { getCustomers, store, DEFAULT_STATION_ID } from '@/lib/db';
import { z } from 'zod';

const CreateCustomerSchema = z.object({
  station_id: z.string().optional(),
  name: z.string().min(1, 'Name is required'),
  customer_type: z.enum(['RETAIL', 'FLEET', 'COMMERCIAL', 'CREDIT']),
  phone: z.string().optional(),
  vehicle_number: z.string().optional(),
  credit_limit: z.number().min(0).default(0),
  credit_balance: z.number().min(0).default(0),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const stationId = searchParams.get('stationId') || DEFAULT_STATION_ID;

    const customers = await getCustomers(stationId);
    return apiSuccess(customers);
  } catch (err: any) {
    return apiError('CUSTOMERS_FETCH_ERROR', err.message, 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = CreateCustomerSchema.parse(body);

    const newCust = {
      id: `cust-${Date.now()}`,
      station_id: parsed.station_id || DEFAULT_STATION_ID,
      name: parsed.name,
      customer_type: parsed.customer_type,
      phone: parsed.phone,
      vehicle_number: parsed.vehicle_number,
      credit_limit: parsed.credit_limit,
      credit_balance: parsed.credit_balance,
      created_at: new Date().toISOString(),
    };

    store.customers.push(newCust);
    return apiSuccess(newCust, 201);
  } catch (err: any) {
    return apiError('CREATE_CUSTOMER_ERROR', err.message, 400);
  }
}
