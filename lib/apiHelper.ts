// ==================================================
// PUMP PULSE STANDARDIZED API HELPER
// Standard JSON envelope responses and Zod validation helpers
// ==================================================

import { NextResponse } from 'next/server';
import { z } from 'zod';

export interface ApiResponse<T = any> {
  success: boolean;
  data: T | null;
  error: {
    code: string;
    message: string;
    details?: any;
  } | null;
}

export function apiSuccess<T>(data: T, status: number = 200) {
  return NextResponse.json<ApiResponse<T>>(
    {
      success: true,
      data,
      error: null,
    },
    { status }
  );
}

export function apiError(code: string, message: string, status: number = 400, details?: any) {
  return NextResponse.json<ApiResponse<null>>(
    {
      success: false,
      data: null,
      error: {
        code,
        message,
        details,
      },
    },
    { status }
  );
}

// ZOD SCHEMAS FOR API BODY VALIDATION

export const FuelPricesUpdateSchema = z.object({
  station_id: z.string().optional(),
  petrol_selling_price: z.number().min(0, 'Petrol price must be non-negative'),
  petrol_purchase_price: z.number().min(0, 'Petrol purchase price must be non-negative'),
  diesel_selling_price: z.number().min(0, 'Diesel price must be non-negative'),
  diesel_purchase_price: z.number().min(0, 'Diesel purchase price must be non-negative'),
});

export const FuelDeliverySchema = z.object({
  station_id: z.string().optional(),
  fuel_type: z.enum(['PETROL', 'DIESEL']),
  supplier: z.string().min(1, 'Supplier is required'),
  quantity_litres: z.number().positive('Quantity must be greater than zero'),
  purchase_price: z.number().min(0, 'Purchase price must be non-negative'),
  invoice_number: z.string().min(1, 'Invoice number is required'),
  delivery_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD format'),
});

export const StartShiftSchema = z.object({
  station_id: z.string().optional(),
  shift_name: z.string().min(1, 'Shift name is required'),
  operator_id: z.string().min(1, 'Operator is required'),
  petrol_meter_start: z.number().min(0),
  diesel_meter_start: z.number().min(0),
});

export const CloseShiftSchema = z.object({
  shift_id: z.string().min(1, 'Shift ID is required'),
  petrol_meter_end: z.number().min(0),
  diesel_meter_end: z.number().min(0),
  actual_amount_collected: z.number().min(0),
});

export const RecordTransactionSchema = z.object({
  station_id: z.string().optional(),
  fuel_type: z.enum(['PETROL', 'DIESEL']),
  litres: z.number().positive('Litres must be greater than zero'),
  amount: z.number().min(0),
  payment_method: z.enum(['CASH', 'UPI', 'CARD', 'CREDIT']),
  customer_type: z.enum(['RETAIL', 'FLEET', 'COMMERCIAL', 'CREDIT']),
  shift_id: z.string().optional(),
});

export const SaveReconciliationSchema = z.object({
  station_id: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  expected_amount: z.number().min(0),
  cash_amount: z.number().min(0),
  upi_amount: z.number().min(0),
  card_amount: z.number().min(0),
  credit_amount: z.number().min(0),
  notes: z.string().optional(),
});

export const AIChatSchema = z.object({
  question: z.string().min(1, 'Question cannot be empty'),
  station_id: z.string().optional(),
});
