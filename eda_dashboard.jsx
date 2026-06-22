import { useState, useMemo, useEffect } from "react";
import { ScatterChart, Scatter, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from "recharts";

// ─── Dataset: E-Commerce Customer Dataset ───────────────────────────────────
const RAW_DATA = [
  { id:1, age:23, gender:"F", region:"North", income:34000, purchases:5,  spend:320,  tenure:1, satisfaction:4, churned:0 },
  { id:2, age:45, gender:"M", region:"South", income:72000, purchases:18, spend:2100, tenure:6, satisfaction:3, churned:0 },
  { id:3, age:31, gender:"F", region:"East",  income:51000, purchases:9,  spend:870,  tenure:3, satisfaction:5, churned:0 },
  { id:4, age:52, gender:"M", region:"West",  income:89000, purchases:22, spend:3400, tenure:8, satisfaction:2, churned:1 },
  { id:5, age:28, gender:"F", region:"North", income:41000, purchases:7,  spend:560,  tenure:2, satisfaction:4, churned:0 },
  { id:6, age:39, gender:"M", region:"East",  income:63000, purchases:14, spend:1650, tenure:5, satisfaction:3, churned:0 },
  { id:7, age:61, gender:"F", region:"South", income:95000, purchases:26, spend:4200, tenure:10,satisfaction:2, churned:1 },
  { id:8, age:34, gender:"M", region:"West",  income:58000, purchases:11, spend:1100, tenure:4, satisfaction:4, churned:0 },
  { id:9, age:27, gender:"F", region:"North", income:37000, purchases:6,  spend:430,  tenure:1, satisfaction:5, churned:0 },
  { id:10,age:48, gender:"M", region:"South", income:77000, purchases:20, spend:2800, tenure:7, satisfaction:3, churned:1 },
  { id:11,age:33, gender:"F", region:"East",  income:49000, purchases:8,  spend:720,  tenure:3, satisfaction:4, churned:0 },
  { id:12,age:55, gender:"M", region:"West",  income:91000, purchases:24, spend:3900, tenure:9, satisfaction:2, churned:1 },
  { id:13,age:26, gender:"F", region:"North", income:32000, purchases:4,  spend:280,  tenure:1, satisfaction:5, churned:0 },
  { id:14,age:42, gender:"M", region:"South", income:68000, purchases:16, spend:1900, tenure:6, satisfaction:3, churned:0 },
  { id:15,age:37, gender:"F", region:"East",  income:55000, purchases:10, spend:950,  tenure:4, satisfaction:4, churned:0 },
  { id:16,age:58, gender:"M", region:"West",  income:84000, purchases:21, spend:3100, tenure:8, satisfaction:2, churned:1 },
  { id:17,age:29, gender:"F", region:"North", income:39000, purchases:6,  spend:510,  tenure:2, satisfaction:5, churned:0 },
  { id:18,age:46, gender:"M", region:"East",  income:74000, purchases:17, spend:2250, tenure:6, satisfaction:3, churned:0 },
  { id:19,age:63, gender:"F", region:"South", income:98000, purchases:28, spend:4600, tenure:11,satisfaction:1, churned:1 },
  { id:20,age:35, gender:"M", region:"West",  income:61000, purchases:12, spend:1300, tenure:4, satisfaction:4, churned:0 },
  { id:21,age:24, gender:"F", region:"North", income:33000, purchases:4,  spend:300,  tenure:1, satisfaction:4, churned:0 },
  { id:22,age:50, gender:"M", region:"South", income:80000, purchases:19, spend:2600, tenure:7, satisfaction:3, churned:1 },
  { id:23,age:32, gender:"F", region:"East",  income:47000, purchases:8,  spend:690,  tenure:3, satisfaction:5, churned:0 },
  { id:24,age:57, gender:"M", region:"West",  income:87000, purchases:23, spend:3700, tenure:9, satisfaction:2, churned:1 },
  { id:25,age:25, gender:"F", region:"North", income:35000, purchases:5,  spend:380,  tenure:2, satisfaction:5, churned:0 },
  { id:26,age:44, gender:"M", region:"South", income:70000, purchases:15, spend:1800, tenure:6, satisfaction:3, churned:0 },
  { id:27,age:38, gender:"F", region:"East",  income:53000, purchases:9,  spend:830,  tenure:3, satisfaction:4, churned:0 },
  { id:28,age:60, gender:"M", region:"West",  income:93000, purchases:25, spend:4100, tenure:10,satisfaction:2, churned:1 },
  { id:29,age:30, gender:"F", region:"North", income:40000, purchases:7,  spend:590,  tenure:2, satisfaction:4, churned:0 },
  { id:30,age:47, gender:"M", region:"East",  income:76000, purchases:18, spend:2400, tenure:7, satisfaction:3, churned:0 },
];

// ─── Color System ─────────────────────────────────────────────────────────
const PALETTE = {
  primary: "#6366f1",
  secondary: "#8b5cf6",
  accent: "#06b6d4",
  success: "#10b981",
  warning: "#f59e0b",
  danger: "#ef4444",
  muted: "#94a3b8",
  bg: "#0f172a",
  card: "#1e293b",
  border: "#334155",
  text: "#f1f5f9",
  subtext: "#94a3b8",
};

const REGION_COLORS = { North: "#6366f1", South: "#f59e0b", East: "#10b981", West: "#ef4444" };
const GENDER_COLORS = { F: "#ec4899", M: "#6366f1" };

// ─── Stats Helpers ────────────────────────────────────────────────────────
function mean(arr) { return arr.reduce((a, b) => a + b, 0) / arr.length; }
function median(arr) {
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 === 0 ? (s[m - 1] + s[m]) / 2 : s[m];
}
function stddev(arr) {
  const m = mean(arr);
  return Math.sqrt(arr.reduce((a, b) => a + (b - m) ** 2, 0) / arr.length);
}
function correlation(xs, ys) {
  const mx = mean(xs), my = mean(ys);
  const num = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0);
  const den = Math.sqrt(xs.reduce((a, x) => a + (x - mx) ** 2, 0) * ys.reduce((a, y) => a + (y - my) ** 2, 0));
  return den === 0 ? 0 : num / den;
}

