// ==================================================
// PUMP PULSE UNIFIED DATABASE ACCESS LAYER
// Interacts with Supabase PostgreSQL or fallback mock storage
// ==================================================

import { isSupabaseConfigured, supabaseAdmin } from './supabase';
import {
  calculateFuelRevenue,
  calculateGrossMargin,
  calculateInventory,
  calculateReconciliation,
  round2,
} from './calculations';
import { runFullAnomalyDetection, DetectedAnomaly } from './anomalyEngine';

export interface Station {
  id: string;
  name: string;
  location: string;
  station_code: string;
  owner_id: string;
  created_at: string;
}

export interface Profile {
  id: string;
  station_id: string;
  name: string;
  email: string;
  role: 'OWNER' | 'MANAGER' | 'SUPERVISOR' | 'OPERATOR';
  created_at: string;
}

export interface FuelPrice {
  id: string;
  station_id: string;
  fuel_type: 'PETROL' | 'DIESEL';
  selling_price: number;
  purchase_price: number;
  effective_date: string;
  created_at: string;
}

export interface FuelTank {
  id: string;
  station_id: string;
  fuel_type: 'PETROL' | 'DIESEL';
  tank_name: string;
  capacity_litres: number;
  current_stock: number;
  reorder_level: number;
  created_at: string;
  updated_at: string;
}

export interface DailySale {
  id: string;
  station_id: string;
  date: string; // YYYY-MM-DD
  petrol_litres: number;
  diesel_litres: number;
  petrol_revenue: number;
  diesel_revenue: number;
  petrol_price: number;
  diesel_price: number;
  petrol_purchase_price: number;
  diesel_purchase_price: number;
  total_revenue: number;
  total_margin: number;
  created_at?: string;
}

export interface TransactionRecord {
  id: string;
  station_id: string;
  date: string; // ISO String
  fuel_type: 'PETROL' | 'DIESEL';
  litres: number;
  amount: number;
  payment_method: 'CASH' | 'UPI' | 'CARD' | 'CREDIT';
  customer_type: 'RETAIL' | 'FLEET' | 'COMMERCIAL' | 'CREDIT';
  shift_id?: string;
  created_at?: string;
}

export interface ShiftRecord {
  id: string;
  station_id: string;
  shift_name: string;
  operator_id?: string;
  operator_name?: string;
  start_time: string;
  end_time?: string;
  petrol_meter_start: number;
  petrol_meter_end?: number;
  diesel_meter_start: number;
  diesel_meter_end?: number;
  expected_amount: number;
  actual_amount: number;
  variance: number;
  status: 'ACTIVE' | 'CLOSED';
  created_at?: string;
}

export interface FuelDelivery {
  id: string;
  station_id: string;
  fuel_type: 'PETROL' | 'DIESEL';
  supplier: string;
  quantity_litres: number;
  purchase_price: number;
  invoice_number: string;
  delivery_date: string;
  created_at?: string;
}

export interface InventoryMovement {
  id: string;
  station_id: string;
  fuel_type: 'PETROL' | 'DIESEL';
  date: string;
  opening_stock: number;
  received: number;
  sold: number;
  closing_stock: number;
  created_at?: string;
}

export interface ReconciliationRecord {
  id: string;
  station_id: string;
  date: string;
  expected_amount: number;
  actual_amount: number;
  cash_amount: number;
  upi_amount: number;
  card_amount: number;
  credit_amount: number;
  variance: number;
  variance_percentage: number;
  status: 'MATCHED' | 'MINOR_VARIANCE' | 'INVESTIGATE';
  notes?: string;
  created_at?: string;
}

export interface Customer {
  id: string;
  station_id: string;
  name: string;
  customer_type: 'RETAIL' | 'FLEET' | 'COMMERCIAL' | 'CREDIT';
  phone?: string;
  vehicle_number?: string;
  credit_limit: number;
  credit_balance: number;
  created_at?: string;
}

export interface Product {
  id: string;
  station_id: string;
  name: string;
  category: string;
  selling_price: number;
  purchase_price: number;
  stock_quantity: number;
  reorder_level: number;
  created_at?: string;
}

export interface ProductSale {
  id: string;
  station_id: string;
  product_id: string;
  product_name?: string;
  date: string;
  quantity: number;
  revenue: number;
  created_at?: string;
}

