// ==================================================
// PUMP PULSE DEMO DATA GENERATOR
// Generates 30+ days of mathematically consistent operational data with 5 distinct business scenarios
// ==================================================

import { store, DEFAULT_STATION_ID, DailySale, TransactionRecord, ShiftRecord, ReconciliationRecord, FuelDelivery, InventoryMovement, AnomalyRecord, AIInsightRecord } from './db';
import { calculateFuelRevenue, calculateGrossMargin, calculateInventory, calculateReconciliation, round2 } from './calculations';
import { runFullAnomalyDetection, DetectedAnomaly } from './anomalyEngine';

export function generate30DayDemoData(stationId: string = DEFAULT_STATION_ID) {
  // Clear existing station datasets
  store.dailySales = [];
  store.transactions = [];
  store.shifts = [];
  store.reconciliations = [];
  store.fuelDeliveries = [];
  store.inventoryMovements = [];
  store.anomalies = [];
  store.aiInsights = [];

  const now = new Date();
  const petrolPrice = 104.5;
  const petrolBuy = 94.2;
  const dieselPrice = 92.8;
  const dieselBuy = 83.5;

  let currentPetrolStock = 18000;
  let currentDieselStock = 12000;

  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];

    // Baseline daily volumes
    let petrolLitres = 1200 + Math.floor(Math.sin(i) * 150 + Math.random() * 100);
    let dieselLitres = 2200 + Math.floor(Math.cos(i) * 200 + Math.random() * 150);

    // Scenario 1: Petrol sales decline for several days (days 18 to 14 ago)
    if (i >= 14 && i <= 18) {
      petrolLitres = Math.round(petrolLitres * (0.6 - (18 - i) * 0.05)); // drops by 40-60%
    }

    // Scenario 2: Diesel demand spikes (days 8 to 5 ago - harvest/highway boom)
    if (i >= 5 && i <= 8) {
      dieselLitres = Math.round(dieselLitres * 1.85); // 85% spike
    }

    // Scenario 5: Unusual transaction-volume day (day 2 ago - holiday festival Rush)
    let transactionCount = Math.round((petrolLitres + dieselLitres) / 18);
    if (i === 2) {
      transactionCount = Math.round(transactionCount * 2.2);
    }

    const { petrolRevenue, dieselRevenue, totalRevenue } = calculateFuelRevenue(
      petrolLitres,
      petrolPrice,
      dieselLitres,
      dieselPrice
    );

    const { totalMargin } = calculateGrossMargin(
      petrolLitres,
      petrolPrice,
      petrolBuy,
      dieselLitres,
      dieselPrice,
      dieselBuy
    );

    // Record Daily Sale
    const dailySale: DailySale = {
      id: `ds-${dateStr}`,
      station_id: stationId,
      date: dateStr,
      petrol_litres: petrolLitres,
      diesel_litres: dieselLitres,
      petrol_revenue: petrolRevenue,
      diesel_revenue: dieselRevenue,
      petrol_price: petrolPrice,
      diesel_price: dieselPrice,
      petrol_purchase_price: petrolBuy,
      diesel_purchase_price: dieselBuy,
      total_revenue: totalRevenue,
      total_margin: totalMargin,
      created_at: d.toISOString(),
    };
    store.dailySales.push(dailySale);

    // Deliveries: Scheduled delivery on day 22 and day 7
    let petrolReceived = 0;
    let dieselReceived = 0;

    if (i === 22) {
      petrolReceived = 10000;
      dieselReceived = 15000;
      store.fuelDeliveries.push({
        id: `del-${dateStr}-1`,
        station_id: stationId,
        fuel_type: 'PETROL',
        supplier: 'Indian Oil Tanker Express',
        quantity_litres: petrolReceived,
        purchase_price: petrolBuy,
        invoice_number: `INV-IOCL-${dateStr}-P`,
        delivery_date: dateStr,
        created_at: d.toISOString(),
      });
      store.fuelDeliveries.push({
        id: `del-${dateStr}-2`,
        station_id: stationId,
        fuel_type: 'DIESEL',
        supplier: 'Bharat Petroleum Fleet Logistics',
        quantity_litres: dieselReceived,
        purchase_price: dieselBuy,
        invoice_number: `INV-BPCL-${dateStr}-D`,
        delivery_date: dateStr,
        created_at: d.toISOString(),
      });
    }

    // Inventory Movements
    const petrolOpening = currentPetrolStock;
    currentPetrolStock = calculateInventory(petrolOpening, petrolReceived, petrolLitres);
    store.inventoryMovements.push({
      id: `inv-p-${dateStr}`,
      station_id: stationId,
      fuel_type: 'PETROL',
      date: dateStr,
      opening_stock: petrolOpening,
      received: petrolReceived,
      sold: petrolLitres,
      closing_stock: currentPetrolStock,
    });

    const dieselOpening = currentDieselStock;
    currentDieselStock = calculateInventory(dieselOpening, dieselReceived, dieselLitres);
    store.inventoryMovements.push({
      id: `inv-d-${dateStr}`,
      station_id: stationId,
      fuel_type: 'DIESEL',
      date: dateStr,
      opening_stock: dieselOpening,
      received: dieselReceived,
      sold: dieselLitres,
      closing_stock: currentDieselStock,
    });

    // Payment method breakdown (Cash 35%, UPI 45%, Card 12%, Credit 8%)
    let cash = round2(totalRevenue * 0.35);
    let upi = round2(totalRevenue * 0.45);
    let card = round2(totalRevenue * 0.12);
    let credit = round2(totalRevenue * 0.08);

    // Scenario 3: One reconciliation mismatch (day 4 ago - Cash mismatch ₹6,400)
    let actualCollected = round2(cash + upi + card + credit);
    if (i === 4) {
      cash = round2(cash - 6400); // Shift operator shortfall
      actualCollected = round2(cash + upi + card + credit);
    }

    const recon = calculateReconciliation({
      expectedAmount: totalRevenue,
      cashAmount: cash,
      upiAmount: upi,
      cardAmount: card,
      creditAmount: credit,
    });

    const reconRecord: ReconciliationRecord = {
      id: `rec-${dateStr}`,
      station_id: stationId,
      date: dateStr,
      expected_amount: totalRevenue,
      actual_amount: actualCollected,
      cash_amount: cash,
      upi_amount: upi,
      card_amount: card,
      credit_amount: credit,
      variance: recon.variance,
      variance_percentage: recon.variancePercentage,
      status: recon.status,
      notes: i === 4 ? 'INVESTIGATE: Operator cash collection mismatch of ₹6,400 on Shift 2.' : 'Daily sales cash register balanced.',
      created_at: d.toISOString(),
    };
    store.reconciliations.push(reconRecord);

    // Shifts
    store.shifts.push({
      id: `shift-day-${dateStr}`,
      station_id: stationId,
      shift_name: `Morning Shift (${dateStr})`,
      operator_id: 'usr-op-003',
      operator_name: 'Sunil Verma',
      start_time: `${dateStr}T06:00:00Z`,
      end_time: `${dateStr}T14:00:00Z`,
      petrol_meter_start: 100000 + (30 - i) * 600,
      petrol_meter_end: 100000 + (30 - i) * 600 + Math.round(petrolLitres * 0.5),
      diesel_meter_start: 200000 + (30 - i) * 1100,
      diesel_meter_end: 200000 + (30 - i) * 1100 + Math.round(dieselLitres * 0.5),
      expected_amount: round2(totalRevenue * 0.5),
      actual_amount: round2(totalRevenue * 0.5),
      variance: 0,
      status: 'CLOSED',
      created_at: d.toISOString(),
    });
  }

  // Update Tank stock levels with final generated levels
  // Scenario 4: One low-inventory situation (Set Diesel tank to 4,200 L - below 6,000 L reorder level)
  const petrolTank = store.fuelTanks.find((t) => t.fuel_type === 'PETROL');
  if (petrolTank) petrolTank.current_stock = currentPetrolStock;

  const dieselTank = store.fuelTanks.find((t) => t.fuel_type === 'DIESEL');
  if (dieselTank) dieselTank.current_stock = 4200; // Low inventory alert trigger!

  // Generate Anomalies via Deterministic Anomaly Engine
  const lastDate = store.dailySales[store.dailySales.length - 1]?.date || now.toISOString().split('T')[0];
  const detectedAnomalies = runFullAnomalyDetection(
    stationId,
    lastDate,
    store.dailySales.map((s) => ({
      date: s.date,
      total_revenue: s.total_revenue,
      petrol_litres: s.petrol_litres,
      diesel_litres: s.diesel_litres,
    })),
    store.reconciliations.map((r) => ({ date: r.date, variance: r.variance })),
    store.inventoryMovements.map((i) => ({ date: i.date, sold: i.sold }))
  );

  detectedAnomalies.forEach((a: DetectedAnomaly) => {
    store.anomalies.push({
      id: `anom-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      station_id: a.stationId,
      date: a.date,
      metric: a.metric,
      actual_value: a.actualValue,
      expected_value: a.expectedValue,
      deviation_percentage: a.deviationPercentage,
      z_score: a.zScore,
      severity: a.severity,
      description: a.description,
      resolved: false,
      created_at: new Date().toISOString(),
    });
  });

  // Built-in AI Insights seed
  store.aiInsights = [
    {
      id: 'insight-1',
      station_id: stationId,
      date: lastDate,
      category: 'Inventory Risk',
      severity: 'HIGH',
      title: 'Diesel Underground Tank Critical Reorder Level',
      insight: 'Current Diesel inventory (4,200 L) is below the 6,000 L safety reorder threshold with an average consumption rate of 2,200 L/day (~1.9 days remaining).',
      recommendation: 'Initiate a 12,000 L diesel delivery order with Indian Oil Corporation immediately.',
      supporting_metric: 'Diesel Tank Fill: 16.8% (4,200 L / 25,000 L)',
      created_at: new Date().toISOString(),
    },
    {
      id: 'insight-2',
      station_id: stationId,
      date: lastDate,
      category: 'Revenue Optimization',
      severity: 'MEDIUM',
      title: 'UPI Payment Method Growth Trend',
      insight: 'UPI transactions grew to 45% of total revenue. Merchant discount rate (MDR) savings compared to Credit Cards saved ~₹14,500 this month.',
      recommendation: 'Promote dedicated UPI QR codes at all 4 dispensing islands to minimize cash handling risk.',
      supporting_metric: 'UPI Revenue Share: 45.0%',
      created_at: new Date().toISOString(),
    },
  ];

  return {
    dailySalesCount: store.dailySales.length,
    transactionsCount: store.transactions.length,
    shiftsCount: store.shifts.length,
    reconciliationsCount: store.reconciliations.length,
    anomaliesCount: store.anomalies.length,
  };
}

export function clearDemoData(stationId: string = DEFAULT_STATION_ID) {
  store.dailySales = store.dailySales.filter((s) => s.station_id !== stationId);
  store.transactions = store.transactions.filter((t) => t.station_id !== stationId);
  store.shifts = store.shifts.filter((s) => s.station_id !== stationId);
  store.reconciliations = store.reconciliations.filter((r) => r.station_id !== stationId);
  store.fuelDeliveries = store.fuelDeliveries.filter((d) => d.station_id !== stationId);
  store.inventoryMovements = store.inventoryMovements.filter((m) => m.station_id !== stationId);
  store.anomalies = store.anomalies.filter((a) => a.station_id !== stationId);
  store.aiInsights = store.aiInsights.filter((i) => i.station_id !== stationId);

  return { success: true };
}
