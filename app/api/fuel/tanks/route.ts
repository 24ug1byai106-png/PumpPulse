// ==================================================
// FUEL TANKS API
// GET /api/fuel/tanks?stationId=...
// ==================================================

import { NextRequest } from 'next/server';
import { apiSuccess, apiError } from '@/lib/apiHelper';
import { getFuelTanks, DEFAULT_STATION_ID } from '@/lib/db';
import { analyzeTankIntelligence } from '@/lib/inventoryEngine';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const stationId = searchParams.get('stationId') || DEFAULT_STATION_ID;

    const tanks = await getFuelTanks(stationId);
    const intelligence = tanks.map((t) =>
      analyzeTankIntelligence({
        id: t.id,
        tankName: t.tank_name,
        fuelType: t.fuel_type,
        capacityLitres: t.capacity_litres,
        currentStock: t.current_stock,
        reorderLevel: t.reorder_level,
        avgDailyConsumption: t.fuel_type === 'PETROL' ? 1200 : 2200,
      })
    );

    return apiSuccess(intelligence);
  } catch (err: any) {
    return apiError('FUEL_TANKS_ERROR', err.message, 500);
  }
}