// ─── Sub-components ──────────────────────────────────────────────────────
const Card = ({ children, style = {} }) => (
  <div style={{ background: PALETTE.card, border: `1px solid ${PALETTE.border}`, borderRadius: 12, padding: "20px 24px", ...style }}>
    {children}
  </div>
);

const StatBadge = ({ label, value, color }) => (
  <div style={{ textAlign: "center" }}>
    <div style={{ fontSize: 22, fontWeight: 700, color: color || PALETTE.primary }}>{value}</div>
    <div style={{ fontSize: 11, color: PALETTE.subtext, marginTop: 2, textTransform: "uppercase", letterSpacing: 1 }}>{label}</div>
  </div>
);

const SectionHeader = ({ title, subtitle }) => (
  <div style={{ marginBottom: 20 }}>
    <h2 style={{ fontSize: 18, fontWeight: 700, color: PALETTE.text, margin: 0 }}>{title}</h2>
    {subtitle && <p style={{ fontSize: 13, color: PALETTE.subtext, margin: "4px 0 0" }}>{subtitle}</p>}
  </div>
);

const CorrBadge = ({ r }) => {
  const abs = Math.abs(r);
  const color = abs > 0.7 ? PALETTE.success : abs > 0.4 ? PALETTE.warning : PALETTE.muted;
  const label = abs > 0.7 ? "Strong" : abs > 0.4 ? "Moderate" : "Weak";
  return (
    <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 20, background: color + "22", color, fontWeight: 600 }}>
      {label} {r > 0 ? "+" : "−"}
    </span>
  );
};

