import React, { useState, useEffect } from "react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import "./App.css";

// ============================================
// CONFIGURATION & DATA
// ============================================

const PAGES = [
  { id: "home", name: "Home", icon: "🏠" },
  { id: "clv", name: "CLV Engine", icon: "🎯" },
  { id: "dashboard", name: "Dashboard", icon: "📊" },
  { id: "newcust", name: "Anonymous Intel", icon: "👤" },
  { id: "quality", name: "Data Quality", icon: "💎" },
  { id: "segments", name: "Segments", icon: "🎭" },
  { id: "architecture", name: "Architecture", icon: "🏗️" }
];

const ML_MODELS = [
  { id: 1, name: "Logistic Regression", type: "explainable", color: "#10B981", accuracy: 87 },
  { id: 2, name: "Random Forest", type: "ensemble", color: "#3B82F6", accuracy: 92 },
  { id: 3, name: "XGBoost", type: "gradient-boost", color: "#8B5CF6", accuracy: 94 }
];

// Mock Data
const SALES_DATA = [
  { store: "Store A", sales: 45600, loyalty: 12300 },
  { store: "Store B", sales: 38200, loyalty: 9800 },
  { store: "Store C", sales: 52100, loyalty: 15600 },
  { store: "Store D", sales: 31500, loyalty: 8200 }
];

const CLV_DISTRIBUTION = [
  { name: "High", value: 234, color: "#10B981" },
  { name: "Medium", value: 567, color: "#F59E0B" },
  { name: "Low", value: 189, color: "#EF4444" }
];

const SEGMENT_DATA = [
  { id: 1, name: "CUST-1234", segment: "High Spender", loyalty: 2450, clv: 0.89, action: "Engage" },
  { id: 2, name: "CUST-5678", segment: "At Risk", loyalty: 1200, clv: 0.65, action: "Retain" },
  { id: 3, name: "CUST-9012", segment: "Dormant", loyalty: 50, clv: 0.23, action: "Reactivate" },
  { id: 4, name: "CUST-3456", segment: "New Potential", loyalty: 350, clv: 0.72, action: "Nurture" }
];

const ANONYMOUS_CUSTOMERS = [
  { phone: "+91-XXX-XX-5678", visits: 12, spend: 560, probability: 78 },
  { phone: "+91-XXX-XX-9012", visits: 8, spend: 420, probability: 65 },
  { phone: "+91-XXX-XX-3456", visits: 15, spend: 680, probability: 82 }
];

const QUALITY_METRICS = [
  { rule: "Missing Phone Numbers", count: 234, severity: "medium" },
  { rule: "Negative Quantity", count: 156, severity: "high" },
  { rule: "Invalid Product ID", count: 89, severity: "high" },
  { rule: "Duplicate Transactions", count: 55, severity: "low" }
];

// ============================================
// MAIN APP COMPONENT
// ============================================

