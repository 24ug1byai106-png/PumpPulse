// ==================================================
// FUEL PRICES API
// GET /api/fuel/prices
// PUT /api/fuel/prices
// ==================================================

import { NextRequest } from 'next/server';
import { apiSuccess, apiError, FuelPricesUpdateSchema } from '@/lib/apiHelper';
import { getFuelPrices, updateFuelPrices, DEFAULT_STATION_ID } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const stationId = searchParams.get('stationId') || DEFAULT_STATION_ID;

    const prices = await getFuelPrices(stationId);
    return apiSuccess(prices);
  } catch (err: any) {
    return apiError('FUEL_PRICES_FETCH_ERROR', err.message, 500);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = FuelPricesUpdateSchema.parse(body);
    const stationId = parsed.station_id || DEFAULT_STATION_ID;

    const updated = await updateFuelPrices(
      stationId,
      parsed.petrol_selling_price,
      parsed.petrol_purchase_price,
      parsed.diesel_selling_price,
      parsed.diesel_purchase_price
    );

    return apiSuccess(updated);
  } catch (err: any) {
    return apiError('UPDATE_FUEL_PRICES_ERROR', err.message || 'Invalid fuel price data', 400);
  }
}
