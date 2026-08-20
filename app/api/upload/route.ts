// ==================================================
// DATA UPLOAD & DOCUMENT PROCESSING API
// POST /api/upload
// ==================================================

import { NextRequest } from 'next/server';
import { apiSuccess, apiError } from '@/lib/apiHelper';
import { extractDocumentData } from '@/lib/uploadParser';
import { store, DEFAULT_STATION_ID } from '@/lib/db';
import { calculateFuelRevenue, calculateGrossMargin } from '@/lib/calculations';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const action = formData.get('action') as string; // 'parse' | 'confirm'

    if (action === 'confirm') {
      const confirmedJson = formData.get('confirmedData') as string;
      if (!confirmedJson) throw new Error('Confirmed data payload missing.');

      const rows = JSON.parse(confirmedJson);
      const stationId = (formData.get('stationId') as string) || DEFAULT_STATION_ID;

      // Insert confirmed rows into daily sales database
      rows.forEach((r: any) => {
        const { petrolRevenue, dieselRevenue, totalRevenue } = calculateFuelRevenue(
          r.petrol_litres || 0,
          104.5,
          r.diesel_litres || 0,
          92.8
        );
        const { totalMargin } = calculateGrossMargin(r.petrol_litres || 0, 104.5, 94.2, r.diesel_litres || 0, 92.8, 83.5);

        const existing = store.dailySales.find((s) => s.station_id === stationId && s.date === r.date);
        if (existing) {
          existing.petrol_litres = r.petrol_litres;
          existing.diesel_litres = r.diesel_litres;
          existing.petrol_revenue = petrolRevenue;
          existing.diesel_revenue = dieselRevenue;
          existing.total_revenue = totalRevenue;
          existing.total_margin = totalMargin;
        } else {
          store.dailySales.push({
            id: `ds-up-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            station_id: stationId,
            date: r.date,
            petrol_litres: r.petrol_litres,
            diesel_litres: r.diesel_litres,
            petrol_revenue: petrolRevenue,
            diesel_revenue: dieselRevenue,
            petrol_price: 104.5,
            diesel_price: 92.8,
            petrol_purchase_price: 94.2,
            diesel_purchase_price: 83.5,
            total_revenue: totalRevenue,
            total_margin: totalMargin,
            created_at: new Date().toISOString(),
          });
        }
      });

      return apiSuccess({ message: `Successfully inserted ${rows.length} confirmed record(s) into database.` });
    }

    // Default 'parse' preview action
    const file = formData.get('file') as File;
    if (!file) throw new Error('No file uploaded.');

    const filename = file.name;
    const fileType = file.type || 'text/csv';
    const textContent = await file.text();

    const result = extractDocumentData(filename, fileType, textContent);

    // Save record to uploaded_files table
    store.uploadedFiles.unshift({
      id: `file-${Date.now()}`,
      station_id: DEFAULT_STATION_ID,
      filename,
      file_type: fileType,
      status: result.status,
      extracted_data: result.extracted_data,
      created_at: new Date().toISOString(),
    });

    return apiSuccess(result);
  } catch (err: any) {
    return apiError('UPLOAD_ERROR', err.message || 'File upload failed', 400);
  }
}