export interface AnomalyRecord {
  id: string;
  station_id: string;
  date: string;
  metric: string;
  actual_value: number;
  expected_value: number;
  deviation_percentage: number;
  z_score: number;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  resolved: boolean;
  created_at?: string;
}

export interface AIInsightRecord {
  id: string;
  station_id: string;
  date: string;
  category: string;
  severity: string;
  title: string;
  insight: string;
  recommendation: string;
  supporting_metric?: string;
  created_at?: string;
}

export interface UploadedFileRecord {
  id: string;
  station_id: string;
  filename: string;
  file_type: string;
  status: 'UPLOADED' | 'EXTRACTED' | 'CONFIRMED' | 'FAILED';
  extracted_data: any;
  created_at?: string;
}

// Default Station Constants
export const DEFAULT_STATION_ID = 'stn-001-main';

// In-Memory Data Storage (Fallback when live DB credentials are not present)
class InMemoryStore {
  stations: Station[] = [
    {
      id: DEFAULT_STATION_ID,
      name: 'PumpPulse Hub #1 - Metro Central',
      location: 'MG Road Sector 4, Metro Region',
      station_code: 'PP-IND-001',
      owner_id: 'usr-owner-001',
      created_at: new Date().toISOString(),
    },
  ];

  profiles: Profile[] = [
    {
      id: 'usr-owner-001',
      station_id: DEFAULT_STATION_ID,
      name: 'Vikram Sharma',
      email: 'owner@pumppulse.com',
      role: 'OWNER',
      created_at: new Date().toISOString(),
    },
    {
      id: 'usr-mgr-002',
      station_id: DEFAULT_STATION_ID,
      name: 'Rajesh Kumar',
      email: 'manager@pumppulse.com',
      role: 'MANAGER',
      created_at: new Date().toISOString(),
    },
    {
      id: 'usr-op-003',
      station_id: DEFAULT_STATION_ID,
      name: 'Sunil Verma',
      email: 'operator@pumppulse.com',
      role: 'OPERATOR',
      created_at: new Date().toISOString(),
    },
  ];

  fuelPrices: FuelPrice[] = [
    {
      id: 'fp-petrol-1',
      station_id: DEFAULT_STATION_ID,
      fuel_type: 'PETROL',
      selling_price: 104.5,
      purchase_price: 94.2,
      effective_date: new Date().toISOString(),
      created_at: new Date().toISOString(),
    },
    {
      id: 'fp-diesel-1',
      station_id: DEFAULT_STATION_ID,
      fuel_type: 'DIESEL',
      selling_price: 92.8,
      purchase_price: 83.5,
      effective_date: new Date().toISOString(),
      created_at: new Date().toISOString(),
    },
  ];

