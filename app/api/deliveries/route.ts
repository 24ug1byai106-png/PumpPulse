// ==================================================
// FUEL DELIVERIES API
// GET /api/deliveries?stationId=...
// POST /api/deliveries
// ==================================================

import { NextRequest } from 'next/server';
import { apiSuccess, apiError, FuelDeliverySchema } from '@/lib/apiHelper';
import { recordFuelDelivery, store, DEFAULT_STATION_ID } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const stationId = searchParams.get('stationId') || DEFAULT_STATION_ID;

    const deliveries = store.fuelDeliveries.filter((d) => d.station_id === stationId);
    return apiSuccess(deliveries);
  } catch (err: any) {
    return apiError('DELIVERIES_FETCH_ERROR', err.message, 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = FuelDeliverySchema.parse(body);

    const delivery = await recordFuelDelivery({
      station_id: parsed.station_id || DEFAULT_STATION_ID,
      fuel_type: parsed.fuel_type,
      supplier: parsed.supplier,
      quantity_litres: parsed.quantity_litres,
      purchase_price: parsed.purchase_price,
      invoice_number: parsed.invoice_number,
      delivery_date: parsed.delivery_date,
    });

    return apiSuccess(delivery, 201);
  } catch (err: any) {
    return apiError('RECORD_DELIVERY_ERROR', err.message || 'Invalid delivery payload', 400);
  }
}