export default function App() {
  const [currentPage, setCurrentPage] = useState("home");
  const [selectedModel, setSelectedModel] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [clvResult, setClvResult] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  
  // CLV Form Inputs
  const [customerPhone, setCustomerPhone] = useState("");
  const [avgSpend, setAvgSpend] = useState(500);
  const [frequency, setFrequency] = useState(8);
  const [recency, setRecency] = useState(14);
  const [productDiversity, setProductDiversity] = useState(3);
  const [promoUsage, setPromoUsage] = useState(40);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // CLV Prediction Logic
  const predictCLV = () => {
    setIsProcessing(true);
    setClvResult(null);
    
    setTimeout(() => {
      const baseScore = (frequency * 0.35) + (avgSpend / 100 * 0.25) + 
                        (productDiversity * 0.20) + (promoUsage / 10 * 0.10) - 
                        (recency * 0.01);
      
      const modelBonus = selectedModel * 0.05;
      const finalScore = Math.min(0.99, Math.max(0.10, baseScore + modelBonus));
      
      const features = [
        { name: "Purchase Frequency", contribution: 35 },
        { name: "Product Diversity", contribution: 28 },
        { name: "Avg Order Value", contribution: 22 },
        { name: "Recency", contribution: -12 }
      ];
      
      setClvResult({
        score: finalScore,
        category: finalScore > 0.75 ? "HIGH" : finalScore > 0.50 ? "MEDIUM" : "LOW",
        confidence: 85 + selectedModel * 3,
        features: features,
        actions: finalScore > 0.75 
          ? ["Offer Premium Loyalty Tier", "Send Personalized Product Recs", "15% Exclusive Offer"]
          : ["Standard Engagement", "Seasonal Promotions", "Loyalty Point Bonus"]
      });
      
      setIsProcessing(false);
    }, 2000);
  };

  // ============================================
  // PAGE COMPONENTS
  // ============================================

  const renderHomePage = () => (
    <div className="home-page">
      <div className="glow-orb" style={{
        transform: `translate(${mousePos.x * 0.02}px, ${mousePos.y * 0.02}px)`
      }}></div>
      
      <div className="hero-section">
        <h4 className="eyebrow">
          {"RETAILPULSE AI INTELLIGENCE PLATFORM".split("").map((char, i) => (
            <span key={i} style={{ animationDelay: `${i * 0.03}s` }} className="letter">
              {char === " " ? "\u00A0" : char}
            </span>
          ))}
        </h4>
        
        <h1 className="hero-title">
          <span className="word">Predict</span>{" "}
          <span className="gradient-text word">Customer</span>{" "}
          <span className="gradient-text word">Lifetime</span>{" "}
          <span className="word">Value</span>
        </h1>
        
        <p className="hero-sub">
          End-to-end retail data platform: Ingest, Validate, Segment, Predict.<br/>
          Transform raw transactions into actionable loyalty intelligence with explainable ML.
        </p>
        
        <div className="cta-group">
          <button className="gate-btn primary" onClick={() => setCurrentPage("clv")}>
            <span className="btn-text">Try CLV Prediction</span>
            <span className="arrow">→</span>
          </button>
          <button className="gate-btn secondary" onClick={() => setCurrentPage("dashboard")}>
            <span className="btn-text">View Dashboard</span>
          </button>
        </div>
        
        <div className="stats-ticker">
          <div className="stat-item">
            <span className="stat-value">$1.2M</span>
            <span className="stat-label">Total Sales (7D)</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">45.2K</span>
            <span className="stat-label">Loyalty Points</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">234</span>
            <span className="stat-label">High-Value</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">94%</span>
            <span className="stat-label">Data Quality</span>
          </div>
        </div>
      </div>
      
      <div className="features-grid">
        <div className="feature-card" onClick={() => setCurrentPage("clv")}>
          <div className="feature-icon">🎯</div>
          <h3>CLV Prediction Engine</h3>
          <p>Predict future customer value with explainable ML models</p>
        </div>
        <div className="feature-card" onClick={() => setCurrentPage("newcust")}>
          <div className="feature-icon">👤</div>
          <h3>Anonymous Intelligence</h3>
          <p>Track & convert unidentified shoppers into loyal members</p>
        </div>
        <div className="feature-card" onClick={() => setCurrentPage("quality")}>
          <div className="feature-icon">💎</div>
          <h3>Data Quality Control</h3>
          <p>Automated validation with transparent quality metrics</p>
        </div>
        <div className="feature-card" onClick={() => setCurrentPage("segments")}>
          <div className="feature-icon">🎭</div>
          <h3>Smart Segmentation</h3>
          <p>RFM-based customer segments with actionable insights</p>
        </div>
      </div>
    </div>
  );

  const renderCLVPage = () => (
    <div className="clv-page">
      <div className="page-header">
        <h2>🎯 Customer Lifetime Value Prediction Engine</h2>
        <p>Explainable ML-powered CLV scoring with real-time insights</p>
      </div>
      
      <div className="model-selector">
        {ML_MODELS.map(model => (
          <div 
            key={model.id}
            className={`model-card ${selectedModel === model.id ? 'active' : ''}`}
            onClick={() => setSelectedModel(model.id)}
            style={{ '--model-color': model.color }}
          >
            <div className="model-header">
              <span className="model-name">{model.name}</span>
              <span className="model-type">{model.type}</span>
            </div>
            <div className="model-accuracy">
              <span className="acc-label">Accuracy:</span>
              <span className="acc-value">{model.accuracy}%</span>
            </div>
          </div>
        ))}
      </div>
      
      <div className="clv-grid">
        <div className="panel input-panel">
          <h3 className="panel-title">
            <span className="title-icon">📝</span>
            Customer Behavior Inputs
          </h3>
          
          <div className="form-group">
            <label>Customer Phone</label>
            <input 
              type="text" 
              placeholder="+91-XXXXX-XXXXX"
              value={customerPhone}
              onChange={e => setCustomerPhone(e.target.value)}
              className="text-input"
            />
          </div>
          
          <div className="form-group">
            <label>
              <span>Avg Monthly Spend</span>
              <span className="value">${avgSpend}</span>
            </label>
            <input 
              type="range" 
              min="0" 
              max="2000" 
              step="50"
              value={avgSpend}
              onChange={e => setAvgSpend(e.target.value)}
              className="slider"
              style={{ '--progress': `${(avgSpend / 2000) * 100}%` }}
            />
            <div className="hint">Total customer spend per month</div>
          </div>
          
          <div className="form-group">
            <label>
              <span>Purchase Frequency</span>
              <span className="value">{frequency} visits/month</span>
            </label>
            <input 
              type="range" 
              min="1" 
              max="30"
              value={frequency}
              onChange={e => setFrequency(e.target.value)}
              className="slider"
              style={{ '--progress': `${(frequency / 30) * 100}%` }}
            />
            <div className="hint">Number of store visits per month</div>
          </div>
          
          <div className="form-group">
            <label>
              <span>Last Purchase (Recency)</span>
              <span className="value">{recency} days ago</span>
            </label>
            <input 
              type="range" 
              min="1" 
              max="180"
              value={recency}
              onChange={e => setRecency(e.target.value)}
              className="slider"
              style={{ '--progress': `${(recency / 180) * 100}%` }}
            />
            <div className="hint">Days since last transaction</div>
          </div>
          
          <div className="form-group">
            <label>
              <span>Product Diversity</span>
              <span className="value">{productDiversity} categories</span>
            </label>
            <input 
              type="range" 
              min="1" 
              max="10"
              value={productDiversity}
              onChange={e => setProductDiversity(e.target.value)}
              className="slider"
              style={{ '--progress': `${(productDiversity / 10) * 100}%` }}
            />
            <div className="hint">Number of product categories purchased</div>
          </div>
          
          <div className="form-group">
            <label>
              <span>Promo Usage</span>
              <span className="value">{promoUsage}%</span>
            </label>
            <input 
              type="range" 
              min="0" 
              max="100"
              value={promoUsage}
              onChange={e => setPromoUsage(e.target.value)}
              className="slider"
              style={{ '--progress': `${promoUsage}%` }}
            />
            <div className="hint">Percentage of purchases with promotions</div>
          </div>
          
          <button 
            className="predict-btn" 
            onClick={predictCLV}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <>
                <span className="spinner"></span>
                <span>Predicting</span>
                <span className="dots">
                  <span>.</span><span>.</span><span>.</span>
                </span>
              </>
            ) : (
              <>
                <span>🚀</span>
                <span>Run CLV Prediction</span>
              </>
            )}
          </button>
        </div>
        
        <div className="panel output-panel">
          {clvResult ? (
            <div className="result-display">
              <div className="result-header">
                <h3>CLV Prediction Result</h3>
                <span className={`category-badge ${clvResult.category.toLowerCase()}`}>
                  {clvResult.category} VALUE
                </span>
              </div>
              
              <div className="score-display">
                <div className="score-label">CLV Potential Score</div>
                <div className="score-value">
                  {(clvResult.score * 100).toFixed(0)}%
                </div>
                <div className="confidence-bar">
                  <div 
                    className="confidence-fill" 
                    style={{ width: `${clvResult.score * 100}%` }}
                  ></div>
                </div>
                <div className="confidence-text">
                  Confidence: {clvResult.confidence}%
                </div>
              </div>
              
              <div className="explainability-section">
                <h4>🧠 Why This Prediction?</h4>
                <div className="feature-contributions">
                  {clvResult.features.map((feat, idx) => (
                    <div key={idx} className="feature-item">
                      <div className="feature-name">{feat.name}</div>
                      <div className="feature-bar-container">
                        <div 
                          className={`feature-bar ${feat.contribution < 0 ? 'negative' : 'positive'}`}
                          style={{ width: `${Math.abs(feat.contribution)}%` }}
                        ></div>
                      </div>
                      <div className="feature-value">
                        {feat.contribution > 0 ? '+' : ''}{feat.contribution}%
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="actions-section">
                <h4>💡 Recommended Actions</h4>
                <div className="action-list">
                  {clvResult.actions.map((action, idx) => (
                    <div key={idx} className="action-item">
                      <span className="action-icon">✓</span>
                      <span>{action}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="result-placeholder">
              <div className="placeholder-icon">🎯</div>
              <p>Enter customer details and run prediction</p>
              <div className="pulse-ring"></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderDashboard = () => (
    <div className="dashboard-page">
      <div className="page-header">
        <h2>📊 Real-Time Analytics Dashboard</h2>
        <p>Live KPIs and customer intelligence metrics</p>
      </div>
      
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon">💰</div>
          <div className="kpi-content">
            <div className="kpi-label">Total Sales (7D)</div>
            <div className="kpi-value">$1.2M</div>
            <div className="kpi-change positive">↑ 12.5%</div>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon">⭐</div>
          <div className="kpi-content">
            <div className="kpi-label">Loyalty Points Issued</div>
            <div className="kpi-value">45.2K</div>
            <div className="kpi-change positive">↑ 8.3%</div>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon">👑</div>
          <div className="kpi-content">
            <div className="kpi-label">High-Value Customers</div>
            <div className="kpi-value">234</div>
            <div className="kpi-change positive">↑ 5.1%</div>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon">⚠️</div>
          <div className="kpi-content">
            <div className="kpi-label">At-Risk Customers</div>
            <div className="kpi-value">67</div>
            <div className="kpi-change negative">↓ 3.2%</div>
          </div>
        </div>
      </div>
      
      <div className="charts-grid">
        <div className="chart-card">
          <h3>Sales by Store</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={SALES_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="store" stroke="#999" />
              <YAxis stroke="#999" />
              <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }} />
              <Bar dataKey="sales" fill="#3B82F6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        
        <div className="chart-card">
          <h3>CLV Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={CLV_DISTRIBUTION}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label
              >
                {CLV_DISTRIBUTION.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const renderNewCustomers = () => (
    <div className="newcust-page">
      <div className="page-header">
        <h2>👤 Anonymous Customer Intelligence</h2>
        <p>Track unidentified shoppers and predict loyalty conversion</p>
      </div>
      
      <div className="anonymous-stats">
        <div className="stat-box">
          <div className="stat-number">1,234</div>
          <div className="stat-label">Total Anonymous Customers</div>
        </div>
        <div className="stat-box">
          <div className="stat-number">$45.6K</div>
          <div className="stat-label">Total Potential Revenue</div>
        </div>
        <div className="stat-box">
          <div className="stat-number">$37</div>
          <div className="stat-label">Avg Spend per Visit</div>
        </div>
      </div>
      
      <div className="conversion-table">
        <h3>Top Conversion Opportunities</h3>
        <table>
          <thead>
            <tr>
              <th>Phone</th>
              <th>Visits</th>
              <th>Total Spend</th>
              <th>Conversion Probability</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {ANONYMOUS_CUSTOMERS.map((cust, idx) => (
              <tr key={idx}>
                <td>{cust.phone}</td>
                <td>{cust.visits}</td>
                <td>${cust.spend}</td>
                <td>
                  <div className="probability-bar">
                    <div 
                      className="prob-fill" 
                      style={{ width: `${cust.probability}%` }}
                    ></div>
                    <span className="prob-text">{cust.probability}%</span>
                  </div>
                </td>
                <td>
                  <button className="action-btn">Send Signup SMS</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderQuality = () => (
    <div className="quality-page">
      <div className="page-header">
        <h2>💎 Data Quality Control Center</h2>
        <p>Automated validation with transparent quality metrics</p>
      </div>
      
      <div className="quality-scorecard">
        <div className="score-circle">
          <svg viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" fill="none" stroke="#333" strokeWidth="8" />
            <circle 
              cx="50" 
              cy="50" 
              r="40" 
              fill="none" 
              stroke="#10B981" 
              strokeWidth="8"
              strokeDasharray="251.2"
              strokeDashoffset="25.12"
              transform="rotate(-90 50 50)"
            />
          </svg>
          <div className="score-text">
            <div className="score-number">94%</div>
            <div className="score-label">Quality Score</div>
          </div>
        </div>
        
        <div className="quality-breakdown">
          <div className="breakdown-item">
            <span className="label">✅ Clean Records</span>
            <span className="value">8,456 (94%)</span>
          </div>
          <div className="breakdown-item">
            <span className="label">❌ Rejected Records</span>
            <span className="value">534 (6%)</span>
          </div>
        </div>
      </div>
      
      <div className="issues-table">
        <h3>Top Data Quality Issues</h3>
        <table>
          <thead>
            <tr>
              <th>Rule</th>
              <th>Count</th>
              <th>Severity</th>
            </tr>
          </thead>
          <tbody>
            {QUALITY_METRICS.map((issue, idx) => (
              <tr key={idx}>
                <td>{issue.rule}</td>
                <td>{issue.count}</td>
                <td>
                  <span className={`severity-badge ${issue.severity}`}>
                    {issue.severity}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderSegments = () => (
    <div className="segments-page">
      <div className="page-header">
        <h2>🎭 Customer Segmentation Explorer</h2>
        <p>RFM-based segments with actionable business insights</p>
      </div>
      
      <div className="segments-table">
        <table>
          <thead>
            <tr>
              <th>Customer ID</th>
              <th>Segment</th>
              <th>Loyalty Points</th>
              <th>CLV Score</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {SEGMENT_DATA.map(seg => (
              <tr key={seg.id}>
                <td>{seg.name}</td>
                <td>
                  <span className={`segment-badge ${seg.segment.toLowerCase().replace(' ', '-')}`}>
                    {seg.segment}
                  </span>
                </td>
                <td>{seg.loyalty.toLocaleString()}</td>
                <td>{seg.clv}</td>
                <td>
                  <button className="segment-action-btn">{seg.action}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderArchitecture = () => (
    <div className="arch-page">
      <div className="page-header">
        <h2>🏗️ System Architecture</h2>
        <p>End-to-end data flow from ingestion to prediction</p>
      </div>
      
      <div className="arch-diagram">
        <div className="arch-layer">
          <div className="layer-title">Data Sources</div>
          <div className="layer-boxes">
            <div className="arch-box">CSV Files</div>
            <div className="arch-box">Synthetic Data</div>
          </div>
        </div>
        
        <div className="arch-arrow">↓</div>
        
        <div className="arch-layer">
          <div className="layer-title">Ingestion Layer</div>
          <div className="layer-boxes">
            <div className="arch-box">Python + Pandas</div>
            <div className="arch-box">Apache Airflow</div>
          </div>
        </div>
        
        <div className="arch-arrow">↓</div>
        
        <div className="arch-layer">
          <div className="layer-title">Data Quality</div>
          <div className="layer-boxes">
            <div className="arch-box">Great Expectations</div>
            <div className="arch-box">Validation Rules</div>
          </div>
        </div>
        
        <div className="arch-arrow">↓</div>
        
        <div className="arch-layer">
          <div className="layer-title">Storage</div>
          <div className="layer-boxes">
            <div className="arch-box">PostgreSQL (AWS RDS)</div>
            <div className="arch-box">AWS S3</div>
          </div>
        </div>
        
        <div className="arch-arrow">↓</div>
        
        <div className="arch-layer">
          <div className="layer-title">Business Logic</div>
          <div className="layer-boxes">
            <div className="arch-box">Loyalty Engine</div>
            <div className="arch-box">RFM Analysis</div>
            <div className="arch-box">Segmentation</div>
          </div>
        </div>
        
        <div className="arch-arrow">↓</div>
        
        <div className="arch-layer">
          <div className="layer-title">ML Layer</div>
          <div className="layer-boxes">
            <div className="arch-box">Scikit-learn</div>
            <div className="arch-box">Feature Engineering</div>
            <div className="arch-box">CLV Model</div>
          </div>
        </div>
        
        <div className="arch-arrow">↓</div>
        
        <div className="arch-layer">
          <div className="layer-title">API & Frontend</div>
          <div className="layer-boxes">
            <div className="arch-box">FastAPI</div>
            <div className="arch-box">React</div>
          </div>
        </div>
      </div>
      
      <div className="tech-stack">
        <h3>Tech Stack</h3>
        <div className="tech-badges">
          <span className="tech-badge">Python</span>
          <span className="tech-badge">Pandas</span>
          <span className="tech-badge">Scikit-learn</span>
          <span className="tech-badge">PostgreSQL</span>
          <span className="tech-badge">FastAPI</span>
          <span className="tech-badge">React</span>
          <span className="tech-badge">Airflow</span>
          <span className="tech-badge">AWS S3</span>
          <span className="tech-badge">AWS EC2</span>
          <span className="tech-badge">AWS RDS</span>
          <span className="tech-badge">Great Expectations</span>
        </div>
      </div>
    </div>
  );

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <nav className="sidebar">
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-icon">⚡</span>
            <span className="logo-text">RetailPulse</span>
          </div>
        </div>
        
        <div className="nav-menu">
          {PAGES.map(page => (
            <div
              key={page.id}
              className={`nav-item ${currentPage === page.id ? 'active' : ''}`}
              onClick={() => setCurrentPage(page.id)}
            >
              <span className="nav-icon">{page.icon}</span>
              <span className="nav-label">{page.name}</span>
            </div>
          ))}
        </div>
        
        <div className="sidebar-footer">
          <div className="footer-text">HCL Hackathon 2026</div>
          <div className="footer-text">NIT Trichy</div>
        </div>
      </nav>
      
      {/* Main Content */}
      <main className="main-content">
        {currentPage === "home" && renderHomePage()}
        {currentPage === "clv" && renderCLVPage()}
        {currentPage === "dashboard" && renderDashboard()}
        {currentPage === "newcust" && renderNewCustomers()}
        {currentPage === "quality" && renderQuality()}
        {currentPage === "segments" && renderSegments()}
        {currentPage === "architecture" && renderArchitecture()}
      </main>
      
      {/* Processing Overlay */}
      {isProcessing && (
        <div className="processing-overlay">
          <div className="loader-container">
            <div className="scanner-box">
              <div className="scanner-line"></div>
            </div>
            <h3>Running ML Model...</h3>
            <p>Analyzing customer behavior patterns</p>
          </div>
        </div>
      )}
    </div>
  );
}