  fuelTanks: FuelTank[] = [
    {
      id: 'tank-p1',
      station_id: DEFAULT_STATION_ID,
      fuel_type: 'PETROL',
      tank_name: 'Underground Tank A (Petrol)',
      capacity_litres: 20000,
      current_stock: 14250,
      reorder_level: 5000,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'tank-d1',
      station_id: DEFAULT_STATION_ID,
      fuel_type: 'DIESEL',
      tank_name: 'Underground Tank B (Diesel)',
      capacity_litres: 25000,
      current_stock: 4200,
      reorder_level: 6000,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ];

  dailySales: DailySale[] = [];
  transactions: TransactionRecord[] = [];
  shifts: ShiftRecord[] = [];
  fuelDeliveries: FuelDelivery[] = [];
  inventoryMovements: InventoryMovement[] = [];
  reconciliations: ReconciliationRecord[] = [];
  customers: Customer[] = [
    {
      id: 'cust-1',
      station_id: DEFAULT_STATION_ID,
      name: 'VRL Logistics Fleet',
      customer_type: 'FLEET',
      phone: '+91 98765 43210',
      vehicle_number: 'KA-01-EQ-9988',
      credit_limit: 500000,
      credit_balance: 142000,
      created_at: new Date().toISOString(),
    },
    {
      id: 'cust-2',
      station_id: DEFAULT_STATION_ID,
      name: 'City Bus Transport Corp',
      customer_type: 'COMMERCIAL',
      phone: '+91 98111 22334',
      vehicle_number: 'KA-04-F-1234',
      credit_limit: 1000000,
      credit_balance: 385000,
      created_at: new Date().toISOString(),
    },
  ];
  products: Product[] = [
    {
      id: 'prod-1',
      station_id: DEFAULT_STATION_ID,
      name: 'Engine Oil 4T 20W-40 (1L)',
      category: 'Lubricants',
      selling_price: 380,
      purchase_price: 290,
      stock_quantity: 45,
      reorder_level: 10,
      created_at: new Date().toISOString(),
    },
    {
      id: 'prod-2',
      station_id: DEFAULT_STATION_ID,
      name: 'Coolant Green Concentrate (1L)',
      category: 'Fluids',
      selling_price: 250,
      purchase_price: 180,
      stock_quantity: 28,
      reorder_level: 8,
      created_at: new Date().toISOString(),
    },
  ];
  productSales: ProductSale[] = [];
  anomalies: AnomalyRecord[] = [];
  aiInsights: AIInsightRecord[] = [];
  uploadedFiles: UploadedFileRecord[] = [];
}

export const store = new InMemoryStore();

// ==================================================
// UNIFIED SERVICE WRAPPERS
// ==================================================

export async function getStation(stationId: string = DEFAULT_STATION_ID): Promise<Station> {
  if (isSupabaseConfigured()) {
    const { data } = await supabaseAdmin.from('stations').select('*').eq('id', stationId).single();
    if (data) return data;
  }
  return store.stations.find((s) => s.id === stationId) || store.stations[0];
}

export async function getFuelPrices(stationId: string = DEFAULT_STATION_ID): Promise<FuelPrice[]> {
  if (isSupabaseConfigured()) {
    const { data } = await supabaseAdmin.from('fuel_prices').select('*').eq('station_id', stationId);
    if (data && data.length > 0) return data;
  }
  return store.fuelPrices.filter((f) => f.station_id === stationId);
}

export async function updateFuelPrices(
  stationId: string,
  petrolSell: number,
  petrolBuy: number,
  dieselSell: number,
  dieselBuy: number
): Promise<FuelPrice[]> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    await supabaseAdmin.from('fuel_prices').upsert([
      { station_id: stationId, fuel_type: 'PETROL', selling_price: petrolSell, purchase_price: petrolBuy, effective_date: now },
      { station_id: stationId, fuel_type: 'DIESEL', selling_price: dieselSell, purchase_price: dieselBuy, effective_date: now },
    ]);
  }

  // Update in-memory
  store.fuelPrices = store.fuelPrices.map((fp) => {
    if (fp.station_id === stationId && fp.fuel_type === 'PETROL') {
      return { ...fp, selling_price: petrolSell, purchase_price: petrolBuy, effective_date: now };
    }
    if (fp.station_id === stationId && fp.fuel_type === 'DIESEL') {
      return { ...fp, selling_price: dieselSell, purchase_price: dieselBuy, effective_date: now };
    }
    return fp;
  });

  return store.fuelPrices;
}

export async function getFuelTanks(stationId: string = DEFAULT_STATION_ID): Promise<FuelTank[]> {
  if (isSupabaseConfigured()) {
    const { data } = await supabaseAdmin.from('fuel_tanks').select('*').eq('station_id', stationId);
    if (data && data.length > 0) return data;
  }
  return store.fuelTanks.filter((t) => t.station_id === stationId);
}

export async function getDailySales(
  stationId: string = DEFAULT_STATION_ID,
  startDate?: string,
  endDate?: string
): Promise<DailySale[]> {
  let sales: DailySale[] = [];
  if (isSupabaseConfigured()) {
    let query = supabaseAdmin.from('daily_sales').select('*').eq('station_id', stationId).order('date', { ascending: true });
    if (startDate) query = query.gte('date', startDate);
    if (endDate) query = query.lte('date', endDate);
    const { data } = await query;
    if (data) sales = data;
  }

  if (sales.length === 0) {
    sales = store.dailySales.filter((s) => s.station_id === stationId);
    if (startDate) sales = sales.filter((s) => s.date >= startDate);
    if (endDate) sales = sales.filter((s) => s.date <= endDate);
  }

  return sales.sort((a, b) => a.date.localeCompare(b.date));
}

export async function getTransactions(
  stationId: string = DEFAULT_STATION_ID,
  limit: number = 100
): Promise<TransactionRecord[]> {
  if (isSupabaseConfigured()) {
    const { data } = await supabaseAdmin
      .from('transactions')
      .select('*')
      .eq('station_id', stationId)
      .order('date', { ascending: false })
      .limit(limit);
    if (data && data.length > 0) return data;
  }
  return store.transactions
    .filter((t) => t.station_id === stationId)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, limit);
}

