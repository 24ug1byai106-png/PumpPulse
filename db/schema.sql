-- ==================================================
-- PUMP PULSE SUPABASE DATABASE SCHEMA
-- Petrol Pump Business Intelligence & Operations Platform
-- ==================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. STATIONS TABLE
CREATE TABLE IF NOT EXISTS stations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    station_code VARCHAR(50) UNIQUE NOT NULL,
    owner_id UUID,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. PROFILES / USERS TABLE
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    station_id UUID REFERENCES stations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('OWNER', 'MANAGER', 'SUPERVISOR', 'OPERATOR')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. FUEL PRICES TABLE
CREATE TABLE IF NOT EXISTS fuel_prices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    station_id UUID NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
    fuel_type VARCHAR(20) NOT NULL CHECK (fuel_type IN ('PETROL', 'DIESEL')),
    selling_price NUMERIC(12, 2) NOT NULL CHECK (selling_price >= 0),
    purchase_price NUMERIC(12, 2) NOT NULL CHECK (purchase_price >= 0),
    effective_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. FUEL TANKS TABLE
CREATE TABLE IF NOT EXISTS fuel_tanks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    station_id UUID NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
    fuel_type VARCHAR(20) NOT NULL CHECK (fuel_type IN ('PETROL', 'DIESEL')),
    tank_name VARCHAR(100) NOT NULL,
    capacity_litres NUMERIC(12, 2) NOT NULL CHECK (capacity_litres > 0),
    current_stock NUMERIC(12, 2) NOT NULL CHECK (current_stock >= 0),
    reorder_level NUMERIC(12, 2) NOT NULL CHECK (reorder_level >= 0),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. DAILY SALES TABLE
CREATE TABLE IF NOT EXISTS daily_sales (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    station_id UUID NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    petrol_litres NUMERIC(12, 2) DEFAULT 0 CHECK (petrol_litres >= 0),
    diesel_litres NUMERIC(12, 2) DEFAULT 0 CHECK (diesel_litres >= 0),
    petrol_revenue NUMERIC(14, 2) DEFAULT 0 CHECK (petrol_revenue >= 0),
    diesel_revenue NUMERIC(14, 2) DEFAULT 0 CHECK (diesel_revenue >= 0),
    petrol_price NUMERIC(12, 2) DEFAULT 0,
    diesel_price NUMERIC(12, 2) DEFAULT 0,
    petrol_purchase_price NUMERIC(12, 2) DEFAULT 0,
    diesel_purchase_price NUMERIC(12, 2) DEFAULT 0,
    total_revenue NUMERIC(14, 2) DEFAULT 0 CHECK (total_revenue >= 0),
    total_margin NUMERIC(14, 2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(station_id, date)
);

-- 6. SHIFTS TABLE
CREATE TABLE IF NOT EXISTS shifts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    station_id UUID NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
    shift_name VARCHAR(100) NOT NULL,
    operator_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ,
    petrol_meter_start NUMERIC(12, 2) NOT NULL DEFAULT 0,
    petrol_meter_end NUMERIC(12, 2) DEFAULT 0,
    diesel_meter_start NUMERIC(12, 2) NOT NULL DEFAULT 0,
    diesel_meter_end NUMERIC(12, 2) DEFAULT 0,
    expected_amount NUMERIC(14, 2) DEFAULT 0,
    actual_amount NUMERIC(14, 2) DEFAULT 0,
    variance NUMERIC(14, 2) DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'CLOSED')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. TRANSACTIONS TABLE
CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    station_id UUID NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
    date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    fuel_type VARCHAR(20) NOT NULL CHECK (fuel_type IN ('PETROL', 'DIESEL')),
    litres NUMERIC(12, 2) NOT NULL CHECK (litres > 0),
    amount NUMERIC(14, 2) NOT NULL CHECK (amount >= 0),
    payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('CASH', 'UPI', 'CARD', 'CREDIT')),
    customer_type VARCHAR(20) NOT NULL CHECK (customer_type IN ('RETAIL', 'FLEET', 'COMMERCIAL', 'CREDIT')),
    shift_id UUID REFERENCES shifts(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. FUEL DELIVERIES TABLE
CREATE TABLE IF NOT EXISTS fuel_deliveries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    station_id UUID NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
    fuel_type VARCHAR(20) NOT NULL CHECK (fuel_type IN ('PETROL', 'DIESEL')),
    supplier VARCHAR(255) NOT NULL,
    quantity_litres NUMERIC(12, 2) NOT NULL CHECK (quantity_litres > 0),
    purchase_price NUMERIC(12, 2) NOT NULL CHECK (purchase_price >= 0),
    invoice_number VARCHAR(100) NOT NULL,
    delivery_date DATE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. INVENTORY MOVEMENTS TABLE
CREATE TABLE IF NOT EXISTS inventory_movements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    station_id UUID NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
    fuel_type VARCHAR(20) NOT NULL CHECK (fuel_type IN ('PETROL', 'DIESEL')),
    date DATE NOT NULL,
    opening_stock NUMERIC(12, 2) NOT NULL DEFAULT 0,
    received NUMERIC(12, 2) NOT NULL DEFAULT 0,
    sold NUMERIC(12, 2) NOT NULL DEFAULT 0,
    closing_stock NUMERIC(12, 2) NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(station_id, fuel_type, date)
);

