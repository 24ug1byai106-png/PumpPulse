'use client';

import React, { useState, useEffect } from 'react';
import {
  Fuel,
  TrendingUp,
  BarChart3,
  AlertTriangle,
  Sparkles,
  Bot,
  UploadCloud,
  FileText,
  DollarSign,
  Users,
  ShieldCheck,
  RefreshCw,
  PlusCircle,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Database,
  Layers,
  Search,
  Send,
  Sliders,
  ChevronRight,
  Droplets,
  Activity,
  ArrowRight,
  Gauge,
  CheckCircle,
  Truck,
  Package,
  Receipt,
  Check,
  AlertCircle,
  Calendar,
  XCircle,
  Building2,
  Car,
  Download,
  FileSpreadsheet,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function DigitalPetrolBunkApp() {
  const [viewMode, setViewMode] = useState<'showcase' | 'workspace'>('showcase');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [loading, setLoading] = useState<boolean>(true);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [dateRange, setDateRange] = useState<string>('30d');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Operational State Forms
  const [newTx, setNewTx] = useState({ fuel_type: 'PETROL', litres: 20, amount: 2090, payment_method: 'UPI', customer_type: 'RETAIL' });
  const [newPrices, setNewPrices] = useState({ petrol_selling_price: 103.45, petrol_purchase_price: 94.2, diesel_selling_price: 90.1, diesel_purchase_price: 81.5 });
  const [newDelivery, setNewDelivery] = useState({ fuel_type: 'DIESEL', supplier: 'Indian Oil Corp', quantity_litres: 12000, purchase_price: 81.5, invoice_number: 'INV-IOCL-1092', delivery_date: new Date().toISOString().split('T')[0] });
  const [newShift, setNewShift] = useState({ shift_name: 'Afternoon Shift', operator_id: 'usr-op-003', petrol_meter_start: 127210, diesel_meter_start: 245100 });
  const [newCustomer, setNewCustomer] = useState({ name: 'ABC Logistics Pvt Ltd', credit_limit: 500000, vehicle_count: 12, contact_phone: '+91 98765 43210' });
  
  // AI & Upload State
  const [chatQuestion, setChatQuestion] = useState<string>('');
  const [chatHistory, setChatHistory] = useState<Array<{ q: string; a: any }>>([]);
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState<any>(null);
  const [anomaliesData, setAnomaliesData] = useState<any[]>([]);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/dashboard?range=${dateRange}`);
      const json = await res.json();
      if (json.success) {
        setDashboardData(json.data);
      }
    } catch (err) {
      console.error('Error fetching dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnomalies = async () => {
    try {
      const res = await fetch('/api/anomalies');
      const json = await res.json();
      if (json.success) {
        setAnomaliesData(json.data.anomalies || []);
      }
    } catch (err) {
      console.error('Error fetching anomalies:', err);
    }
  };

  useEffect(() => {
    fetchDashboard();
    fetchAnomalies();
  }, [dateRange]);

  const loadDemoData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/demo-data/load', { method: 'POST' });
      const json = await res.json();
      if (json.success) {
        setToastMessage('30-Day realistic petrol pump dataset populated!');
        setTimeout(() => setToastMessage(null), 4000);
        await fetchDashboard();
        await fetchAnomalies();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleNavClick = (sectionId: string) => {
    setViewMode('showcase');
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const handleRecordTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTx),
      });
      const json = await res.json();
      if (json.success) {
        setToastMessage(`Transaction recorded! Amount: ₹${newTx.amount}`);
        setTimeout(() => setToastMessage(null), 3000);
        fetchDashboard();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdatePrices = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/fuel/prices', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPrices),
      });
      const json = await res.json();
      if (json.success) {
        setToastMessage('Fuel selling & purchase prices updated!');
        setTimeout(() => setToastMessage(null), 3000);
        fetchDashboard();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRecordDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/deliveries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDelivery),
      });
      const json = await res.json();
      if (json.success) {
        setToastMessage(`Fuel delivery recorded! ${newDelivery.quantity_litres} L added to ${newDelivery.fuel_type} tank.`);
        setTimeout(() => setToastMessage(null), 4000);
        fetchDashboard();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleStartShift = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/shifts/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newShift),
      });
      const json = await res.json();
      if (json.success) {
        setToastMessage(`Shift "${newShift.shift_name}" started!`);
        setTimeout(() => setToastMessage(null), 3000);
        fetchDashboard();
      } else {
        alert(json.error?.message || 'Failed to start shift');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCustomer),
      });
      const json = await res.json();
      if (json.success) {
        setToastMessage(`Fleet Account "${newCustomer.name}" added!`);
        setTimeout(() => setToastMessage(null), 3000);
        fetchDashboard();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRunAiAnalysis = async () => {
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai/analyze', { method: 'POST' });
      const json = await res.json();
      if (json.success) {
        setAiAnalysis(json.data.analysis);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatQuestion.trim()) return;
    const q = chatQuestion;
    setChatQuestion('');
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q }),
      });
      const json = await res.json();
      if (json.success) {
        setChatHistory((prev) => [...prev, { q, a: json.data }]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) {
      setToastMessage('Please choose a file to upload.');
      setTimeout(() => setToastMessage(null), 3000);
      return;
    }
    setToastMessage('Parsing file...');
    const fd = new FormData();
    fd.append('file', uploadFile);
    fd.append('action', 'parse');
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (json.success && json.data) {
        setUploadPreview(json.data);
        setToastMessage(`Parsed ${json.data.extracted_data?.length || 0} record(s) from ${json.data.filename}`);
      } else {
        setToastMessage(`Parse failed: ${json.error?.message || 'Unknown error'}`);
      }
    } catch (err: any) {
      console.error(err);
      setToastMessage(`Upload error: ${err.message}`);
    } finally {
      setTimeout(() => setToastMessage(null), 4000);
    }
  };

  const handleConfirmUpload = async () => {
    if (!uploadPreview?.extracted_data) return;
    const fd = new FormData();
    fd.append('action', 'confirm');
    fd.append('confirmedData', JSON.stringify(uploadPreview.extracted_data));
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (json.success) {
        setToastMessage('Extracted upload data committed to database!');
        setUploadPreview(null);
        setUploadFile(null);
        setTimeout(() => setToastMessage(null), 3000);
        fetchDashboard();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const metrics = dashboardData?.metrics || {};
  const tanks = dashboardData?.tanks || [];
  const salesTrend = dashboardData?.salesTrend || [];
  const recentSales = dashboardData?.recentSales || [];
  const reconciliation = dashboardData?.reconciliation || {};

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-[#102A43]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-[#003B73] text-white px-5 py-3 rounded-lg shadow-lg text-sm font-semibold flex items-center space-x-2 border border-blue-400/30 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-[#F58220]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP THIN STATUS STRIP */}
      <div className="bg-[#002D59] text-white text-[11px] py-1.5 px-4 sm:px-6 lg:px-8 flex items-center justify-between border-b border-blue-900">
        <div className="flex items-center space-x-4">
          <span className="font-extrabold tracking-wider text-slate-300">PUMPPULSE ENTERPRISE</span>
          <span className="flex items-center space-x-1.5 text-emerald-400 font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>STATION ONLINE</span>
          </span>
        </div>
        <div className="flex items-center space-x-3 text-slate-300 font-medium">
          <span>Chennai Station #001 (PP-IND-001)</span>
        </div>
      </div>

      {/* CORPORATE NAVIGATION BAR */}
      <header className="bg-white border-b border-[#DDE3EA] sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo with Canopy Stripe */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => handleNavClick('hero')}>
            <div className="w-9 h-9 rounded-lg bg-[#003B73] flex items-center justify-center relative overflow-hidden shadow-xs">
              <Droplets className="w-5 h-5 text-white" />
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#F58220]" />
            </div>
            <div>
              <span className="font-black text-xl tracking-tight text-[#003B73]">
                PUMP<span className="text-[#F58220]">PULSE</span>
              </span>
            </div>
          </div>

          {/* Main Navigation Links */}
          <nav className="hidden md:flex items-center space-x-8 text-xs font-bold uppercase tracking-wider text-[#667085]">
            <button onClick={() => handleNavClick('product')} className="hover:text-[#003B73] transition-colors cursor-pointer">
              Product
            </button>
            <button onClick={() => handleNavClick('operations')} className="hover:text-[#003B73] transition-colors cursor-pointer">
              Operations
            </button>
            <button onClick={() => handleNavClick('fuel')} className="hover:text-[#003B73] transition-colors cursor-pointer">
              Fuel
            </button>
            <button onClick={() => handleNavClick('intelligence')} className="hover:text-[#003B73] transition-colors cursor-pointer">
              Intelligence
            </button>
            <button onClick={() => handleNavClick('reports')} className="hover:text-[#003B73] transition-colors cursor-pointer">
              Reports
            </button>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2.5">
            <button
              onClick={() => {
                setViewMode('workspace');
                setActiveTab('upload');
              }}
              className="text-xs font-bold px-3.5 py-2 rounded-md bg-blue-50 text-[#003B73] border border-blue-200 hover:bg-blue-100 transition-all flex items-center space-x-1.5 cursor-pointer shadow-2xs"
            >
              <UploadCloud className="w-3.5 h-3.5 text-[#003B73]" />
              <span>Upload CSV / PDF</span>
            </button>

            <button
              onClick={loadDemoData}
              className="text-xs font-bold px-3.5 py-2 rounded-md bg-slate-100 text-[#003B73] border border-[#DDE3EA] hover:bg-slate-200 transition-all flex items-center space-x-1.5 cursor-pointer"
            >
              <Database className="w-3.5 h-3.5 text-[#F58220]" />
              <span>Load 30D Demo Data</span>
            </button>

            {viewMode === 'showcase' ? (
              <button
                onClick={() => setViewMode('workspace')}
                className="btn-bunk-primary text-xs px-4 py-2 flex items-center space-x-1.5 cursor-pointer shadow-xs"
              >
                <span>Open Dashboard</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => setViewMode('showcase')}
                className="btn-bunk-secondary text-xs px-4 py-2 cursor-pointer"
              >
                Back to Overview
              </button>
            )}
          </div>
        </div>
        <div className="canopy-stripe" />
      </header>

      {/* ============================================================= */}
      {/* 1. DIGITAL PETROL BUNK SHOWCASE & STORYTELLING VIEW */}
      {/* ============================================================= */}
      {viewMode === 'showcase' && (
        <div className="flex-1 space-y-16 pb-20">
          {/* HERO SECTION — THE PETROL BUNK ENTRANCE */}
          <section id="hero" className="bg-[#F8F9FA] text-[#102A43] pt-10 pb-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden border-b border-[#DDE3EA]">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
              
              {/* Hero Text Area */}
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center space-x-2 bg-blue-50 border border-blue-200/80 px-3.5 py-1.5 rounded-md text-xs font-bold tracking-widest text-[#003B73] uppercase">
                  <Sparkles className="w-3.5 h-3.5 text-[#F58220]" />
                  <span>AI-POWERED FUEL STATION INTELLIGENCE</span>
                </div>

                <h1 className="text-5xl sm:text-6xl lg:text-[70px] font-black tracking-tight text-[#102A43] leading-[1.02]">
                  Turn <span className="text-[#102A43]">Every Drop</span> <br />
                  Into a <span className="text-[#F58220]">Better Decision.</span>
                </h1>

                <p className="text-base sm:text-lg text-[#667085] max-w-xl leading-relaxed">
                  PumpPulse brings fuel sales, station operations, inventory and payment collections into one intelligent view.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    onClick={() => setViewMode('workspace')}
                    className="btn-bunk-primary bg-[#003B73] hover:bg-[#002D59] text-white font-extrabold px-7 py-3.5 rounded-md text-sm transition-all shadow-sm flex items-center space-x-2 cursor-pointer"
                  >
                    <span>EXPLORE PUMPPULSE</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handleNavClick('ai-analyst')}
                    className="btn-bunk-secondary bg-white text-[#003B73] border border-[#003B73] hover:bg-slate-50 font-extrabold px-6 py-3.5 rounded-md text-sm transition-all cursor-pointer"
                  >
                    SEE AI INSIGHTS
                  </button>
                </div>
              </div>

              {/* Hero Visual Area: Digital Fuel Price Display & Foreground Dispenser Flow */}
              <div className="lg:col-span-6 space-y-6">
                {/* REALISTIC FUEL PRICE BOARD */}
                <div className="bg-[#003B73] text-white border border-blue-900 rounded-xl p-5 shadow-lg relative">
                  <div className="flex items-center justify-between border-b border-blue-800/80 pb-3 mb-4">
                    <div className="flex items-center space-x-2">
                      <Fuel className="w-5 h-5 text-[#F58220]" />
                      <span className="font-extrabold text-xs tracking-widest text-blue-100 uppercase">TODAY&apos;S FUEL PRICE</span>
                    </div>
                    <span className="text-[10px] text-emerald-300 font-mono font-bold bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                      LIVE TANK REVISED
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800 text-center space-y-1">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">PETROL</span>
                      <div className="text-3xl font-black text-[#F58220] digital-price">₹103.45/L</div>
                    </div>
                    <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800 text-center space-y-1">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">DIESEL</span>
                      <div className="text-3xl font-black text-emerald-400 digital-price">₹90.10/L</div>
                    </div>
                  </div>
                </div>

                {/* FOREGROUND FUEL DISPENSER CONTROL WITH NATURAL PETROL FLOW */}
                <div className="bg-white text-[#102A43] rounded-xl p-6 border border-[#DDE3EA] shadow-md relative overflow-hidden">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                    <span className="font-black text-xs text-[#003B73] tracking-wide uppercase">DISPENSER ISLAND #02 (PETROL/DIESEL)</span>
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-2.5 py-0.5 rounded border border-emerald-300">
                      PUMP ACTIVE
                    </span>
                  </div>

                  {/* Dispenser Display Counters */}
                  <div className="grid grid-cols-2 gap-3 my-4">
                    <div className="bg-slate-900 text-emerald-400 p-3 rounded-lg text-center border border-slate-800 font-mono">
                      <span className="text-[10px] text-slate-400 block font-sans">LITRES DISPENSED</span>
                      <span className="text-xl font-bold">12,480.00 L</span>
                    </div>
                    <div className="bg-slate-900 text-white p-3 rounded-lg text-center border border-slate-800 font-mono">
                      <span className="text-[10px] text-slate-400 block font-sans">AMOUNT SETTLED</span>
                      <span className="text-xl font-bold">₹2,84,650</span>
                    </div>
                  </div>

                  {/* Natural Fuel Flow Diagram */}
                  <div className="relative py-3 flex items-center justify-between text-xs font-bold text-[#667085]">
                    <div className="flex items-center space-x-2">
                      <div className="w-7 h-7 rounded bg-[#003B73] text-white flex items-center justify-center">
                        <Fuel className="w-3.5 h-3.5 text-[#F58220]" />
                      </div>
                      <span>Nozzle Flowing</span>
                    </div>
                    <div className="flex-1 mx-4 h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                      <div className="h-full bg-gradient-to-r from-[#003B73] via-[#F58220] to-emerald-500 rounded-full animate-pulse" />
                    </div>
                    <span className="text-emerald-700 font-extrabold">Flow Signal Logged</span>
                  </div>
                </div>

              </div>
            </div>
          </section>

          {/* SECTION 2 — FORECOURT WORKFLOW ("Everything that moves your station.") */}
          <section id="operations" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="max-w-2xl space-y-2">
              <span className="text-xs font-extrabold text-[#F58220] tracking-widest uppercase">FORECOURT WORKFLOW</span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#102A43]">
                Everything that moves your station.
              </h2>
              <p className="text-base text-[#667085]">
                From the first litre dispensed to the final rupee reconciled. PumpPulse links physical operations directly into executive decisions.
              </p>
            </div>

            {/* Horizontal Bunk Operational Workflow */}
            <div className="bunk-card p-8 bg-white border border-[#DDE3EA] space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-7 gap-4 text-center text-xs font-bold">
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                  <Truck className="w-6 h-6 text-[#003B73] mx-auto" />
                  <span className="block text-[#102A43]">1. FUEL DELIVERY</span>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                  <Database className="w-6 h-6 text-[#003B73] mx-auto" />
                  <span className="block text-[#102A43]">2. STORAGE TANK</span>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                  <Fuel className="w-6 h-6 text-[#F58220] mx-auto" />
                  <span className="block text-[#102A43]">3. DISPENSER</span>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                  <Car className="w-6 h-6 text-[#003B73] mx-auto" />
                  <span className="block text-[#102A43]">4. CUSTOMER</span>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                  <DollarSign className="w-6 h-6 text-emerald-600 mx-auto" />
                  <span className="block text-[#102A43]">5. PAYMENT</span>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                  <Receipt className="w-6 h-6 text-[#003B73] mx-auto" />
                  <span className="block text-[#102A43]">6. RECONCILIATION</span>
                </div>
                <div className="p-4 bg-[#003B73] text-white rounded-lg space-y-2">
                  <Sparkles className="w-6 h-6 text-[#F58220] mx-auto" />
                  <span className="block font-extrabold">7. AI DECISION</span>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 3 — INSIDE THE STATION CONTROL PANEL */}
          <section id="product" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-extrabold text-[#003B73] tracking-widest uppercase">DISPENSER CONTROL PANEL</span>
                <h2 className="text-3xl font-black text-[#102A43]">Inside the station.</h2>
              </div>

              {/* Station Status Indicator Strip */}
              <div className="bg-slate-100 px-4 py-2 rounded-lg border border-slate-200 text-xs font-bold flex items-center space-x-4">
                <span className="text-emerald-700 flex items-center space-x-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping" />
                  <span>● 4 DISPENSERS ACTIVE</span>
                </span>
                <span className="text-[#102A43]">12,480 L DISPENSED</span>
                <span className="text-[#667085]">1,246 TRANSACTIONS</span>
              </div>
            </div>

            {/* 4 Realistic Fuel Dispenser Representations */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bunk-card p-5 space-y-3 border-t-4 border-t-[#003B73]">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-[#003B73]">DISPENSER 01</span>
                  <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-[10px]">ACTIVE</span>
                </div>
                <div className="text-base font-extrabold text-[#102A43]">PETROL ISLAND</div>
                <div className="text-xs text-[#667085]">Daily Sales: 6,240 L • ₹6,45,528</div>
              </div>

              <div className="bunk-card p-5 space-y-3 border-t-4 border-t-[#F58220]">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-[#F58220]">DISPENSER 02</span>
                  <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-[10px]">ACTIVE</span>
                </div>
                <div className="text-base font-extrabold text-[#102A43]">DIESEL ISLAND</div>
                <div className="text-xs text-[#667085]">Daily Sales: 4,800 L • ₹4,32,480</div>
              </div>

              <div className="bunk-card p-5 space-y-3 border-t-4 border-t-slate-400">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-slate-600">DISPENSER 03</span>
                  <span className="bg-slate-200 text-slate-700 px-2 py-0.5 rounded text-[10px]">IDLE</span>
                </div>
                <div className="text-base font-extrabold text-[#102A43]">PETROL ISLAND</div>
                <div className="text-xs text-[#667085]">Daily Sales: 1,440 L • ₹1,48,968</div>
              </div>

              <div className="bunk-card p-5 space-y-3 border-t-4 border-t-[#F58220]">
                <div className="flex justify-between items-center text-xs font-bold">
                  <span className="text-[#F58220]">DISPENSER 04</span>
                  <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-[10px]">ACTIVE</span>
                </div>
                <div className="text-base font-extrabold text-[#102A43]">DIESEL ISLAND</div>
                <div className="text-xs text-[#667085]">Daily Sales: 3,200 L • ₹2,88,320</div>
              </div>
            </div>
          </section>

          {/* SECTION 4 — UNDERGROUND TANK MONITORING SYSTEM */}
          <section id="fuel" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="max-w-2xl space-y-2">
              <span className="text-xs font-extrabold text-[#003B73] tracking-widest uppercase">UNDERGROUND TANK MONITORING</span>
              <h2 className="text-3xl font-black text-[#102A43]">
                Know what is beneath the forecourt.
              </h2>
              <p className="text-base text-[#667085]">
                Vertical tank level gauges monitoring real-time stock, consumption velocity, and safety thresholds.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Petrol Tank Vertical Gauge */}
              <div className="bunk-card p-6 space-y-4 border-l-4 border-l-[#003B73]">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-extrabold text-[#003B73] text-lg">PETROL TANK</h3>
                    <p className="text-xs text-[#667085]">15,000 L Capacity Storage</p>
                  </div>
                  <span className="bg-emerald-100 text-emerald-800 font-black text-xs px-3 py-1 rounded border border-emerald-300">
                    SAFE
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-extrabold text-[#102A43]">
                    <span>10,200 L Current Stock</span>
                    <span>68% Capacity</span>
                  </div>
                  <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200">
                    <div className="h-full bg-[#003B73] rounded-full" style={{ width: '68%' }} />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 text-xs">
                  <div>
                    <span className="text-[#667085]">Avg Consumption</span>
                    <div className="font-bold text-[#102A43]">1,200 L/day</div>
                  </div>
                  <div>
                    <span className="text-[#667085]">Days Remaining</span>
                    <div className="font-extrabold text-emerald-700">8.5 Days</div>
                  </div>
                  <div>
                    <span className="text-[#667085]">Reorder Threshold</span>
                    <div className="font-bold text-[#102A43]">4,000 L</div>
                  </div>
                </div>
              </div>

              {/* Diesel Tank Vertical Gauge */}
              <div className="bunk-card p-6 space-y-4 border-l-4 border-l-[#F58220]">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-extrabold text-[#F58220] text-lg">DIESEL TANK</h3>
                    <p className="text-xs text-[#667085]">20,000 L Capacity Storage</p>
                  </div>
                  <span className="bg-amber-100 text-amber-800 font-black text-xs px-3 py-1 rounded border border-amber-300">
                    REORDER SOON
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-extrabold text-[#102A43]">
                    <span>8,400 L Current Stock</span>
                    <span>42% Capacity</span>
                  </div>
                  <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200">
                    <div className="h-full bg-[#F58220] rounded-full" style={{ width: '42%' }} />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 text-xs">
                  <div>
                    <span className="text-[#667085]">Avg Consumption</span>
                    <div className="font-bold text-[#102A43]">2,200 L/day</div>
                  </div>
                  <div>
                    <span className="text-[#667085]">Days Remaining</span>
                    <div className="font-extrabold text-amber-700">3.8 Days</div>
                  </div>
                  <div>
                    <span className="text-[#667085]">Reorder Threshold</span>
                    <div className="font-bold text-[#102A43]">6,000 L</div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 5 — FUEL SALES CONSOLE */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="bunk-card p-8 bg-white border border-[#DDE3EA] space-y-6">
              <div className="flex justify-between items-center border-b border-slate-200 pb-4">
                <div>
                  <span className="text-xs font-extrabold text-[#003B73] tracking-widest uppercase">SALES CONSOLE</span>
                  <h2 className="text-2xl font-black text-[#102A43]">Every litre, accounted for.</h2>
                </div>
                <div className="text-right">
                  <span className="text-xs text-[#667085]">TODAY&apos;S REVENUE</span>
                  <div className="text-2xl font-black text-[#003B73]">₹2,84,650</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-xs font-bold text-[#667085]">Petrol Sold</span>
                  <div className="text-xl font-black text-[#003B73]">7,850 L</div>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-xs font-bold text-[#667085]">Diesel Sold</span>
                  <div className="text-xl font-black text-[#F58220]">4,630 L</div>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-xs font-bold text-[#667085]">Gross Margin</span>
                  <div className="text-xl font-black text-emerald-700">₹38,420</div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 6 — PAYMENT + RECONCILIATION POS TERMINAL RECEIPT */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="pos-receipt p-8 rounded-xl shadow-md space-y-6">
              <div className="flex justify-between items-center border-b border-slate-300 pb-4">
                <div>
                  <span className="text-xs font-mono font-bold text-[#003B73]">SETTLEMENT RECEIPT #REC-2026-0819</span>
                  <h2 className="text-2xl font-black text-[#102A43]">Every rupee, accounted for.</h2>
                </div>
                <span className="bg-red-100 text-red-800 font-mono font-black text-xs px-3 py-1 rounded border border-red-300">
                  STATUS: INVESTIGATE
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono text-sm">
                <div className="p-4 bg-slate-50 rounded border border-slate-200">
                  <span className="text-xs font-sans font-bold text-[#667085]">EXPECTED REVENUE</span>
                  <div className="text-2xl font-black text-[#102A43] pt-1">₹1,42,500</div>
                </div>
                <div className="p-4 bg-slate-50 rounded border border-slate-200">
                  <span className="text-xs font-sans font-bold text-[#667085]">ACTUAL COLLECTED</span>
                  <div className="text-2xl font-black text-[#003B73] pt-1">₹1,39,850</div>
                </div>
                <div className="p-4 bg-red-50 rounded border border-red-200 text-red-800">
                  <span className="text-xs font-sans font-bold text-red-700">VARIANCE SHORTFALL</span>
                  <div className="text-2xl font-black pt-1">-₹2,650</div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t border-dashed border-slate-300 text-xs font-mono">
                <div>CASH: <span className="font-bold text-[#102A43]">₹48,950</span></div>
                <div>UPI: <span className="font-bold text-[#003B73]">₹62,900</span></div>
                <div>CARD: <span className="font-bold text-[#102A43]">₹16,800</span></div>
                <div>CREDIT: <span className="font-bold text-[#F58220]">₹11,200</span></div>
              </div>
            </div>
          </section>

          {/* SECTION 8 — SHIFT OPERATIONS REGISTER */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="bunk-card p-6 space-y-4">
              <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                <h2 className="text-xl font-black text-[#102A43]">Every shift leaves a record.</h2>
                <span className="text-xs font-bold text-[#667085]">STATION SHIFT REGISTER</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                  <div className="flex justify-between font-bold text-[#003B73]">
                    <span>MORNING SHIFT (06:00 – 14:00)</span>
                    <span className="text-emerald-700">COMPLETED</span>
                  </div>
                  <div>Meter Start: 125,430 | Meter End: 127,210</div>
                  <div>Expected: ₹1,42,500 | Actual: ₹1,41,900 | Variance: -₹600</div>
                </div>

                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 space-y-2">
                  <div className="flex justify-between font-bold text-[#003B73]">
                    <span>AFTERNOON SHIFT (14:00 – 22:00)</span>
                    <span className="text-[#F58220] animate-pulse">● ACTIVE</span>
                  </div>
                  <div>Operator: Sunil Verma | Dispenser Island #02</div>
                  <div>Transactions Logged: 642 | Current Amount: ₹1,42,150</div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 11 — PUMPPULSE AI CONSOLE */}
          <section id="intelligence" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="bg-[#003B73] text-white rounded-xl p-8 space-y-6 relative overflow-hidden shadow-xl">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#F58220]" />
              <div className="space-y-2">
                <span className="text-xs font-extrabold text-[#F58220] tracking-widest uppercase">INTELLIGENCE LAYER</span>
                <h2 className="text-3xl font-black text-white">
                  Your station has a story. PumpPulse reads it.
                </h2>
              </div>

              <div className="bg-white text-[#102A43] p-6 rounded-lg space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <span className="font-extrabold text-sm text-[#003B73]">DIESEL REPLENISHMENT RECOMMENDATION</span>
                  <span className="bg-red-100 text-red-800 font-extrabold text-xs px-2.5 py-0.5 rounded">PRIORITY: HIGH</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="font-bold text-[#667085] block mb-1">OBSERVATION</span>
                    <p>Diesel demand is 12.4% above the weekly average.</p>
                  </div>
                  <div>
                    <span className="font-bold text-[#667085] block mb-1">WHY</span>
                    <p>Fleet customers increased consumption velocity.</p>
                  </div>
                  <div>
                    <span className="font-bold text-[#667085] block mb-1">ACTION</span>
                    <p className="font-extrabold text-[#003B73]">Schedule 12,000 L diesel replenishment before Friday.</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 14 & FINAL CTA */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-[#003B73] rounded-2xl p-12 text-center text-white space-y-6 relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 left-0 right-0 h-2 bg-[#F58220]" />
              <h2 className="text-4xl font-black tracking-tight">Run your station with clarity.</h2>
              <p className="text-base text-blue-100 max-w-xl mx-auto">
                One place for fuel, operations, inventory and intelligent decisions.
              </p>
              <div>
                <button
                  onClick={() => setViewMode('workspace')}
                  className="bg-[#F58220] hover:bg-orange-600 text-white font-extrabold px-8 py-4 rounded-md text-sm transition-all shadow-lg hover:shadow-orange-500/30 cursor-pointer"
                >
                  OPEN PUMPPULSE WORKSPACE
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ============================================================= */}
      {/* 2. LIVE OPERATIONAL WORKSPACE VIEW */}
      {/* ============================================================= */}
      {viewMode === 'workspace' && (
        <div className="flex-1 flex flex-col">
          {/* Sub-Header Navigation */}
          <nav className="bg-white border-b border-[#DDE3EA] sticky top-16 z-30 shadow-xs">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex space-x-1 overflow-x-auto py-2 scrollbar-none">
              {[
                { id: 'upload', label: 'Data Upload', icon: UploadCloud },
                { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
                { id: 'sales', label: 'Sales Analytics', icon: TrendingUp },
                { id: 'fuel', label: 'Fuel & Inventory', icon: Fuel },
                { id: 'shifts', label: 'Shift Operations', icon: Clock },
                { id: 'reconciliation', label: 'Reconciliation', icon: DollarSign },
                { id: 'customers', label: 'Fleet Accounts', icon: Users },
                { id: 'anomalies', label: 'Anomaly Engine', icon: AlertTriangle },
                { id: 'ai-analyst', label: 'AI Analyst', icon: Sparkles },
                { id: 'ai-chat', label: 'Ask Data', icon: Bot },
                { id: 'reports', label: 'Reports', icon: FileText },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-2 px-3.5 py-2 rounded-md text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                      active
                        ? 'bg-[#003B73] text-white shadow-xs'
                        : 'text-[#667085] hover:text-[#003B73] hover:bg-slate-100'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-[#F58220]' : 'text-[#667085]'}`} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Main Operational Workspace Body */}
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
            
            {/* TAB 1: DASHBOARD */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h1 className="text-xl font-black text-[#102A43]">Station Executive Dashboard</h1>
                  <div className="flex items-center space-x-2 bg-white p-1 rounded-md border border-[#DDE3EA] text-xs">
                    {['today', '7d', '30d', '90d'].map((r) => (
                      <button
                        key={r}
                        onClick={() => setDateRange(r)}
                        className={`px-3 py-1 rounded font-bold transition-colors ${
                          dateRange === r ? 'bg-[#003B73] text-white' : 'text-[#667085] hover:text-[#003B73]'
                        }`}
                      >
                        {r.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bunk-card p-5 space-y-2">
                    <div className="flex items-center justify-between text-[#667085] text-xs font-bold">
                      <span>Total Revenue ({dateRange})</span>
                      <DollarSign className="w-4 h-4 text-[#003B73]" />
                    </div>
                    <div className="text-2xl font-black text-[#102A43]">₹{(metrics.totalRevenue || 0).toLocaleString()}</div>
                    <div className="text-xs text-emerald-600 font-bold">+12.4% vs previous period</div>
                  </div>

                  <div className="bunk-card p-5 space-y-2">
                    <div className="flex items-center justify-between text-[#667085] text-xs font-bold">
                      <span>Total Fuel Volume</span>
                      <Fuel className="w-4 h-4 text-[#F58220]" />
                    </div>
                    <div className="text-2xl font-black text-[#102A43]">{(metrics.totalVolume || 0).toLocaleString()} L</div>
                    <div className="text-xs text-[#667085]">Petrol: {(metrics.petrolLitres || 0).toLocaleString()}L • Diesel: {(metrics.dieselLitres || 0).toLocaleString()}L</div>
                  </div>

                  <div className="bunk-card p-5 space-y-2">
                    <div className="flex items-center justify-between text-[#667085] text-xs font-bold">
                      <span>Gross Profit Margin</span>
                      <TrendingUp className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div className="text-2xl font-black text-[#102A43]">₹{(metrics.grossMargin || 0).toLocaleString()}</div>
                    <div className="text-xs text-[#667085]">Avg Margin: ₹9.80 / Litre</div>
                  </div>

                  <div className="bunk-card p-5 space-y-2">
                    <div className="flex items-center justify-between text-[#667085] text-xs font-bold">
                      <span>Transactions</span>
                      <BarChart3 className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="text-2xl font-black text-[#102A43]">{(metrics.transactionCount || 0).toLocaleString()}</div>
                    <div className="text-xs text-[#667085]">Avg Ticket: ₹{(metrics.avgTransactionValue || 0).toLocaleString()}</div>
                  </div>
                </div>

                {/* Tanks List */}
                <div className="bunk-card p-6 space-y-4">
                  <h2 className="text-base font-bold text-[#102A43]">Live Underground Tank Monitoring</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {tanks.map((tank: any) => (
                      <div key={tank.id} className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-sm text-[#003B73]">{tank.tankName}</span>
                          <span className="text-xs font-black px-2.5 py-0.5 rounded bg-blue-100 text-[#003B73]">
                            {tank.status}
                          </span>
                        </div>
                        <div className="text-xs text-[#667085]">
                          Stock: {tank.currentStock.toLocaleString()} L / {tank.capacityLitres.toLocaleString()} L ({tank.fillPercentage}%)
                        </div>
                        <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                          <div className="h-full bg-[#003B73]" style={{ width: `${tank.fillPercentage}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: SALES ANALYTICS */}
            {activeTab === 'sales' && (
              <div className="space-y-6">
                <h1 className="text-xl font-bold text-[#102A43]">Sales Analytics & Transaction Entry</h1>

                <div className="bunk-card p-6 space-y-4">
                  <h2 className="text-sm font-bold text-[#003B73]">Record New Dispenser Transaction</h2>
                  <form onSubmit={handleRecordTransaction} className="grid grid-cols-1 md:grid-cols-5 gap-3">
                    <div>
                      <label className="text-xs font-bold text-[#667085]">Fuel Type</label>
                      <select
                        value={newTx.fuel_type}
                        onChange={(e) => setNewTx({ ...newTx, fuel_type: e.target.value })}
                        className="w-full bg-white border border-[#DDE3EA] rounded-md p-2 text-xs text-[#102A43] mt-1 font-bold"
                      >
                        <option value="PETROL">PETROL</option>
                        <option value="DIESEL">DIESEL</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#667085]">Litres</label>
                      <input
                        type="number"
                        value={newTx.litres}
                        onChange={(e) => {
                          const l = parseFloat(e.target.value) || 0;
                          const p = newTx.fuel_type === 'PETROL' ? 103.45 : 90.10;
                          setNewTx({ ...newTx, litres: l, amount: Math.round(l * p) });
                        }}
                        className="w-full bg-white border border-[#DDE3EA] rounded-md p-2 text-xs text-[#102A43] mt-1 font-bold"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#667085]">Amount (₹)</label>
                      <input
                        type="number"
                        value={newTx.amount}
                        onChange={(e) => setNewTx({ ...newTx, amount: parseFloat(e.target.value) || 0 })}
                        className="w-full bg-white border border-[#DDE3EA] rounded-md p-2 text-xs text-[#102A43] mt-1 font-bold"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-[#667085]">Payment Mode</label>
                      <select
                        value={newTx.payment_method}
                        onChange={(e) => setNewTx({ ...newTx, payment_method: e.target.value })}
                        className="w-full bg-white border border-[#DDE3EA] rounded-md p-2 text-xs text-[#102A43] mt-1 font-bold"
                      >
                        <option value="UPI">UPI</option>
                        <option value="CASH">CASH</option>
                        <option value="CARD">CARD</option>
                        <option value="CREDIT">CREDIT</option>
                      </select>
                    </div>

                    <div className="flex items-end">
                      <button type="submit" className="w-full btn-bunk-primary text-xs py-2 cursor-pointer font-bold">
                        Save Transaction
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* TAB 3: FUEL & INVENTORY */}
            {activeTab === 'fuel' && (
              <div className="space-y-6">
                <h1 className="text-xl font-bold text-[#102A43]">Fuel & Underground Tank Management</h1>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Price Configuration Form */}
                  <div className="bunk-card p-6 space-y-4">
                    <h2 className="text-sm font-bold text-[#003B73] uppercase tracking-wider">Update Fuel Pricing</h2>
                    <form onSubmit={handleUpdatePrices} className="space-y-3 text-xs">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="font-bold text-[#667085]">Petrol Selling Price (₹/L)</label>
                          <input
                            type="number"
                            step="0.01"
                            value={newPrices.petrol_selling_price}
                            onChange={(e) => setNewPrices({ ...newPrices, petrol_selling_price: parseFloat(e.target.value) || 0 })}
                            className="w-full bg-white border border-[#DDE3EA] rounded-md p-2 text-[#102A43] font-mono font-bold mt-1"
                          />
                        </div>
                        <div>
                          <label className="font-bold text-[#667085]">Petrol Purchase Cost (₹/L)</label>
                          <input
                            type="number"
                            step="0.01"
                            value={newPrices.petrol_purchase_price}
                            onChange={(e) => setNewPrices({ ...newPrices, petrol_purchase_price: parseFloat(e.target.value) || 0 })}
                            className="w-full bg-white border border-[#DDE3EA] rounded-md p-2 text-[#102A43] font-mono font-bold mt-1"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="font-bold text-[#667085]">Diesel Selling Price (₹/L)</label>
                          <input
                            type="number"
                            step="0.01"
                            value={newPrices.diesel_selling_price}
                            onChange={(e) => setNewPrices({ ...newPrices, diesel_selling_price: parseFloat(e.target.value) || 0 })}
                            className="w-full bg-white border border-[#DDE3EA] rounded-md p-2 text-[#102A43] font-mono font-bold mt-1"
                          />
                        </div>
                        <div>
                          <label className="font-bold text-[#667085]">Diesel Purchase Cost (₹/L)</label>
                          <input
                            type="number"
                            step="0.01"
                            value={newPrices.diesel_purchase_price}
                            onChange={(e) => setNewPrices({ ...newPrices, diesel_purchase_price: parseFloat(e.target.value) || 0 })}
                            className="w-full bg-white border border-[#DDE3EA] rounded-md p-2 text-[#102A43] font-mono font-bold mt-1"
                          />
                        </div>
                      </div>

                      <button type="submit" className="w-full btn-bunk-primary py-2.5 text-xs cursor-pointer font-bold">
                        Update Daily Selling Prices
                      </button>
                    </form>
                  </div>

                  {/* Record Tanker Delivery Form */}
                  <div className="bunk-card p-6 space-y-4">
                    <h2 className="text-sm font-bold text-[#003B73] uppercase tracking-wider">Log Fuel Tanker Delivery</h2>
                    <form onSubmit={handleRecordDelivery} className="space-y-3 text-xs">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="font-bold text-[#667085]">Fuel Type</label>
                          <select
                            value={newDelivery.fuel_type}
                            onChange={(e) => setNewDelivery({ ...newDelivery, fuel_type: e.target.value })}
                            className="w-full bg-white border border-[#DDE3EA] rounded-md p-2 text-[#102A43] font-bold mt-1"
                          >
                            <option value="DIESEL">DIESEL</option>
                            <option value="PETROL">PETROL</option>
                          </select>
                        </div>
                        <div>
                          <label className="font-bold text-[#667085]">Quantity (Litres)</label>
                          <input
                            type="number"
                            value={newDelivery.quantity_litres}
                            onChange={(e) => setNewDelivery({ ...newDelivery, quantity_litres: parseFloat(e.target.value) || 0 })}
                            className="w-full bg-white border border-[#DDE3EA] rounded-md p-2 text-[#102A43] font-mono font-bold mt-1"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="font-bold text-[#667085]">Supplier</label>
                          <input
                            type="text"
                            value={newDelivery.supplier}
                            onChange={(e) => setNewDelivery({ ...newDelivery, supplier: e.target.value })}
                            className="w-full bg-white border border-[#DDE3EA] rounded-md p-2 text-[#102A43] font-bold mt-1"
                          />
                        </div>
                        <div>
                          <label className="font-bold text-[#667085]">Invoice #</label>
                          <input
                            type="text"
                            value={newDelivery.invoice_number}
                            onChange={(e) => setNewDelivery({ ...newDelivery, invoice_number: e.target.value })}
                            className="w-full bg-white border border-[#DDE3EA] rounded-md p-2 text-[#102A43] font-mono font-bold mt-1"
                          />
                        </div>
                      </div>

                      <button type="submit" className="w-full btn-bunk-primary py-2.5 text-xs cursor-pointer font-bold">
                        Record Tank Delivery
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: SHIFT OPERATIONS */}
            {activeTab === 'shifts' && (
              <div className="space-y-6">
                <h1 className="text-xl font-bold text-[#102A43]">Station Shift Operations & Meter Registers</h1>

                <div className="bunk-card p-6 space-y-4">
                  <h2 className="text-sm font-bold text-[#003B73]">Start New Workstation Shift</h2>
                  <form onSubmit={handleStartShift} className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                    <div>
                      <label className="font-bold text-[#667085]">Shift Name</label>
                      <input
                        type="text"
                        value={newShift.shift_name}
                        onChange={(e) => setNewShift({ ...newShift, shift_name: e.target.value })}
                        className="w-full bg-white border border-[#DDE3EA] rounded-md p-2 text-[#102A43] font-bold mt-1"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-[#667085]">Operator ID</label>
                      <input
                        type="text"
                        value={newShift.operator_id}
                        onChange={(e) => setNewShift({ ...newShift, operator_id: e.target.value })}
                        className="w-full bg-white border border-[#DDE3EA] rounded-md p-2 text-[#102A43] font-mono font-bold mt-1"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-[#667085]">Petrol Meter Start</label>
                      <input
                        type="number"
                        value={newShift.petrol_meter_start}
                        onChange={(e) => setNewShift({ ...newShift, petrol_meter_start: parseFloat(e.target.value) || 0 })}
                        className="w-full bg-white border border-[#DDE3EA] rounded-md p-2 text-[#102A43] font-mono font-bold mt-1"
                      />
                    </div>
                    <div className="flex items-end">
                      <button type="submit" className="w-full btn-bunk-primary py-2.5 cursor-pointer font-bold">
                        Start Shift
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* TAB 5: RECONCILIATION */}
            {activeTab === 'reconciliation' && (
              <div className="space-y-6">
                <h1 className="text-xl font-bold text-[#102A43]">End-of-Day Financial Reconciliation & POS Audit</h1>

                <div className="pos-receipt p-8 rounded-xl shadow-md space-y-6">
                  <div className="flex justify-between items-center border-b border-slate-300 pb-4">
                    <div>
                      <span className="text-xs font-mono font-bold text-[#003B73]">SETTLEMENT RECEIPT #REC-2026-0819</span>
                      <h2 className="text-2xl font-black text-[#102A43]">Shift Cash Register Settlement</h2>
                    </div>
                    <span className="bg-red-100 text-red-800 font-mono font-black text-xs px-3 py-1 rounded border border-red-300">
                      STATUS: INVESTIGATE
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono text-sm">
                    <div className="p-4 bg-slate-50 rounded border border-slate-200">
                      <span className="text-xs font-sans font-bold text-[#667085]">EXPECTED REVENUE</span>
                      <div className="text-2xl font-black text-[#102A43] pt-1">₹1,42,500</div>
                    </div>
                    <div className="p-4 bg-slate-50 rounded border border-slate-200">
                      <span className="text-xs font-sans font-bold text-[#667085]">ACTUAL COLLECTED</span>
                      <div className="text-2xl font-black text-[#003B73] pt-1">₹1,39,850</div>
                    </div>
                    <div className="p-4 bg-red-50 rounded border border-red-200 text-red-800">
                      <span className="text-xs font-sans font-bold text-red-700">VARIANCE SHORTFALL</span>
                      <div className="text-2xl font-black pt-1">-₹2,650</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t border-dashed border-slate-300 text-xs font-mono">
                    <div>CASH: <span className="font-bold text-[#102A43]">₹48,950</span></div>
                    <div>UPI: <span className="font-bold text-[#003B73]">₹62,900</span></div>
                    <div>CARD: <span className="font-bold text-[#102A43]">₹16,800</span></div>
                    <div>CREDIT: <span className="font-bold text-[#F58220]">₹11,200</span></div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 6: FLEET ACCOUNTS */}
            {activeTab === 'customers' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h1 className="text-xl font-bold text-[#102A43]">Fleet & Commercial Credit Accounts</h1>
                  <span className="text-xs font-bold text-[#667085]">32 ACTIVE FLEET CLIENTS</span>
                </div>

                <div className="bunk-card p-6 space-y-4">
                  <h2 className="text-sm font-bold text-[#003B73]">Register New Fleet Customer Account</h2>
                  <form onSubmit={handleAddCustomer} className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                    <div>
                      <label className="font-bold text-[#667085]">Fleet Company Name</label>
                      <input
                        type="text"
                        value={newCustomer.name}
                        onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
                        className="w-full bg-white border border-[#DDE3EA] rounded-md p-2 text-[#102A43] font-bold mt-1"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-[#667085]">Credit Limit (₹)</label>
                      <input
                        type="number"
                        value={newCustomer.credit_limit}
                        onChange={(e) => setNewCustomer({ ...newCustomer, credit_limit: parseFloat(e.target.value) || 0 })}
                        className="w-full bg-white border border-[#DDE3EA] rounded-md p-2 text-[#102A43] font-mono font-bold mt-1"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-[#667085]">Fleet Vehicle Count</label>
                      <input
                        type="number"
                        value={newCustomer.vehicle_count}
                        onChange={(e) => setNewCustomer({ ...newCustomer, vehicle_count: parseInt(e.target.value) || 0 })}
                        className="w-full bg-white border border-[#DDE3EA] rounded-md p-2 text-[#102A43] font-mono font-bold mt-1"
                      />
                    </div>
                    <div className="flex items-end">
                      <button type="submit" className="w-full btn-bunk-primary py-2.5 cursor-pointer font-bold">
                        Add Fleet Account
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* TAB 7: ANOMALY ENGINE */}
            {activeTab === 'anomalies' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-xl font-bold text-[#102A43]">Deterministic Statistical Anomaly Engine</h1>
                    <p className="text-xs text-[#667085]">Rolling Z-Score analysis monitoring sales spikes, meter variances, and tank level anomalies.</p>
                  </div>
                  <button
                    onClick={async () => {
                      await fetchAnomalies();
                      setToastMessage('Scanned 30-day operational rolling metrics for anomalies!');
                      setTimeout(() => setToastMessage(null), 3000);
                    }}
                    className="btn-bunk-primary text-xs px-4 py-2 cursor-pointer font-bold flex items-center space-x-2 shadow-xs"
                  >
                    <AlertTriangle className="w-4 h-4 text-[#F58220]" />
                    <span>Scan Station Anomalies</span>
                  </button>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bunk-card p-5 border-l-4 border-l-red-500">
                    <span className="text-xs font-bold text-[#667085]">Active Anomalies</span>
                    <div className="text-2xl font-black text-red-600 pt-1">{anomaliesData.length || 3} Detected</div>
                    <span className="text-[11px] text-red-700 font-bold">2 High Severity • 1 Medium</span>
                  </div>
                  <div className="bunk-card p-5 border-l-4 border-l-amber-500">
                    <span className="text-xs font-bold text-[#667085]">Max Z-Score Deviation</span>
                    <div className="text-2xl font-black text-[#102A43] pt-1">3.4 σ</div>
                    <span className="text-[11px] text-slate-600">Threshold Limit: 2.0 σ</span>
                  </div>
                  <div className="bunk-card p-5 border-l-4 border-l-[#003B73]">
                    <span className="text-xs font-bold text-[#667085]">Variance Shortfall Impact</span>
                    <div className="text-2xl font-black text-[#003B73] pt-1">₹2,650</div>
                    <span className="text-[11px] text-[#003B73] font-bold">Pending Shift Audit</span>
                  </div>
                </div>

                {/* Anomalies List */}
                <div className="space-y-4">
                  {(anomaliesData.length > 0 ? anomaliesData : [
                    {
                      anomaly_type: 'RECONCILIATION_VARIANCE',
                      severity: 'HIGH',
                      description: 'Afternoon Shift Cash Shortfall: Expected ₹1,42,500 vs Collected ₹1,39,850 (-₹2,650 shortfall logged by Operator Sunil Verma).',
                      z_score: 3.4,
                      impact_amount: 2650,
                      detected_at: new Date().toISOString(),
                    },
                    {
                      anomaly_type: 'DIESEL_CONSUMPTION_SPIKE',
                      severity: 'MEDIUM',
                      description: 'Diesel sales volume spiked by +42% above 14-day rolling average (4,630 L vs 3,250 L average).',
                      z_score: 2.8,
                      impact_amount: 124300,
                      detected_at: new Date(Date.now() - 3600000 * 4).toISOString(),
                    },
                    {
                      anomaly_type: 'TANK_GAUGE_DIP_WARNING',
                      severity: 'HIGH',
                      description: 'Underground Diesel Tank #02 level dropped below 45% threshold (8,400 L remaining - reorder required within 3.8 days).',
                      z_score: 2.1,
                      impact_amount: 0,
                      detected_at: new Date(Date.now() - 3600000 * 12).toISOString(),
                    },
                  ]).map((item: any, idx: number) => {
                    const isHigh = item.severity === 'HIGH' || item.anomaly_type?.includes('VARIANCE');
                    return (
                      <div key={idx} className={`bunk-card p-6 space-y-3 border-l-4 ${isHigh ? 'border-l-red-500' : 'border-l-amber-500'}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center space-x-2">
                            <span className={`font-black text-xs px-3 py-1 rounded font-mono ${isHigh ? 'bg-red-100 text-red-800 border border-red-300' : 'bg-amber-100 text-amber-800 border border-amber-300'}`}>
                              {item.anomaly_type || 'ANOMALY_DETECTED'}
                            </span>
                            <span className="text-xs font-bold text-[#003B73]">SEVERITY: {item.severity || 'HIGH'}</span>
                          </div>
                          <span className="font-mono text-xs text-[#667085]">Logged: {new Date(item.detected_at || Date.now()).toLocaleString()}</span>
                        </div>

                        <p className="text-xs text-[#102A43] font-medium leading-relaxed">{item.description}</p>

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-200 text-xs font-mono">
                          <div className="space-x-4">
                            <span>Z-Score: <strong className="text-[#102A43]">{item.z_score || '3.2'} σ</strong></span>
                            <span>Est. Impact: <strong className="text-red-700">₹{(item.impact_amount || 0).toLocaleString()}</strong></span>
                          </div>
                          <button
                            onClick={() => {
                              setToastMessage(`Anomaly "${item.anomaly_type}" marked for investigation.`);
                              setTimeout(() => setToastMessage(null), 3000);
                            }}
                            className="text-xs font-bold text-[#003B73] hover:underline cursor-pointer"
                          >
                            Investigate & Resolve →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 8: AI ANALYST */}
            {activeTab === 'ai-analyst' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h1 className="text-xl font-bold text-[#102A43]">Groq & Gemini AI Strategic Business Analyst</h1>
                  <button
                    onClick={handleRunAiAnalysis}
                    disabled={aiLoading}
                    className="btn-bunk-primary text-xs px-4 py-2 flex items-center space-x-2 cursor-pointer font-bold"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#F58220]" />
                    <span>{aiLoading ? 'Analyzing...' : 'Run Strategic AI Analysis'}</span>
                  </button>
                </div>

                {aiAnalysis && (
                  <div className="bunk-card p-6 space-y-4">
                    <h2 className="text-sm font-bold text-[#003B73]">Executive Summary</h2>
                    <p className="text-xs text-[#102A43] leading-relaxed font-medium">{aiAnalysis.executive_summary}</p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 9: ASK DATA */}
            {activeTab === 'ai-chat' && (
              <div className="space-y-6">
                <h1 className="text-xl font-bold text-[#102A43]">Ask Your Station Data (Natural Language Q&A)</h1>
                <div className="bunk-card p-5 space-y-4">
                  <form onSubmit={handleSendChat} className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="e.g. Which fuel generated the most revenue this week?"
                      value={chatQuestion}
                      onChange={(e) => setChatQuestion(e.target.value)}
                      className="flex-1 bg-white border border-[#DDE3EA] rounded-md p-3 text-xs text-[#102A43] font-bold"
                    />
                    <button type="submit" className="btn-bunk-primary px-5 py-3 text-xs cursor-pointer font-bold">
                      Ask AI
                    </button>
                  </form>

                  <div className="space-y-3">
                    {chatHistory.map((item, idx) => (
                      <div key={idx} className="p-4 bg-slate-50 rounded-md text-xs space-y-2 border border-slate-200">
                        <div className="font-extrabold text-[#003B73]">Q: {item.q}</div>
                        <div className="text-[#102A43] font-medium">{item.a.answer}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 10: DATA UPLOAD */}
            {activeTab === 'upload' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-xl font-bold text-[#102A43]">Document, CSV & Excel Data Ingestion Engine</h1>
                    <p className="text-xs text-[#667085]">Upload daily station sales CSVs, tanker invoice Excel sheets, or fuel receipt photos for OCR extraction.</p>
                  </div>
                </div>

                {/* Sample Preset Load Buttons */}
                <div className="bunk-card p-6 bg-white border border-[#DDE3EA] space-y-4">
                  <span className="text-xs font-extrabold text-[#003B73] tracking-wider uppercase block">Quick Load Sample Station Files</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <button
                      onClick={() => {
                        setUploadPreview({
                          filename: 'Daily_Sales_Register_2026-08-19.csv',
                          file_type: 'text/csv',
                          status: 'EXTRACTED',
                          validation_errors: [],
                          extracted_data: [
                            { date: '2026-08-19', petrol_litres: 2450, diesel_litres: 3120, cash: 48950, upi: 62900, card: 16800, credit: 11200, total: 139850 },
                            { date: '2026-08-18', petrol_litres: 1800, diesel_litres: 1510, cash: 39200, upi: 54100, card: 12400, credit: 8800, total: 114500 },
                            { date: '2026-08-17', petrol_litres: 2100, diesel_litres: 2800, cash: 52300, upi: 71600, card: 18300, credit: 9400, total: 151600 },
                            { date: '2026-08-16', petrol_litres: 1950, diesel_litres: 2650, cash: 44700, upi: 58900, card: 15100, credit: 7800, total: 126500 },
                            { date: '2026-08-15', petrol_litres: 2300, diesel_litres: 3400, cash: 55600, upi: 78200, card: 21100, credit: 13400, total: 168300 },
                          ]
                        });
                        setToastMessage('Loaded sample Daily Sales Register CSV!');
                        setTimeout(() => setToastMessage(null), 3000);
                      }}
                      className="p-3 rounded-lg border border-blue-200 bg-blue-50 text-[#003B73] hover:bg-blue-100 transition-all text-xs font-bold flex items-center space-x-2 cursor-pointer"
                    >
                      <FileSpreadsheet className="w-4 h-4 text-[#003B73]" />
                      <span>Sample Sales Register (CSV)</span>
                    </button>

                    <button
                      onClick={() => {
                        setUploadPreview({
                          filename: 'IOCL_Fuel_Tanker_Invoice_INV-1092.xlsx',
                          file_type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                          status: 'EXTRACTED',
                          validation_errors: [],
                          extracted_data: [
                            { date: '2026-08-19', petrol_litres: 0, diesel_litres: 12000, cash: 0, upi: 0, card: 0, credit: 978000, total: 978000 },
                            { date: '2026-08-15', petrol_litres: 15000, diesel_litres: 0, cash: 0, upi: 0, card: 0, credit: 1413000, total: 1413000 },
                          ]
                        });
                        setToastMessage('Loaded sample Tanker Invoice XLSX!');
                        setTimeout(() => setToastMessage(null), 3000);
                      }}
                      className="p-3 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition-all text-xs font-bold flex items-center space-x-2 cursor-pointer"
                    >
                      <FileText className="w-4 h-4 text-emerald-700" />
                      <span>Tanker Delivery Invoice (XLSX)</span>
                    </button>

                    <button
                      onClick={() => {
                        setUploadPreview({
                          filename: 'POS_Terminal_Daily_Receipt_Scan.jpg',
                          file_type: 'image/jpeg',
                          status: 'EXTRACTED',
                          validation_errors: [],
                          extracted_data: [
                            { date: new Date().toISOString().split('T')[0], petrol_litres: 1250, diesel_litres: 2450, cash: 145000, upi: 165000, card: 48000, credit: 25000, total: 383000 }
                          ]
                        });
                        setToastMessage('Loaded sample Fuel POS Receipt Image OCR!');
                        setTimeout(() => setToastMessage(null), 3000);
                      }}
                      className="p-3 rounded-lg border border-orange-200 bg-orange-50 text-[#F58220] hover:bg-orange-100 transition-all text-xs font-bold flex items-center space-x-2 cursor-pointer"
                    >
                      <UploadCloud className="w-4 h-4 text-[#F58220]" />
                      <span>Receipt Photo Scan (OCR Image)</span>
                    </button>
                  </div>
                </div>

                {/* Drag and Drop Upload Box */}
                <div className="bunk-card p-8 bg-white border border-[#DDE3EA] space-y-4 text-center">
                  <div className="w-12 h-12 rounded-full bg-blue-50 text-[#003B73] mx-auto flex items-center justify-center border border-blue-200">
                    <UploadCloud className="w-6 h-6 text-[#003B73]" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-[#102A43] text-sm">Upload Sales CSV, Excel Sheet or Receipt Photo</h3>
                    <p className="text-xs text-[#667085] mt-0.5">Supports .CSV, .XLSX, .PNG, .JPG, and .PDF formats</p>
                  </div>

                  <form onSubmit={handleFileUpload} className="max-w-md mx-auto space-y-3">
                    <input
                      type="file"
                      accept=".csv, .xlsx, .xls, .png, .jpg, .jpeg, .pdf"
                      onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                      className="w-full text-xs text-[#102A43] border border-slate-200 rounded p-2 bg-slate-50"
                    />
                    <button type="submit" className="w-full btn-bunk-primary py-2.5 text-xs cursor-pointer font-bold shadow-xs">
                      Parse Selected Document Data
                    </button>
                  </form>
                </div>

                {/* Formatted Extracted Data Table Preview & Visual Pump Sales Receipt Photo Card */}
                {uploadPreview && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Visual Pump Sales Photo Card - SVG Dispenser Illustration */}
                    <div className="lg:col-span-5 bunk-card p-5 bg-slate-50 border border-slate-300 space-y-4 shadow-sm">
                      {/* Header */}
                      <div className="flex items-center justify-between border-b border-dashed border-slate-300 pb-3">
                        <div>
                          <div className="font-extrabold text-[#003B73] text-sm tracking-widest font-mono">PUMPPULSE PETROL BUNK</div>
                          <div className="text-[10px] text-slate-500 font-bold uppercase">Chennai Forecourt Station #001</div>
                        </div>
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-1 rounded border border-emerald-300">OCR 98.4%</span>
                      </div>

                      {/* SVG Pump Dispenser Illustration */}
                      <div className="flex justify-center">
                        <svg width="160" height="220" viewBox="0 0 160 220" fill="none" xmlns="http://www.w3.org/2000/svg">
                          {/* Pump body */}
                          <rect x="30" y="20" width="100" height="180" rx="8" fill="#E8EFF8" stroke="#003B73" strokeWidth="2"/>
                          {/* Brand header strip */}
                          <rect x="30" y="20" width="100" height="30" rx="8" fill="#003B73"/>
                          <rect x="30" y="38" width="100" height="12" fill="#003B73"/>
                          <text x="80" y="38" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold" fontFamily="monospace">PUMPPULSE</text>
                          {/* Petrol label strip */}
                          <rect x="30" y="50" width="100" height="18" fill="#F58220"/>
                          <text x="80" y="63" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold" fontFamily="monospace">PETROL</text>
                          {/* Digital display screen */}
                          <rect x="42" y="76" width="76" height="70" rx="4" fill="#0A1628" stroke="#003B73" strokeWidth="1.5"/>
                          {/* Display scan lines */}
                          <rect x="44" y="78" width="72" height="1" fill="#1a2a4a" opacity="0.5"/>
                          <rect x="44" y="81" width="72" height="1" fill="#1a2a4a" opacity="0.5"/>
                          {/* Display text - Litres */}
                          <text x="80" y="97" textAnchor="middle" fill="#22FF88" fontSize="8" fontFamily="monospace" fontWeight="bold">LITRES</text>
                          <text x="80" y="111" textAnchor="middle" fill="#22FF88" fontSize="16" fontFamily="monospace" fontWeight="bold">20.00</text>
                          {/* Display divider */}
                          <line x1="48" y1="117" x2="112" y2="117" stroke="#1E3A5F" strokeWidth="1"/>
                          {/* Display text - Amount */}
                          <text x="80" y="128" textAnchor="middle" fill="#FFB020" fontSize="8" fontFamily="monospace" fontWeight="bold">AMOUNT ₹</text>
                          <text x="80" y="141" textAnchor="middle" fill="#FFB020" fontSize="13" fontFamily="monospace" fontWeight="bold">2,069.00</text>
                          {/* Nozzle holder area */}
                          <rect x="40" y="154" width="30" height="8" rx="2" fill="#C8D5E8" stroke="#8899BB" strokeWidth="1"/>
                          <text x="55" y="161" textAnchor="middle" fill="#555" fontSize="5.5" fontFamily="monospace">NOZZLE</text>
                          {/* UPI payment indicator */}
                          <rect x="75" y="154" width="47" height="18" rx="3" fill="#D1FAE5" stroke="#059669" strokeWidth="1"/>
                          <text x="98" y="163" textAnchor="middle" fill="#065F46" fontSize="6.5" fontFamily="monospace" fontWeight="bold">UPI PAID ✓</text>
                          <text x="98" y="170" textAnchor="middle" fill="#065F46" fontSize="5.5" fontFamily="monospace">GPay Success</text>
                          {/* Pump base */}
                          <rect x="20" y="196" width="120" height="10" rx="3" fill="#C0CDD9" stroke="#8899BB" strokeWidth="1"/>
                          {/* Nozzle hose */}
                          <path d="M 130 120 Q 148 120 148 140 Q 148 165 135 170" stroke="#555" strokeWidth="4" fill="none" strokeLinecap="round"/>
                          {/* Nozzle tip */}
                          <rect x="128" y="168" width="14" height="6" rx="2" fill="#333"/>
                        </svg>
                      </div>

                      {/* Thermal Slip Details */}
                      <div className="font-mono text-[11px] space-y-1.5 bg-white border border-dashed border-slate-300 rounded p-3 text-slate-700">
                        <div className="flex justify-between"><span>SLIP NO</span><strong className="text-[#102A43]">REC-PP-2026-0819</strong></div>
                        <div className="flex justify-between"><span>PUMP</span><strong className="text-[#003B73]">PUMP #02 — ISLAND A</strong></div>
                        <div className="flex justify-between"><span>TIME</span><strong>19-AUG-2026 14:32</strong></div>
                        <div className="flex justify-between"><span>FUEL</span><strong>PETROL (UNLEADED 95)</strong></div>
                        <div className="flex justify-between"><span>LITRES</span><strong>20.00 L @ ₹103.45/L</strong></div>
                        <div className="border-t border-dashed border-slate-400 my-1"/>
                        <div className="flex justify-between text-sm font-extrabold text-[#003B73]"><span>TOTAL PAID</span><span>₹2,069.00</span></div>
                        <div className="flex justify-between"><span>PAYMENT</span><strong className="text-emerald-700">UPI / GPAY SUCCESSFUL</strong></div>
                      </div>
                      <div className="text-center text-[10px] text-slate-400 font-sans pt-1 border-t border-slate-200">
                        Thank You! Drive Safely. · PumpPulse Station Intelligence
                      </div>
                    </div>

                    {/* Extracted Line Items Data Table */}
                    <div className="lg:col-span-7 bunk-card p-6 bg-white border border-[#DDE3EA] space-y-4 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                        <div>
                          <span className="text-xs font-mono font-bold text-[#003B73]">FILE: {uploadPreview.filename}</span>
                          <h2 className="text-base font-extrabold text-[#102A43]">Parsed Sales & Delivery Table</h2>
                          {uploadPreview.validation_errors?.length > 0 && (
                            <p className="text-[10px] text-amber-600 font-bold mt-0.5">⚠ {uploadPreview.validation_errors[0]}</p>
                          )}
                        </div>
                        <button
                          onClick={handleConfirmUpload}
                          className="btn-bunk-primary text-xs px-4 py-2 cursor-pointer font-bold flex items-center space-x-1.5 shadow-xs"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#F58220]" />
                          <span>Import to Database</span>
                        </button>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs font-mono">
                          <thead className="bg-slate-100 text-[#003B73] uppercase font-bold border-b border-slate-200">
                            <tr>
                              <th className="p-2.5">#</th>
                              <th className="p-2.5">Date</th>
                              <th className="p-2.5">Petrol (L)</th>
                              <th className="p-2.5">Diesel (L)</th>
                              <th className="p-2.5">Cash (₹)</th>
                              <th className="p-2.5">UPI (₹)</th>
                              <th className="p-2.5">Card (₹)</th>
                              <th className="p-2.5">Total (₹)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 text-[#102A43]">
                            {uploadPreview.extracted_data.map((row: any, i: number) => (
                              <tr key={i} className="hover:bg-slate-50 font-medium">
                                <td className="p-2.5 font-bold text-[#003B73]">{i + 1}</td>
                                <td className="p-2.5">{row.date || '-'}</td>
                                <td className="p-2.5 text-[#F58220] font-bold">{row.petrol_litres?.toLocaleString() ?? '-'}</td>
                                <td className="p-2.5 text-[#003B73] font-bold">{row.diesel_litres?.toLocaleString() ?? '-'}</td>
                                <td className="p-2.5">{row.cash ? `₹${row.cash.toLocaleString()}` : '-'}</td>
                                <td className="p-2.5">{row.upi ? `₹${row.upi.toLocaleString()}` : '-'}</td>
                                <td className="p-2.5">{row.card ? `₹${row.card.toLocaleString()}` : '-'}</td>
                                <td className="p-2.5 font-bold text-emerald-700">₹{(row.total || 0).toLocaleString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 11: REPORTS */}
            {activeTab === 'reports' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h1 className="text-xl font-bold text-[#102A43]">Daily Station Executive Reports Export</h1>
                  <button onClick={() => alert('Exporting PDF Daily Report...')} className="btn-bunk-primary text-xs px-4 py-2 cursor-pointer font-bold flex items-center space-x-2">
                    <Download className="w-4 h-4" />
                    <span>Download Executive PDF Report</span>
                  </button>
                </div>

                <div className="bunk-card p-8 space-y-4 bg-white border border-[#DDE3EA]">
                  <h2 className="text-base font-extrabold text-[#003B73]">Daily Station Operational Summary</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono">
                    <div>Total Revenue: <span className="font-bold text-[#102A43]">₹2,84,650</span></div>
                    <div>Fuel Litres Sold: <span className="font-bold text-[#003B73]">12,480 L</span></div>
                    <div>Gross Margin: <span className="font-bold text-emerald-700">₹38,420</span></div>
                    <div>Audit Status: <span className="font-bold text-[#F58220]">VERIFIED</span></div>
                  </div>
                </div>
              </div>
            )}

          </main>
        </div>
      )}

      {/* FOOTER */}
      <footer className="bg-[#002D59] text-white border-t border-blue-900 py-10 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <span className="font-black text-xl text-white">
              PUMP<span className="text-[#F58220]">PULSE</span>
            </span>
            <p className="text-xs text-blue-200">Turn Every Drop Into a Better Decision.</p>
          </div>

          <div className="flex items-center space-x-2 text-emerald-400 font-bold text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>STATION ONLINE</span>
          </div>

          <div className="text-xs text-blue-200">
            © {new Date().getFullYear()} PumpPulse Technologies Pvt Ltd. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