export async function recordTransaction(tx: Omit<TransactionRecord, 'id' | 'created_at'>): Promise<TransactionRecord> {
  const newTx: TransactionRecord = {
    ...tx,
    id: `tx-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured()) {
    await supabaseAdmin.from('transactions').insert([newTx]);
  }

  store.transactions.unshift(newTx);

  // Update tank inventory atomically
  const tank = store.fuelTanks.find((t) => t.station_id === tx.station_id && t.fuel_type === tx.fuel_type);
  if (tank) {
    tank.current_stock = Math.max(0, round2(tank.current_stock - tx.litres));
    tank.updated_at = new Date().toISOString();
  }

  return newTx;
}

export async function getShifts(stationId: string = DEFAULT_STATION_ID): Promise<ShiftRecord[]> {
  if (isSupabaseConfigured()) {
    const { data } = await supabaseAdmin.from('shifts').select('*').eq('station_id', stationId).order('start_time', { ascending: false });
    if (data && data.length > 0) return data;
  }
  return store.shifts.filter((s) => s.station_id === stationId).sort((a, b) => b.start_time.localeCompare(a.start_time));
}

export async function startShift(
  stationId: string,
  shiftName: string,
  operatorId: string,
  petrolMeterStart: number,
  dieselMeterStart: number
): Promise<ShiftRecord> {
  // Prevent duplicate active shift for same operator
  const existingActive = store.shifts.find((s) => s.station_id === stationId && s.status === 'ACTIVE' && s.operator_id === operatorId);
  if (existingActive) {
    throw new Error(`Operator already has an active shift (${existingActive.shift_name}). Close it before starting a new shift.`);
  }

  const profile = store.profiles.find((p) => p.id === operatorId);

  const newShift: ShiftRecord = {
    id: `shift-${Date.now()}`,
    station_id: stationId,
    shift_name: shiftName,
    operator_id: operatorId,
    operator_name: profile?.name || 'Operator',
    start_time: new Date().toISOString(),
    petrol_meter_start: round2(petrolMeterStart),
    diesel_meter_start: round2(dieselMeterStart),
    expected_amount: 0,
    actual_amount: 0,
    variance: 0,
    status: 'ACTIVE',
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured()) {
    await supabaseAdmin.from('shifts').insert([newShift]);
  }

  store.shifts.unshift(newShift);
  return newShift;
}

export async function closeShift(
  shiftId: string,
  petrolMeterEnd: number,
  dieselMeterEnd: number,
  actualAmountCollected: number
): Promise<ShiftRecord> {
  const shift = store.shifts.find((s) => s.id === shiftId);
  if (!shift) throw new Error('Shift not found.');
  if (shift.status === 'CLOSED') throw new Error('Shift is already closed.');

  const prices = await getFuelPrices(shift.station_id);
  const petrolPrice = prices.find((p) => p.fuel_type === 'PETROL')?.selling_price || 104.5;
  const dieselPrice = prices.find((p) => p.fuel_type === 'DIESEL')?.selling_price || 92.8;

  const petrolLitres = Math.max(0, round2(petrolMeterEnd - shift.petrol_meter_start));
  const dieselLitres = Math.max(0, round2(dieselMeterEnd - shift.diesel_meter_start));

  const expectedAmount = round2(petrolLitres * petrolPrice + dieselLitres * dieselPrice);
  const variance = round2(actualAmountCollected - expectedAmount);

  shift.petrol_meter_end = petrolMeterEnd;
  shift.diesel_meter_end = dieselMeterEnd;
  shift.end_time = new Date().toISOString();
  shift.expected_amount = expectedAmount;
  shift.actual_amount = round2(actualAmountCollected);
  shift.variance = variance;
  shift.status = 'CLOSED';

  if (isSupabaseConfigured()) {
    await supabaseAdmin.from('shifts').update(shift).eq('id', shiftId);
  }

  return shift;
}

export async function recordFuelDelivery(delivery: Omit<FuelDelivery, 'id' | 'created_at'>): Promise<FuelDelivery> {
  if (delivery.quantity_litres <= 0) throw new Error('Quantity must be greater than zero.');

  const newDelivery: FuelDelivery = {
    ...delivery,
    id: `del-${Date.now()}`,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured()) {
    await supabaseAdmin.from('fuel_deliveries').insert([newDelivery]);
  }

  store.fuelDeliveries.unshift(newDelivery);

  // Increase Tank Stock
  const tank = store.fuelTanks.find((t) => t.station_id === delivery.station_id && t.fuel_type === delivery.fuel_type);
  if (tank) {
    tank.current_stock = round2(tank.current_stock + delivery.quantity_litres);
    tank.updated_at = new Date().toISOString();
  }

  // Update Inventory Movement record for date
  let mov = store.inventoryMovements.find(
    (m) => m.station_id === delivery.station_id && m.fuel_type === delivery.fuel_type && m.date === delivery.delivery_date
  );

  if (!mov) {
    const opening = tank ? Math.max(0, tank.current_stock - delivery.quantity_litres) : 10000;
    mov = {
      id: `inv-${Date.now()}`,
      station_id: delivery.station_id,
      fuel_type: delivery.fuel_type,
      date: delivery.delivery_date,
      opening_stock: opening,
      received: delivery.quantity_litres,
      sold: 0,
      closing_stock: round2(opening + delivery.quantity_litres),
    };
    store.inventoryMovements.push(mov);
  } else {
    mov.received = round2(mov.received + delivery.quantity_litres);
    mov.closing_stock = calculateInventory(mov.opening_stock, mov.received, mov.sold);
  }

  return newDelivery;
}

export async function getReconciliationRecords(stationId: string = DEFAULT_STATION_ID): Promise<ReconciliationRecord[]> {
  if (isSupabaseConfigured()) {
    const { data } = await supabaseAdmin.from('reconciliation').select('*').eq('station_id', stationId).order('date', { ascending: false });
    if (data && data.length > 0) return data;
  }
  return store.reconciliations.filter((r) => r.station_id === stationId).sort((a, b) => b.date.localeCompare(a.date));
}

export async function saveReconciliation(record: Omit<ReconciliationRecord, 'id' | 'created_at'>): Promise<ReconciliationRecord> {
  const result = calculateReconciliation({
    expectedAmount: record.expected_amount,
    cashAmount: record.cash_amount,
    upiAmount: record.upi_amount,
    cardAmount: record.card_amount,
    creditAmount: record.credit_amount,
  });

  const fullRecord: ReconciliationRecord = {
    ...record,
    id: `rec-${Date.now()}`,
    expected_amount: result.expectedAmount,
    actual_amount: result.actualAmount,
    variance: result.variance,
    variance_percentage: result.variancePercentage,
    status: result.status,
    created_at: new Date().toISOString(),
  };

  const existingIndex = store.reconciliations.findIndex((r) => r.station_id === record.station_id && r.date === record.date);
  if (existingIndex >= 0) {
    store.reconciliations[existingIndex] = fullRecord;
  } else {
    store.reconciliations.unshift(fullRecord);
  }

  if (isSupabaseConfigured()) {
    await supabaseAdmin.from('reconciliation').upsert([fullRecord]);
  }

  return fullRecord;
}

export async function getAnomalies(stationId: string = DEFAULT_STATION_ID): Promise<AnomalyRecord[]> {
  if (isSupabaseConfigured()) {
    const { data } = await supabaseAdmin.from('anomalies').select('*').eq('station_id', stationId).order('date', { ascending: false });
    if (data && data.length > 0) return data;
  }
  return store.anomalies.filter((a) => a.station_id === stationId).sort((a, b) => b.date.localeCompare(a.date));
}

export async function resolveAnomaly(anomalyId: string): Promise<boolean> {
  const anomaly = store.anomalies.find((a) => a.id === anomalyId);
  if (anomaly) {
    anomaly.resolved = true;
  }
  if (isSupabaseConfigured()) {
    await supabaseAdmin.from('anomalies').update({ resolved: true }).eq('id', anomalyId);
  }
  return true;
}

export async function getCustomers(stationId: string = DEFAULT_STATION_ID): Promise<Customer[]> {
  if (isSupabaseConfigured()) {
    const { data } = await supabaseAdmin.from('customers').select('*').eq('station_id', stationId);
    if (data && data.length > 0) return data;
  }
  return store.customers.filter((c) => c.station_id === stationId);
}

export async function getProducts(stationId: string = DEFAULT_STATION_ID): Promise<Product[]> {
  if (isSupabaseConfigured()) {
    const { data } = await supabaseAdmin.from('products').select('*').eq('station_id', stationId);
    if (data && data.length > 0) return data;
  }
  return store.products.filter((p) => p.station_id === stationId);
}
