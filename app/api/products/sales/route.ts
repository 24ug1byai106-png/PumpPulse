// ==================================================
// PRODUCT SALES API
// GET /api/products/sales?stationId=...
// POST /api/products/sales
// ==================================================

import { NextRequest } from 'next/server';
import { apiSuccess, apiError } from '@/lib/apiHelper';
import { store, DEFAULT_STATION_ID } from '@/lib/db';
import { round2 } from '@/lib/calculations';
import { z } from 'zod';

const RecordProductSaleSchema = z.object({
  station_id: z.string().optional(),
  product_id: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  quantity: z.number().int().positive(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const stationId = searchParams.get('stationId') || DEFAULT_STATION_ID;

    const sales = store.productSales.filter((s) => s.station_id === stationId);
    return apiSuccess(sales);
  } catch (err: any) {
    return apiError('PRODUCT_SALES_FETCH_ERROR', err.message, 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = RecordProductSaleSchema.parse(body);

    const product = store.products.find((p) => p.id === parsed.product_id);
    if (!product) throw new Error('Product not found.');
    if (product.stock_quantity < parsed.quantity) {
      throw new Error(`Insufficient stock. Available: ${product.stock_quantity}`);
    }

    const revenue = round2(product.selling_price * parsed.quantity);
    product.stock_quantity -= parsed.quantity;

    const sale = {
      id: `psale-${Date.now()}`,
      station_id: parsed.station_id || DEFAULT_STATION_ID,
      product_id: parsed.product_id,
      product_name: product.name,
      date: parsed.date,
      quantity: parsed.quantity,
      revenue,
      created_at: new Date().toISOString(),
    };

    store.productSales.unshift(sale);
    return apiSuccess(sale, 201);
  } catch (err: any) {
    return apiError('PRODUCT_SALE_ERROR', err.message, 400);
  }
}