-- 10. RECONCILIATION TABLE
CREATE TABLE IF NOT EXISTS reconciliation (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    station_id UUID NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    expected_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
    actual_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
    cash_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
    upi_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
    card_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
    credit_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
    variance NUMERIC(14, 2) NOT NULL DEFAULT 0,
    variance_percentage NUMERIC(8, 4) NOT NULL DEFAULT 0,
    status VARCHAR(30) NOT NULL CHECK (status IN ('MATCHED', 'MINOR_VARIANCE', 'INVESTIGATE')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(station_id, date)
);

-- 11. CUSTOMERS TABLE
CREATE TABLE IF NOT EXISTS customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    station_id UUID NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    customer_type VARCHAR(50) NOT NULL CHECK (customer_type IN ('RETAIL', 'FLEET', 'COMMERCIAL', 'CREDIT')),
    phone VARCHAR(50),
    vehicle_number VARCHAR(50),
    credit_limit NUMERIC(14, 2) DEFAULT 0,
    credit_balance NUMERIC(14, 2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. PRODUCTS TABLE (Store / Lubes)
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    station_id UUID NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    selling_price NUMERIC(12, 2) NOT NULL CHECK (selling_price >= 0),
    purchase_price NUMERIC(12, 2) NOT NULL CHECK (purchase_price >= 0),
    stock_quantity INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    reorder_level INT NOT NULL DEFAULT 5 CHECK (reorder_level >= 0),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. PRODUCT SALES TABLE
CREATE TABLE IF NOT EXISTS product_sales (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    station_id UUID NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    revenue NUMERIC(14, 2) NOT NULL CHECK (revenue >= 0),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. ANOMALIES TABLE
CREATE TABLE IF NOT EXISTS anomalies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    station_id UUID NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    metric VARCHAR(100) NOT NULL,
    actual_value NUMERIC(14, 2) NOT NULL,
    expected_value NUMERIC(14, 2) NOT NULL,
    deviation_percentage NUMERIC(8, 2) NOT NULL,
    z_score NUMERIC(8, 2) NOT NULL,
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    description TEXT NOT NULL,
    resolved BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. AI INSIGHTS TABLE
CREATE TABLE IF NOT EXISTS ai_insights (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    station_id UUID NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    category VARCHAR(100) NOT NULL,
    severity VARCHAR(20) NOT NULL,
    title VARCHAR(255) NOT NULL,
    insight TEXT NOT NULL,
    recommendation TEXT NOT NULL,
    supporting_metric VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 16. UPLOADED FILES TABLE
CREATE TABLE IF NOT EXISTS uploaded_files (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    station_id UUID NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
    filename VARCHAR(255) NOT NULL,
    file_type VARCHAR(50) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'UPLOADED' CHECK (status IN ('UPLOADED', 'EXTRACTED', 'CONFIRMED', 'FAILED')),
    extracted_data JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==================================================
-- INDEXES FOR PERFORMANCE
-- ==================================================
CREATE INDEX IF NOT EXISTS idx_daily_sales_station_date ON daily_sales(station_id, date);
CREATE INDEX IF NOT EXISTS idx_transactions_station_date ON transactions(station_id, date);
CREATE INDEX IF NOT EXISTS idx_reconciliation_station_date ON reconciliation(station_id, date);
CREATE INDEX IF NOT EXISTS idx_shifts_station_status ON shifts(station_id, status);
CREATE INDEX IF NOT EXISTS idx_inventory_movements_station_date ON inventory_movements(station_id, date);
CREATE INDEX IF NOT EXISTS idx_anomalies_station_date ON anomalies(station_id, date);

-- ==================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==================================================

ALTER TABLE stations ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE fuel_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE fuel_tanks ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE fuel_deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE reconciliation ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE anomalies ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE uploaded_files ENABLE ROW LEVEL SECURITY;

-- Helper policy: Users only access rows where station_id matches their user profile's station_id
CREATE POLICY "Station Isolation Policy - Daily Sales" ON daily_sales
    FOR ALL USING (station_id IN (SELECT station_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Station Isolation Policy - Transactions" ON transactions
    FOR ALL USING (station_id IN (SELECT station_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Station Isolation Policy - Shifts" ON shifts
    FOR ALL USING (station_id IN (SELECT station_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Station Isolation Policy - Tanks" ON fuel_tanks
    FOR ALL USING (station_id IN (SELECT station_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Station Isolation Policy - Reconciliation" ON reconciliation
    FOR ALL USING (station_id IN (SELECT station_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Station Isolation Policy - Anomalies" ON anomalies
    FOR ALL USING (station_id IN (SELECT station_id FROM profiles WHERE id = auth.uid()));

-- ==================================================
-- SERVER-SIDE CALCULATION STORED PROCEDURES / FUNCTIONS
-- ==================================================

-- 1. calculateFuelRevenue(petrol_litres, petrol_price, diesel_litres, diesel_price)
CREATE OR REPLACE FUNCTION calculate_fuel_revenue(
    p_petrol_litres NUMERIC,
    p_petrol_price NUMERIC,
    p_diesel_litres NUMERIC,
    p_diesel_price NUMERIC
) RETURNS TABLE (
    petrol_revenue NUMERIC,
    diesel_revenue NUMERIC,
    total_revenue NUMERIC
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ROUND((COALESCE(p_petrol_litres, 0) * COALESCE(p_petrol_price, 0))::numeric, 2) AS petrol_revenue,
        ROUND((COALESCE(p_diesel_litres, 0) * COALESCE(p_diesel_price, 0))::numeric, 2) AS diesel_revenue,
        ROUND((COALESCE(p_petrol_litres, 0) * COALESCE(p_petrol_price, 0) + COALESCE(p_diesel_litres, 0) * COALESCE(p_diesel_price, 0))::numeric, 2) AS total_revenue;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- 2. calculateGrossMargin
CREATE OR REPLACE FUNCTION calculate_gross_margin(
    p_petrol_litres NUMERIC,
    p_petrol_sell NUMERIC,
    p_petrol_buy NUMERIC,
    p_diesel_litres NUMERIC,
    p_diesel_sell NUMERIC,
    p_diesel_buy NUMERIC
) RETURNS NUMERIC AS $$
DECLARE
    v_petrol_margin NUMERIC;
    v_diesel_margin NUMERIC;
BEGIN
    v_petrol_margin := COALESCE(p_petrol_litres, 0) * (COALESCE(p_petrol_sell, 0) - COALESCE(p_petrol_buy, 0));
    v_diesel_margin := COALESCE(p_diesel_litres, 0) * (COALESCE(p_diesel_sell, 0) - COALESCE(p_diesel_buy, 0));
    RETURN ROUND((v_petrol_margin + v_diesel_margin)::numeric, 2);
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- 3. calculateInventory
CREATE OR REPLACE FUNCTION calculate_inventory(
    p_opening NUMERIC,
    p_received NUMERIC,
    p_sold NUMERIC
) RETURNS NUMERIC AS $$
BEGIN
    RETURN ROUND((COALESCE(p_opening, 0) + COALESCE(p_received, 0) - COALESCE(p_sold, 0))::numeric, 2);
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- 4. calculateDaysRemaining
CREATE OR REPLACE FUNCTION calculate_days_remaining(
    p_current_stock NUMERIC,
    p_avg_daily_consumption NUMERIC
) RETURNS NUMERIC AS $$
BEGIN
    IF COALESCE(p_avg_daily_consumption, 0) <= 0 THEN
        RETURN 999.0;
    END IF;
    RETURN ROUND((p_current_stock / p_avg_daily_consumption)::numeric, 2);
END;
$$ LANGUAGE plpgsql IMMUTABLE;
