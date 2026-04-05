import { useState, useEffect, useRef, useMemo } from "react";

// ── SEED DATA ────────────────────────────────────────────────────────────────
const SEED = [
  { id: 1,  date: "2026-04-01", desc: "Monthly Salary",    cat: "Salary",        type: "income",  amount: 85000 },
  { id: 2,  date: "2026-04-03", desc: "Grocery Store",     cat: "Food",          type: "expense", amount: 3200  },
  { id: 3,  date: "2026-04-05", desc: "Netflix",           cat: "Entertainment", type: "expense", amount: 649   },
  { id: 4,  date: "2026-04-07", desc: "Uber rides",        cat: "Transport",     type: "expense", amount: 1200  },
  { id: 5,  date: "2026-04-09", desc: "Freelance Project", cat: "Freelance",     type: "income",  amount: 22000 },
  { id: 6,  date: "2026-04-11", desc: "Electricity Bill",  cat: "Utilities",     type: "expense", amount: 2100  },
  { id: 7,  date: "2026-04-12", desc: "Restaurant dinner", cat: "Food",          type: "expense", amount: 1850  },
  { id: 8,  date: "2026-04-14", desc: "Gym membership",    cat: "Health",        type: "expense", amount: 999   },
  { id: 9,  date: "2026-04-16", desc: "Amazon shopping",   cat: "Shopping",      type: "expense", amount: 4500  },
  { id: 10, date: "2026-04-18", desc: "Freelance Design",  cat: "Freelance",     type: "income",  amount: 15000 },
  { id: 11, date: "2026-04-20", desc: "Movie tickets",     cat: "Entertainment", type: "expense", amount: 720   },
  { id: 12, date: "2026-04-22", desc: "Fuel",              cat: "Transport",     type: "expense", amount: 3000  },
  { id: 13, date: "2026-03-01", desc: "Monthly Salary",    cat: "Salary",        type: "income",  amount: 85000 },
  { id: 14, date: "2026-03-05", desc: "Grocery Store",     cat: "Food",          type: "expense", amount: 2900  },
  { id: 15, date: "2026-03-10", desc: "Rent",              cat: "Utilities",     type: "expense", amount: 18000 },
  { id: 16, date: "2026-03-15", desc: "Side project",      cat: "Freelance",     type: "income",  amount: 10000 },
  { id: 17, date: "2026-03-20", desc: "New shoes",         cat: "Shopping",      type: "expense", amount: 5500  },
  { id: 18, date: "2026-03-25", desc: "Medical checkup",   cat: "Health",        type: "expense", amount: 1200  },
  { id: 19, date: "2026-02-01", desc: "Monthly Salary",    cat: "Salary",        type: "income",  amount: 85000 },
  { id: 20, date: "2026-02-08", desc: "Food delivery",     cat: "Food",          type: "expense", amount: 2400  },
];

const STORAGE_KEY = "finflow_v2";
const CAT_COLORS  = ["#6b7fff","#c8f169","#ff6b6b","#ffd166","#06d6a0","#ef476f","#118ab2","#adb5bd"];
const CATS        = ["Food","Transport","Entertainment","Shopping","Utilities","Health","Salary","Freelance","Other"];
const fmt         = (n) => "₹" + Math.abs(n).toLocaleString("en-IN");

function loadFromStorage() {
  try { const s = localStorage.getItem(STORAGE_KEY); return s ? JSON.parse(s) : null; }
  catch { return null; }
}
function saveToStorage(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
}

// ── ICONS ────────────────────────────────────────────────────────────────────
const IconGrid = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 shrink-0">
    <rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/>
    <rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>
  </svg>
);
const IconList = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 shrink-0">
    <path d="M3 12h18M3 6h18M3 18h18"/>
  </svg>
);
const IconChart = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 shrink-0">
    <path d="M21 21H4.6A1.6 1.6 0 0 1 3 19.4V3"/><path d="m7 14 4-4 4 4 4-4"/>
  </svg>
);

const NAV_ITEMS = [
  { id: "dashboard",    label: "Overview",     icon: <IconGrid />  },
  { id: "transactions", label: "Transactions", icon: <IconList />  },
  { id: "insights",     label: "Insights",     icon: <IconChart /> },
];

// ── ALL COMPONENTS OUTSIDE APP ───────────────────────────────────────────────