// ─── AI Insights Panel ────────────────────────────────────────────────────
function AIInsightsPanel({ data }) {
  const [insights, setInsights] = useState("");
  const [loading, setLoading] = useState(false);
  const [asked, setAsked] = useState(false);

  const summary = useMemo(() => {
    const nums = ["age", "income", "purchases", "spend", "tenure", "satisfaction"];
    return nums.map(k => {
      const vals = data.map(r => r[k]);
      return `${k}: mean=${mean(vals).toFixed(1)}, median=${median(vals).toFixed(1)}, std=${stddev(vals).toFixed(1)}`;
    }).join("; ");
  }, [data]);

  const correlations = useMemo(() => {
    const pairs = [["spend","income"],["spend","purchases"],["satisfaction","churned"],["tenure","spend"],["age","income"]];
    return pairs.map(([a,b]) => {
      const r = correlation(data.map(r=>r[a]), data.map(r=>r[b]));
      return `${a}↔${b}: r=${r.toFixed(2)}`;
    }).join("; ");
  }, [data]);

  async function generateInsights() {
    setLoading(true);
    setAsked(true);
    try {
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `You are a senior data analyst. Given this e-commerce customer dataset summary (30 records), provide 5 sharp, actionable business insights. Be specific with numbers.

STATISTICAL SUMMARY: ${summary}
CORRELATIONS: ${correlations}
CHURN RATE: ${(data.filter(r=>r.churned).length/data.length*100).toFixed(0)}%
GENDER SPLIT: ${data.filter(r=>r.gender==="F").length} F / ${data.filter(r=>r.gender==="M").length} M
REGIONS: ${[...new Set(data.map(r=>r.region))].map(reg=>`${reg}(${data.filter(r=>r.region===reg).length})`).join(", ")}

Format as a numbered list with an emoji for each insight. Be concise (2-3 sentences each). End with 1 key recommendation.`
          }]
        })
      });
      const json = await resp.json();
      setInsights(json.content?.[0]?.text || "No insights returned.");
    } catch (e) {
      setInsights("⚠️ Could not connect to AI. " + e.message);
    }
    setLoading(false);
  }

  return (
    <Card style={{ gridColumn: "1 / -1" }}>
      <SectionHeader title="🤖 AI-Powered Insights" subtitle="Automated pattern analysis powered by Claude" />
      {!asked ? (
        <div style={{ textAlign: "center", padding: "32px 0" }}>
          <p style={{ color: PALETTE.subtext, marginBottom: 20, fontSize: 14 }}>
            Let Claude analyze the statistical patterns and correlations to surface actionable business insights.
          </p>
          <button
            onClick={generateInsights}
            style={{
              background: `linear-gradient(135deg, ${PALETTE.primary}, ${PALETTE.secondary})`,
              color: "#fff", border: "none", borderRadius: 10, padding: "12px 32px",
              fontSize: 15, fontWeight: 700, cursor: "pointer", letterSpacing: 0.5
            }}
          >
            ✨ Generate AI Insights
          </button>
        </div>
      ) : loading ? (
        <div style={{ textAlign: "center", padding: "40px 0" }}>
          <div style={{ display: "inline-block", width: 36, height: 36, border: `3px solid ${PALETTE.border}`, borderTop: `3px solid ${PALETTE.primary}`, borderRadius: "50%", animation: "spin 1s linear infinite" }} />
          <p style={{ color: PALETTE.subtext, marginTop: 16 }}>Claude is analyzing the dataset…</p>
        </div>
      ) : (
        <div style={{ background: PALETTE.bg, borderRadius: 10, padding: "20px 24px", lineHeight: 1.8 }}>
          <pre style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", fontSize: 14, color: PALETTE.text, margin: 0 }}>{insights}</pre>
          <button onClick={generateInsights} style={{ marginTop: 16, background: "transparent", border: `1px solid ${PALETTE.border}`, color: PALETTE.subtext, borderRadius: 8, padding: "6px 18px", cursor: "pointer", fontSize: 13 }}>
            ↺ Regenerate
          </button>
        </div>
      )}
    </Card>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────
export default function EDADashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [filterRegion, setFilterRegion] = useState("All");

  const data = useMemo(() => filterRegion === "All" ? RAW_DATA : RAW_DATA.filter(r => r.region === filterRegion), [filterRegion]);

  // Statistical summaries
  const stats = useMemo(() => {
    const numCols = ["age", "income", "purchases", "spend", "tenure", "satisfaction"];
    return numCols.map(k => {
      const vals = data.map(r => r[k]);
      return { col: k, mean: mean(vals).toFixed(1), median: median(vals).toFixed(1), std: stddev(vals).toFixed(1), min: Math.min(...vals), max: Math.max(...vals) };
    });
  }, [data]);

  // Correlation matrix
  const corrPairs = useMemo(() => {
    const cols = ["age", "income", "purchases", "spend", "tenure", "satisfaction", "churned"];
    const pairs = [];
    for (let i = 0; i < cols.length; i++)
      for (let j = i + 1; j < cols.length; j++) {
        const r = correlation(data.map(d => d[cols[i]]), data.map(d => d[cols[j]]));
        pairs.push({ a: cols[i], b: cols[j], r: +r.toFixed(3) });
      }
    return pairs.sort((a, b) => Math.abs(b.r) - Math.abs(a.r));
  }, [data]);

  // Region aggregation
  const regionData = useMemo(() => {
    return ["North", "South", "East", "West"].map(reg => {
      const sub = data.filter(r => r.region === reg);
      if (!sub.length) return null;
      return { region: reg, count: sub.length, avgSpend: Math.round(mean(sub.map(r => r.spend))), churnRate: +(sub.filter(r => r.churned).length / sub.length * 100).toFixed(0), avgSatisfaction: +mean(sub.map(r => r.satisfaction)).toFixed(1) };
    }).filter(Boolean);
  }, [data]);

  // Age bins
  const ageBins = useMemo(() => {
    const bins = [{ label: "20–29", min: 20, max: 30 }, { label: "30–39", min: 30, max: 40 }, { label: "40–49", min: 40, max: 50 }, { label: "50–59", min: 50, max: 60 }, { label: "60+", min: 60, max: 100 }];
    return bins.map(b => ({ ...b, count: data.filter(r => r.age >= b.min && r.age < b.max).length, avgSpend: Math.round(mean((data.filter(r => r.age >= b.min && r.age < b.max).map(r => r.spend)).length ? data.filter(r => r.age >= b.min && r.age < b.max).map(r => r.spend) : [0])) }));
  }, [data]);

  // Gender pie
  const genderData = useMemo(() => {
    const f = data.filter(r => r.gender === "F").length;
    const m = data.length - f;
    return [{ name: "Female", value: f }, { name: "Male", value: m }];
  }, [data]);

  // Scatter income vs spend
  const scatterData = useMemo(() => data.map(r => ({ x: r.income, y: r.spend, gender: r.gender, region: r.region })), [data]);

  const tabs = ["overview", "distributions", "correlations", "insights"];

  const globalStats = useMemo(() => ({
    records: data.length,
    churnRate: (data.filter(r => r.churned).length / data.length * 100).toFixed(0),
    avgSpend: Math.round(mean(data.map(r => r.spend))),
    avgSatisfaction: mean(data.map(r => r.satisfaction)).toFixed(1),
  }), [data]);

  return (
    <div style={{ background: PALETTE.bg, minHeight: "100vh", color: PALETTE.text, fontFamily: "'Inter', 'Segoe UI', sans-serif", padding: "0 0 60px" }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } * { box-sizing: border-box; } ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #1e293b; } ::-webkit-scrollbar-thumb { background: #475569; border-radius: 3px; }`}</style>

      {/* Header */}
      <div style={{ background: `linear-gradient(135deg, #1e293b 0%, #0f172a 100%)`, borderBottom: `1px solid ${PALETTE.border}`, padding: "28px 32px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
            <div>
              <div style={{ fontSize: 11, color: PALETTE.primary, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", marginBottom: 6 }}>Exploratory Data Analysis</div>
              <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800, background: `linear-gradient(90deg, ${PALETTE.text}, ${PALETTE.muted})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>E-Commerce Customer Dataset</h1>
              <p style={{ margin: "6px 0 0", color: PALETTE.subtext, fontSize: 14 }}>30 records · 10 variables · Demographics, Behavior & Churn</p>
            </div>
            <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
              <label style={{ color: PALETTE.subtext, fontSize: 13 }}>Filter Region:</label>
              <select value={filterRegion} onChange={e => setFilterRegion(e.target.value)}
                style={{ background: PALETTE.card, border: `1px solid ${PALETTE.border}`, color: PALETTE.text, borderRadius: 8, padding: "6px 12px", fontSize: 13, cursor: "pointer" }}>
                {["All", "North", "South", "East", "West"].map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
          </div>

          {/* KPI Strip */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginTop: 24 }}>
            {[
              { label: "Total Records", value: globalStats.records, color: PALETTE.accent },
              { label: "Churn Rate", value: globalStats.churnRate + "%", color: PALETTE.danger },
              { label: "Avg. Spend", value: "₹" + globalStats.avgSpend.toLocaleString(), color: PALETTE.success },
              { label: "Avg. Satisfaction", value: globalStats.avgSatisfaction + " / 5", color: PALETTE.warning },
            ].map(k => (
              <div key={k.label} style={{ background: PALETTE.card, border: `1px solid ${PALETTE.border}`, borderRadius: 10, padding: "16px 20px" }}>
                <StatBadge {...k} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ borderBottom: `1px solid ${PALETTE.border}`, padding: "0 32px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", gap: 0 }}>
          {tabs.map(t => (
            <button key={t} onClick={() => setActiveTab(t)}
              style={{
                background: "transparent", border: "none", color: activeTab === t ? PALETTE.primary : PALETTE.subtext,
                fontWeight: activeTab === t ? 700 : 400, fontSize: 14, padding: "14px 20px", cursor: "pointer",
                borderBottom: activeTab === t ? `2px solid ${PALETTE.primary}` : "2px solid transparent",
                textTransform: "capitalize", transition: "all 0.2s"
              }}>
              {t === "overview" ? "📊 Overview" : t === "distributions" ? "📈 Distributions" : t === "correlations" ? "🔗 Correlations" : "🤖 AI Insights"}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 1100, margin: "32px auto", padding: "0 32px" }}>

        {/* OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div style={{ display: "grid", gap: 24 }}>
            {/* Stat Table */}
            <Card>
              <SectionHeader title="Statistical Summary" subtitle="Key descriptive statistics for all numeric variables" />
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                  <thead>
                    <tr style={{ borderBottom: `1px solid ${PALETTE.border}` }}>
                      {["Variable", "Mean", "Median", "Std Dev", "Min", "Max"].map(h => (
                        <th key={h} style={{ textAlign: "left", padding: "8px 16px 10px", color: PALETTE.subtext, fontWeight: 600, fontSize: 11, textTransform: "uppercase", letterSpacing: 1 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {stats.map((s, i) => (
                      <tr key={s.col} style={{ background: i % 2 === 0 ? "transparent" : PALETTE.bg + "88", borderBottom: `1px solid ${PALETTE.border}44` }}>
                        <td style={{ padding: "10px 16px", fontWeight: 700, color: PALETTE.primary, textTransform: "capitalize" }}>{s.col}</td>
                        <td style={{ padding: "10px 16px", color: PALETTE.text }}>{s.mean}</td>
                        <td style={{ padding: "10px 16px", color: PALETTE.text }}>{s.median}</td>
                        <td style={{ padding: "10px 16px", color: PALETTE.subtext }}>{s.std}</td>
                        <td style={{ padding: "10px 16px", color: PALETTE.muted }}>{s.min}</td>
                        <td style={{ padding: "10px 16px", color: PALETTE.muted }}>{s.max}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Region Performance + Gender */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
              <Card>
                <SectionHeader title="Region Performance" subtitle="Avg. spend & churn by region" />
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={regionData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.border} />
                    <XAxis dataKey="region" stroke={PALETTE.muted} tick={{ fontSize: 12 }} />
                    <YAxis stroke={PALETTE.muted} tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: PALETTE.card, border: `1px solid ${PALETTE.border}`, borderRadius: 8, color: PALETTE.text }} />
                    <Bar dataKey="avgSpend" name="Avg Spend" radius={[4, 4, 0, 0]}>
                      {regionData.map(r => <Cell key={r.region} fill={REGION_COLORS[r.region]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Card>
              <Card>
                <SectionHeader title="Gender Distribution" subtitle="Customer split by gender" />
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={genderData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                      <Cell fill={GENDER_COLORS.F} />
                      <Cell fill={GENDER_COLORS.M} />
                    </Pie>
                    <Tooltip contentStyle={{ background: PALETTE.card, border: `1px solid ${PALETTE.border}`, borderRadius: 8 }} />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </div>

            {/* Scatter: Income vs Spend */}
            <Card>
              <SectionHeader title="Income vs. Spend" subtitle="Each dot is a customer, colored by gender" />
              <ResponsiveContainer width="100%" height={260}>
                <ScatterChart margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.border} />
                  <XAxis dataKey="x" name="Income" type="number" stroke={PALETTE.muted} tick={{ fontSize: 11 }} label={{ value: "Income (₹)", position: "insideBottom", offset: -5, fill: PALETTE.subtext, fontSize: 12 }} />
                  <YAxis dataKey="y" name="Spend" type="number" stroke={PALETTE.muted} tick={{ fontSize: 11 }} label={{ value: "Spend", angle: -90, position: "insideLeft", fill: PALETTE.subtext, fontSize: 12 }} />
                  <Tooltip cursor={{ strokeDasharray: "3 3" }} contentStyle={{ background: PALETTE.card, border: `1px solid ${PALETTE.border}`, borderRadius: 8, color: PALETTE.text }} formatter={(val, name) => [val.toLocaleString(), name]} />
                  <Scatter data={scatterData.filter(d => d.gender === "F")} name="Female" fill={GENDER_COLORS.F} opacity={0.8} />
                  <Scatter data={scatterData.filter(d => d.gender === "M")} name="Male" fill={GENDER_COLORS.M} opacity={0.8} />
                  <Legend formatter={v => <span style={{ color: PALETTE.subtext, fontSize: 13 }}>{v}</span>} />
                </ScatterChart>
              </ResponsiveContainer>
            </Card>
          </div>
        )}

        {/* DISTRIBUTIONS TAB */}
        {activeTab === "distributions" && (
          <div style={{ display: "grid", gap: 24 }}>
            {/* Age Distribution */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
              <Card>
                <SectionHeader title="Age Distribution" subtitle="Customer count per age bracket" />
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={ageBins} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.border} />
                    <XAxis dataKey="label" stroke={PALETTE.muted} tick={{ fontSize: 12 }} />
                    <YAxis stroke={PALETTE.muted} tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: PALETTE.card, border: `1px solid ${PALETTE.border}`, borderRadius: 8, color: PALETTE.text }} />
                    <Bar dataKey="count" fill={PALETTE.primary} radius={[4, 4, 0, 0]} name="Customers" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
              <Card>
                <SectionHeader title="Avg Spend by Age Group" subtitle="Spending behaviour across age brackets" />
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={ageBins} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.border} />
                    <XAxis dataKey="label" stroke={PALETTE.muted} tick={{ fontSize: 12 }} />
                    <YAxis stroke={PALETTE.muted} tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: PALETTE.card, border: `1px solid ${PALETTE.border}`, borderRadius: 8, color: PALETTE.text }} formatter={v => "₹" + v.toLocaleString()} />
                    <Bar dataKey="avgSpend" fill={PALETTE.accent} radius={[4, 4, 0, 0]} name="Avg Spend" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </div>

            {/* Satisfaction & Churn by Region */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
              <Card>
                <SectionHeader title="Satisfaction Score by Region" subtitle="Average satisfaction (1–5 scale)" />
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={regionData} layout="vertical" margin={{ top: 5, right: 20, left: 40, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.border} horizontal={false} />
                    <XAxis type="number" domain={[0, 5]} stroke={PALETTE.muted} tick={{ fontSize: 11 }} />
                    <YAxis dataKey="region" type="category" stroke={PALETTE.muted} tick={{ fontSize: 12 }} width={50} />
                    <Tooltip contentStyle={{ background: PALETTE.card, border: `1px solid ${PALETTE.border}`, borderRadius: 8, color: PALETTE.text }} />
                    <Bar dataKey="avgSatisfaction" name="Avg Satisfaction" radius={[0, 4, 4, 0]}>
                      {regionData.map(r => <Cell key={r.region} fill={REGION_COLORS[r.region]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Card>
              <Card>
                <SectionHeader title="Churn Rate by Region" subtitle="Percentage of churned customers" />
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={regionData} layout="vertical" margin={{ top: 5, right: 20, left: 40, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.border} horizontal={false} />
                    <XAxis type="number" domain={[0, 100]} stroke={PALETTE.muted} tick={{ fontSize: 11 }} unit="%" />
                    <YAxis dataKey="region" type="category" stroke={PALETTE.muted} tick={{ fontSize: 12 }} width={50} />
                    <Tooltip contentStyle={{ background: PALETTE.card, border: `1px solid ${PALETTE.border}`, borderRadius: 8, color: PALETTE.text }} formatter={v => v + "%"} />
                    <Bar dataKey="churnRate" name="Churn Rate (%)" radius={[0, 4, 4, 0]}>
                      {regionData.map(r => <Cell key={r.region} fill={r.churnRate > 40 ? PALETTE.danger : r.churnRate > 20 ? PALETTE.warning : PALETTE.success} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </div>

            {/* Purchases & Spend Trend */}
            <Card>
              <SectionHeader title="Purchases vs. Total Spend" subtitle="Customer-level comparison sorted by purchases" />
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={[...data].sort((a, b) => a.purchases - b.purchases).map((r, i) => ({ i: i + 1, purchases: r.purchases, spend: r.spend }))} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={PALETTE.border} />
                  <XAxis dataKey="i" stroke={PALETTE.muted} tick={{ fontSize: 11 }} label={{ value: "Customer (sorted by purchases)", position: "insideBottom", offset: -5, fill: PALETTE.subtext, fontSize: 12 }} />
                  <YAxis yAxisId="left" stroke={PALETTE.muted} tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="right" orientation="right" stroke={PALETTE.muted} tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: PALETTE.card, border: `1px solid ${PALETTE.border}`, borderRadius: 8, color: PALETTE.text }} />
                  <Legend formatter={v => <span style={{ color: PALETTE.subtext, fontSize: 13 }}>{v}</span>} />
                  <Line yAxisId="left" type="monotone" dataKey="purchases" stroke={PALETTE.primary} strokeWidth={2} dot={false} name="Purchases" />
                  <Line yAxisId="right" type="monotone" dataKey="spend" stroke={PALETTE.accent} strokeWidth={2} dot={false} name="Spend (₹)" />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </div>
        )}

        {/* CORRELATIONS TAB */}
        {activeTab === "correlations" && (
          <div style={{ display: "grid", gap: 24 }}>
            <Card>
              <SectionHeader title="Correlation Rankings" subtitle="Pairwise Pearson correlation for all numeric variables (sorted by strength)" />
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 12, marginTop: 8 }}>
                {corrPairs.map(({ a, b, r }) => (
                  <div key={a + b} style={{ background: PALETTE.bg, borderRadius: 10, padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", border: `1px solid ${PALETTE.border}44` }}>
                    <div>
                      <span style={{ fontWeight: 700, color: PALETTE.text, textTransform: "capitalize" }}>{a}</span>
                      <span style={{ color: PALETTE.subtext, margin: "0 8px" }}>↔</span>
                      <span style={{ fontWeight: 700, color: PALETTE.text, textTransform: "capitalize" }}>{b}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontWeight: 800, fontSize: 16, color: Math.abs(r) > 0.7 ? PALETTE.success : Math.abs(r) > 0.4 ? PALETTE.warning : PALETTE.subtext }}>{r > 0 ? "+" : ""}{r.toFixed(3)}</span>
                      <CorrBadge r={r} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Heatmap-style visualization for top corr */}
            <Card>
              <SectionHeader title="Top Correlations — Visual Bars" subtitle="Strength of the 8 most significant relationships" />
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 4 }}>
                {corrPairs.slice(0, 8).map(({ a, b, r }) => {
                  const abs = Math.abs(r);
                  const color = abs > 0.7 ? PALETTE.success : abs > 0.4 ? PALETTE.warning : PALETTE.muted;
                  return (
                    <div key={a + b} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div style={{ width: 200, textAlign: "right", fontSize: 13, color: PALETTE.subtext }}>
                        <span style={{ textTransform: "capitalize" }}>{a}</span> ↔ <span style={{ textTransform: "capitalize" }}>{b}</span>
                      </div>
                      <div style={{ flex: 1, background: PALETTE.border, borderRadius: 4, height: 14, overflow: "hidden" }}>
                        <div style={{ width: (abs * 100) + "%", height: "100%", background: color, borderRadius: 4, transition: "width 0.5s" }} />
                      </div>
                      <div style={{ width: 60, fontWeight: 700, fontSize: 14, color }}>{r > 0 ? "+" : ""}{r.toFixed(2)}</div>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Key findings */}
            <Card>
              <SectionHeader title="Key Correlation Findings" />
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
                {[
                  { emoji: "💰", title: "Spend ↔ Purchases", desc: "Very strong positive link — customers who buy more naturally spend more.", r: corrPairs.find(p => (p.a==="spend"&&p.b==="purchases")||(p.a==="purchases"&&p.b==="spend"))?.r },
                  { emoji: "📈", title: "Income ↔ Spend", desc: "Higher income customers spend significantly more per year.", r: corrPairs.find(p => (p.a==="income"&&p.b==="spend")||(p.a==="spend"&&p.b==="income"))?.r },
                  { emoji: "😔", title: "Satisfaction ↔ Churn", desc: "Low satisfaction is strongly linked to customer churn — critical lever.", r: corrPairs.find(p => (p.a==="satisfaction"&&p.b==="churned")||(p.a==="churned"&&p.b==="satisfaction"))?.r },
                  { emoji: "⏳", title: "Tenure ↔ Spend", desc: "Longer-tenured customers have higher cumulative spend — retention matters.", r: corrPairs.find(p => (p.a==="tenure"&&p.b==="spend")||(p.a==="spend"&&p.b==="tenure"))?.r },
                ].map(f => (
                  <div key={f.title} style={{ background: PALETTE.bg, borderRadius: 10, padding: "16px 18px", border: `1px solid ${PALETTE.border}` }}>
                    <div style={{ fontSize: 24, marginBottom: 8 }}>{f.emoji}</div>
                    <div style={{ fontWeight: 700, color: PALETTE.text, marginBottom: 4 }}>{f.title}</div>
                    <div style={{ fontSize: 13, color: PALETTE.subtext, lineHeight: 1.6 }}>{f.desc}</div>
                    {f.r !== undefined && <div style={{ marginTop: 10, fontWeight: 800, fontSize: 15, color: Math.abs(f.r) > 0.7 ? PALETTE.success : PALETTE.warning }}>r = {f.r > 0 ? "+" : ""}{f.r?.toFixed(3)}</div>}
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* AI INSIGHTS TAB */}
        {activeTab === "insights" && (
          <div style={{ display: "grid", gap: 24 }}>
            <AIInsightsPanel data={data} />
            {/* Manual analysis summary */}
            <Card>
              <SectionHeader title="Data Quality & Coverage" subtitle="Dataset overview and variable inventory" />
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }}>
                {[
                  { label: "Records", value: data.length, icon: "📋" },
                  { label: "Variables", value: 10, icon: "📐" },
                  { label: "Missing Values", value: 0, icon: "✅" },
                  { label: "Numeric Cols", value: 8, icon: "🔢" },
                  { label: "Categorical Cols", value: 2, icon: "🏷️" },
                  { label: "Target Variable", value: "churned", icon: "🎯" },
                ].map(item => (
                  <div key={item.label} style={{ background: PALETTE.bg, borderRadius: 10, padding: "14px 18px", border: `1px solid ${PALETTE.border}`, display: "flex", alignItems: "center", gap: 12 }}>
                    <span style={{ fontSize: 22 }}>{item.icon}</span>
                    <div>
                      <div style={{ fontWeight: 700, color: PALETTE.text }}>{item.value}</div>
                      <div style={{ fontSize: 12, color: PALETTE.subtext }}>{item.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
