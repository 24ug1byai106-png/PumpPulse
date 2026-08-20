// ==================================================
// PRODUCTS & LUBRICANTS INVENTORY API
// GET /api/products?stationId=...
// POST /api/products
// ==================================================

import { NextRequest } from 'next/server';
import { apiSuccess, apiError } from '@/lib/apiHelper';
import { getProducts, store, DEFAULT_STATION_ID } from '@/lib/db';
import { z } from 'zod';

const ProductSchema = z.object({
  station_id: z.string().optional(),
  name: z.string().min(1, 'Name is required'),
  category: z.string().min(1, 'Category is required'),
  selling_price: z.number().min(0),
  purchase_price: z.number().min(0),
  stock_quantity: z.number().int().min(0),
  reorder_level: z.number().int().min(0).default(5),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const stationId = searchParams.get('stationId') || DEFAULT_STATION_ID;

    const products = await getProducts(stationId);
    return apiSuccess(products);
  } catch (err: any) {
    return apiError('PRODUCTS_FETCH_ERROR', err.message, 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = ProductSchema.parse(body);

    const newProd = {
      id: `prod-${Date.now()}`,
      station_id: parsed.station_id || DEFAULT_STATION_ID,
      name: parsed.name,
      category: parsed.category,
      selling_price: parsed.selling_price,
      purchase_price: parsed.purchase_price,
      stock_quantity: parsed.stock_quantity,
      reorder_level: parsed.reorder_level,
      created_at: new Date().toISOString(),
    };

    store.products.push(newProd);
    return apiSuccess(newProd, 201);
  } catch (err: any) {
    return apiError('CREATE_PRODUCT_ERROR', err.message, 400);
  }
}