function NavLink({ item, mobile, active, onClick, surf2, muted }) {
  return (
    <button
      onClick={() => onClick(item.id)}
      className={`transition-all duration-150 ${
        mobile
          ? `flex flex-col items-center gap-1 text-[10px] px-4 py-1 ${active ? "text-[#c8f169]" : muted}`
          : `flex items-center gap-2.5 text-sm font-medium w-full text-left px-6 py-3 border-l-[3px] ${
              active ? `${surf2} border-[#c8f169] text-[#c8f169]` : `border-transparent ${muted}`
            }`
      }`}
    >
      {item.icon}
      {item.label}
    </button>
  );
}

function Toast({ msg }) {
  return (
    <div
      className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl font-semibold text-sm transition-all duration-300"
      style={{ background: "#c8f169", color: "#111", opacity: msg ? 1 : 0, transform: msg ? "translateY(0)" : "translateY(2rem)", pointerEvents: msg ? "auto" : "none" }}
    >
      {msg}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="mb-4">
      <label className="block text-[11px] uppercase tracking-widest mb-1.5 text-[#7a7a8c]">{label}</label>
      {children}
    </div>
  );
}

function Modal({ open, onClose, onSave, editTx, dark }) {
  const [form, setForm] = useState({
    desc: "", amount: "", type: "expense", cat: "Food",
    date: new Date().toISOString().slice(0, 10),
  });

  useEffect(() => {
    if (editTx) {
      setForm({ desc: editTx.desc, amount: String(editTx.amount), type: editTx.type, cat: editTx.cat, date: editTx.date });
    } else {
      setForm({ desc: "", amount: "", type: "expense", cat: "Food", date: new Date().toISOString().slice(0, 10) });
    }
  }, [editTx, open]);

  if (!open) return null;

  const surf  = dark ? "bg-[#19191e]" : "bg-white";
  const surf2 = dark ? "bg-[#222228]" : "bg-[#ebebea]";
  const bord  = dark ? "border-[#2e2e38]" : "border-[#dcdcd6]";
  const txt   = dark ? "text-[#f0f0f4]" : "text-[#111114]";
  const inp   = `w-full px-3 py-2 rounded-lg text-sm border outline-none ${surf2} ${bord} ${txt}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.6)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className={`rounded-2xl p-7 w-96 max-w-[95vw] border ${surf} ${bord}`}>
        <h2 className="text-xl mb-5" style={{ fontFamily: "'DM Serif Display',serif" }}>
          {editTx ? "Edit Transaction" : "Add Transaction"}
        </h2>

        <Field label="Description">
          <input className={inp} type="text" placeholder="e.g. Netflix subscription"
            value={form.desc} onChange={(e) => setForm((f) => ({ ...f, desc: e.target.value }))} />
        </Field>

        <Field label="Amount (₹)">
          <input className={inp} type="number" placeholder="0"
            value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} />
        </Field>

        <Field label="Type">
          <select className={inp} value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </Field>

        <Field label="Category">
          <select className={inp} value={form.cat} onChange={(e) => setForm((f) => ({ ...f, cat: e.target.value }))}>
            {CATS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>

        <Field label="Date">
          <input className={inp} type="date" value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
        </Field>

        <div className="flex gap-3 mt-5">
          <button onClick={onClose} className={`flex-1 py-2.5 rounded-lg font-semibold text-sm border ${surf2} ${bord} ${txt}`}>
            Cancel
          </button>
          <button onClick={() => onSave(form)} className="flex-1 py-2.5 rounded-lg font-semibold text-sm" style={{ background: "#c8f169", color: "#111" }}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function TrendChart({ transactions, dark }) {
  const ref      = useRef(null);
  const instance = useRef(null);
  useEffect(() => {
    if (!ref.current || !window.Chart) return;
    const months = [], balances = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(); d.setMonth(d.getMonth() - i);
      const key = d.toISOString().slice(0, 7);
      months.push(d.toLocaleString("default", { month: "short" }));
      const tx = transactions.filter((t) => t.date.startsWith(key));
      balances.push(tx.reduce((s, t) => s + (t.type === "income" ? t.amount : -t.amount), 0));
    }
    const gc = dark ? "#2e2e38" : "#dcdcd6";
    const tc = dark ? "#7a7a8c" : "#666670";
    if (instance.current) instance.current.destroy();
    instance.current = new window.Chart(ref.current, {
      type: "line",
      data: { labels: months, datasets: [{ label: "Net Flow", data: balances, borderColor: "#c8f169", backgroundColor: "rgba(200,241,105,.1)", tension: 0.4, fill: true, pointRadius: 4, pointBackgroundColor: "#c8f169" }] },
      options: { responsive: true, maintainAspectRatio: true, plugins: { legend: { display: false } }, scales: { x: { grid: { color: gc }, ticks: { color: tc } }, y: { grid: { color: gc }, ticks: { color: tc, callback: (v) => "₹" + v.toLocaleString("en-IN") } } } },
    });
    return () => { if (instance.current) instance.current.destroy(); };
  }, [transactions, dark]);
  return <canvas ref={ref} style={{ maxHeight: 220 }} />;
}

function CatChart({ transactions, dark }) {
  const ref      = useRef(null);
  const instance = useRef(null);
  useEffect(() => {
    if (!ref.current || !window.Chart) return;
    const byCat = {};
    transactions.filter((t) => t.type === "expense").forEach((t) => { byCat[t.cat] = (byCat[t.cat] || 0) + t.amount; });
    const cats = Object.keys(byCat), vals = cats.map((c) => byCat[c]);
    if (instance.current) instance.current.destroy();
    instance.current = new window.Chart(ref.current, {
      type: "doughnut",
      data: { labels: cats, datasets: [{ data: vals, backgroundColor: CAT_COLORS, borderWidth: 2, borderColor: dark ? "#19191e" : "#fff" }] },
      options: { responsive: true, maintainAspectRatio: true, plugins: { legend: { position: "bottom", labels: { color: dark ? "#7a7a8c" : "#666670", boxWidth: 12, font: { size: 12 } } } } },
    });
    return () => { if (instance.current) instance.current.destroy(); };
  }, [transactions, dark]);
  return <canvas ref={ref} style={{ maxHeight: 220 }} />;
}

function SummaryCard({ label, value, sub, accentColor, dark }) {
  return (
    <div className={`relative rounded-2xl p-5 border overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 cursor-default ${dark ? "bg-[#19191e] border-[#2e2e38]" : "bg-white border-[#dcdcd6]"}`}>
      <div className="absolute top-0 right-0 w-20 h-20 rounded-bl-full opacity-15" style={{ background: accentColor }} />
      <div className="text-[11px] uppercase tracking-widest mb-2 text-[#7a7a8c]">{label}</div>
      <div className="text-3xl" style={{ fontFamily: "'DM Serif Display',serif", color: accentColor }}>{value}</div>
      {sub && <div className="text-xs mt-1.5 text-[#7a7a8c]">{sub}</div>}
    </div>
  );
}

// ── APP ───────────────────────────────────────────────────────────────────────
export default function App() {
  const saved = loadFromStorage();
  const [transactions, setTransactions] = useState(saved?.transactions ?? SEED);
  const [role,         setRoleState]    = useState(saved?.role ?? "viewer");
  const [dark,         setDark]         = useState(saved?.theme !== "light");
  const [section,      setSection]      = useState("dashboard");
  const [search,       setSearch]       = useState("");
  const [filterType,   setFilterType]   = useState("");
  const [filterCat,    setFilterCat]    = useState("");
  const [sortBy,       setSortBy]       = useState("date-desc");
  const [modal,        setModal]        = useState(false);
  const [editTx,       setEditTx]       = useState(null);
  const [toast,        setToast]        = useState("");
  const [chartReady,   setChartReady]   = useState(!!window.Chart);

  useEffect(() => {
    if (window.Chart) { setChartReady(true); return; }
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.0/chart.umd.min.js";
    s.onload = () => setChartReady(true);
    document.head.appendChild(s);
  }, []);

  useEffect(() => {
    if (document.getElementById("finflow-fonts")) return;
    const l = document.createElement("link");
    l.id = "finflow-fonts"; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap";
    document.head.appendChild(l);
  }, []);

  useEffect(() => { saveToStorage({ transactions, role, theme: dark ? "dark" : "light" }); }, [transactions, role, dark]);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 2600); };
  const setRole   = (r)   => { setRoleState(r); showToast(`Role: ${r === "admin" ? "Admin" : "Viewer"}`); };

  const now         = new Date();
  const thisM       = now.toISOString().slice(0, 7);
  const lastM       = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().slice(0, 7);
  const monthTx     = transactions.filter((t) => t.date.startsWith(thisM));
  const income      = monthTx.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expense     = monthTx.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const allInc      = transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const allExp      = transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance     = allInc - allExp;
  const categories  = useMemo(() => [...new Set(transactions.map((t) => t.cat))].sort(), [transactions]);

  const filteredTx = useMemo(() => {
    let tx = [...transactions];
    if (search)     tx = tx.filter((t) => t.desc.toLowerCase().includes(search.toLowerCase()) || t.cat.toLowerCase().includes(search.toLowerCase()));
    if (filterType) tx = tx.filter((t) => t.type === filterType);
    if (filterCat)  tx = tx.filter((t) => t.cat === filterCat);
    tx.sort((a, b) => {
      if (sortBy === "date-desc")   return b.date.localeCompare(a.date);
      if (sortBy === "date-asc")    return a.date.localeCompare(b.date);
      if (sortBy === "amount-desc") return b.amount - a.amount;
      return a.amount - b.amount;
    });
    return tx;
  }, [transactions, search, filterType, filterCat, sortBy]);

  const byCat       = {};
  transactions.filter((t) => t.type === "expense").forEach((t) => { byCat[t.cat] = (byCat[t.cat] || 0) + t.amount; });
  const topCats     = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  const topCat      = topCats[0];
  const thisExp     = transactions.filter((t) => t.type === "expense" && t.date.startsWith(thisM)).reduce((s, t) => s + t.amount, 0);
  const lastExp     = transactions.filter((t) => t.type === "expense" && t.date.startsWith(lastM)).reduce((s, t) => s + t.amount, 0);
  const momDiff     = lastExp ? ((thisExp - lastExp) / lastExp * 100).toFixed(1) : 0;
  const savingsRate = allInc ? ((allInc - allExp) / allInc * 100).toFixed(1) : 0;
  const maxCat      = topCats[0]?.[1] || 1;

  const saveTransaction = (form) => {
    const amount = parseFloat(form.amount);
    if (!form.desc.trim() || !amount || !form.date) { showToast("Fill all fields"); return; }
    if (editTx) {
      setTransactions((tx) => tx.map((t) => (t.id === editTx.id ? { ...t, ...form, amount } : t)));
      showToast("Updated!");
    } else {
      const newId = Math.max(0, ...transactions.map((t) => t.id)) + 1;
      setTransactions((tx) => [{ id: newId, ...form, amount }, ...tx]);
      showToast("Added!");
    }
    setModal(false); setEditTx(null);
  };

  const deleteTx = (id) => {
    if (!window.confirm("Delete this transaction?")) return;
    setTransactions((tx) => tx.filter((t) => t.id !== id));
    showToast("Deleted");
  };

  const exportCSV = () => {
    const rows = [["Date","Description","Category","Type","Amount"], ...transactions.map((t) => [t.date, t.desc, t.cat, t.type, t.amount])];
    const csv  = rows.map((r) => r.join(",")).join("\n");
    const a    = document.createElement("a");
    a.href     = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
    a.download = "finflow.csv"; a.click();
    showToast("Exported CSV!");
  };

  const surf   = dark ? "bg-[#19191e]" : "bg-white";
  const surf2  = dark ? "bg-[#222228]" : "bg-[#ebebea]";
  const bord   = dark ? "border-[#2e2e38]" : "border-[#dcdcd6]";
  const txt    = dark ? "text-[#f0f0f4]" : "text-[#111114]";
  const muted  = dark ? "text-[#7a7a8c]" : "text-[#666670]";
  const inpCls = `px-3 py-2 rounded-lg text-sm border outline-none ${surf} ${bord} ${txt}`;

  return (
    <div className={`flex min-h-screen ${dark ? "bg-[#0f0f11] text-[#f0f0f4]" : "bg-[#f5f5f0] text-[#111114]"}`} style={{ fontFamily: "'DM Sans', sans-serif" }}>

      {/* SIDEBAR */}
      <aside className={`hidden md:flex flex-col w-[220px] shrink-0 ${surf} border-r ${bord} sticky top-0 h-screen py-6`}>
        <div className="px-6 pb-7 text-[22px] tracking-tight" style={{ fontFamily: "'DM Serif Display',serif", color: "#c8f169" }}>
          Fin<span className={txt}>Flow</span>
        </div>
        <nav className="flex flex-col">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.id} item={item} mobile={false} active={section === item.id} onClick={setSection} surf2={surf2} muted={muted} />
          ))}
        </nav>
        <div className={`mt-auto mx-4 pt-4 border-t ${bord}`}>
          <div className={`text-[11px] uppercase tracking-widest mb-1.5 ${muted}`}>Role</div>
          <select value={role} onChange={(e) => setRole(e.target.value)} className={`w-full px-2.5 py-2 rounded-lg text-sm border cursor-pointer ${surf2} ${bord} ${txt}`}>
            <option value="viewer">👁 Viewer</option>
            <option value="admin">⚙ Admin</option>
          </select>
        </div>
      </aside>

      {/* MAIN */}
      <div className="flex flex-col flex-1 min-w-0">

        {/* Topbar */}
        <div className={`sticky top-0 z-10 flex items-center justify-between px-6 md:px-7 py-4 ${surf} border-b ${bord}`}>
          <h1 className="text-xl" style={{ fontFamily: "'DM Serif Display',serif" }}>
            {NAV_ITEMS.find((n) => n.id === section)?.label}
          </h1>
          <div className="flex items-center gap-2 md:gap-3">
            <button onClick={exportCSV} className={`px-3 md:px-4 py-1.5 rounded-lg text-sm border ${surf2} ${bord} ${txt} hover:border-[#c8f169] hover:text-[#c8f169] transition-colors`}>⬇ Export</button>
            <button onClick={() => setDark((d) => !d)} className={`px-3 md:px-4 py-1.5 rounded-lg text-sm border ${surf2} ${bord} ${txt} hover:border-[#c8f169] hover:text-[#c8f169] transition-colors`}>{dark ? "☀ Light" : "☾ Dark"}</button>
          </div>
        </div>

        <div className="p-5 md:p-7 flex-1">

          {/* OVERVIEW */}
          {section === "dashboard" && (
            <div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <SummaryCard label="Total Balance"  value={fmt(balance)} sub={balance >= 0 ? "Overall surplus" : "Overall deficit"} accentColor="#c8f169" dark={dark} />
                <SummaryCard label="Total Income"   value={fmt(income)}  sub="This month" accentColor="#c8f169" dark={dark} />
                <SummaryCard label="Total Expenses" value={fmt(expense)} sub="This month" accentColor="#ff6b6b" dark={dark} />
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-4">
                <div className={`rounded-2xl p-5 border ${surf} ${bord}`}>
                  <div className="text-sm font-semibold mb-4">Balance Trend (6 months)</div>
                  {chartReady ? <TrendChart transactions={transactions} dark={dark} /> : <div className={`h-40 flex items-center justify-center text-sm ${muted}`}>Loading…</div>}
                </div>
                <div className={`rounded-2xl p-5 border ${surf} ${bord}`}>
                  <div className="text-sm font-semibold mb-4">Spending by Category</div>
                  {chartReady ? <CatChart transactions={transactions} dark={dark} /> : <div className={`h-40 flex items-center justify-center text-sm ${muted}`}>Loading…</div>}
                </div>
              </div>
            </div>
          )}

          {/* TRANSACTIONS */}
          {section === "transactions" && (
            <div>
              <div className="flex flex-wrap gap-2 mb-4 items-center">
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search transactions…" className={`${inpCls} flex-1 min-w-36`} />
                <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className={inpCls}>
                  <option value="">All types</option>
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
                <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)} className={inpCls}>
                  <option value="">All categories</option>
                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className={inpCls}>
                  <option value="date-desc">Date ↓</option>
                  <option value="date-asc">Date ↑</option>
                  <option value="amount-desc">Amount ↓</option>
                  <option value="amount-asc">Amount ↑</option>
                </select>
                {role === "admin" && (
                  <button onClick={() => { setEditTx(null); setModal(true); }} className="ml-auto px-4 py-2 rounded-lg text-sm font-bold" style={{ background: "#c8f169", color: "#111" }}>
                    + Add
                  </button>
                )}
              </div>

              <div className={`rounded-2xl border overflow-hidden ${surf} ${bord}`}>
                {filteredTx.length === 0 ? (
                  <div className={`text-center py-16 text-sm ${muted}`}>No transactions found</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className={`border-b ${bord}`}>
                          {["Date","Description","Category","Type","Amount",...(role==="admin"?[""]:[])]
                            .map((h) => <th key={h} className={`text-left px-4 py-3 text-[11px] uppercase tracking-widest font-medium ${muted} ${h==="Amount"?"text-right":""}`}>{h}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {filteredTx.map((t) => (
                          <tr key={t.id} className={`border-b last:border-0 ${bord} transition-colors`}>
                            <td className="px-4 py-3 whitespace-nowrap">{new Date(t.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</td>
                            <td className="px-4 py-3">{t.desc}</td>
                            <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-md text-xs ${surf2} ${muted}`}>{t.cat}</span></td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide ${t.type==="income"?"bg-[#c8f169]/15 text-[#c8f169]":"bg-[#ff6b6b]/15 text-[#ff6b6b]"}`}>{t.type}</span>
                            </td>
                            <td className={`px-4 py-3 text-right font-semibold ${t.type==="income"?"text-[#c8f169]":"text-[#ff6b6b]"}`}>
                              {t.type==="income"?"+":"-"}{fmt(t.amount)}
                            </td>
                            {role==="admin" && (
                              <td className="px-4 py-3">
                                <div className="flex gap-2">
                                  <button onClick={() => { setEditTx(t); setModal(true); }} className={`text-xs px-2.5 py-1 rounded border ${bord} ${muted} hover:border-[#c8f169] hover:text-[#c8f169] transition-colors`}>Edit</button>
                                  <button onClick={() => deleteTx(t.id)} className={`text-xs px-2.5 py-1 rounded border ${bord} ${muted} hover:border-[#ff6b6b] hover:text-[#ff6b6b] transition-colors`}>Del</button>
                                </div>
                              </td>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* INSIGHTS */}
          {section === "insights" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={`rounded-2xl p-5 border ${surf} ${bord}`}>
                <h3 className={`text-[11px] uppercase tracking-widest mb-4 ${muted}`}>Highest Spending Category</h3>
                {topCat ? (<><div className="text-3xl mb-1" style={{ fontFamily: "'DM Serif Display',serif" }}>{topCat[0]}</div><div className={`text-sm ${muted}`}>{fmt(topCat[1])} total spent</div></>) : <div className={`text-sm ${muted}`}>No data yet</div>}
              </div>
              <div className={`rounded-2xl p-5 border ${surf} ${bord}`}>
                <h3 className={`text-[11px] uppercase tracking-widest mb-4 ${muted}`}>Month-on-Month Expenses</h3>
                <div className={`text-3xl mb-1 ${Number(momDiff) > 0 ? "text-[#ff6b6b]" : "text-[#c8f169]"}`} style={{ fontFamily: "'DM Serif Display',serif" }}>
                  {Number(momDiff) > 0 ? "▲" : "▼"} {Math.abs(momDiff)}%
                </div>
                <div className={`text-sm ${muted}`}>vs last month ({fmt(lastExp)})</div>
              </div>
              <div className={`rounded-2xl p-5 border ${surf} ${bord}`}>
                <h3 className={`text-[11px] uppercase tracking-widest mb-4 ${muted}`}>Overall Savings Rate</h3>
                <div className="text-3xl mb-1 text-[#c8f169]" style={{ fontFamily: "'DM Serif Display',serif" }}>{savingsRate}%</div>
                <div className={`text-sm ${muted}`}>Of total income saved</div>
              </div>
              <div className={`rounded-2xl p-5 border ${surf} ${bord}`}>
                <h3 className={`text-[11px] uppercase tracking-widest mb-4 ${muted}`}>Spending Breakdown</h3>
                {topCats.length === 0 ? <div className={`text-sm ${muted}`}>No data</div>
                  : topCats.slice(0, 5).map(([cat, amt]) => (
                    <div key={cat} className="flex items-center gap-3 mb-3">
                      <span className={`w-24 text-sm ${muted} truncate`}>{cat}</span>
                      <div className={`flex-1 h-2 rounded-full ${surf2} overflow-hidden`}>
                        <div className="h-full rounded-full bg-[#6b7fff] transition-all duration-500" style={{ width: `${(amt / maxCat * 100).toFixed(1)}%` }} />
                      </div>
                      <span className="text-sm font-semibold w-20 text-right">{fmt(amt)}</span>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>

        {/* MOBILE NAV */}
        <nav className={`md:hidden flex justify-around ${surf} border-t ${bord} py-2 sticky bottom-0 z-10`}>
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.id} item={item} mobile={true} active={section === item.id} onClick={setSection} surf2={surf2} muted={muted} />
          ))}
        </nav>
      </div>

      <Modal open={modal} onClose={() => { setModal(false); setEditTx(null); }} onSave={saveTransaction} editTx={editTx} dark={dark} />
      <Toast msg={toast} />
    </div>
  );
}
