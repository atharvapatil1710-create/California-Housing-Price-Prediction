
import { useEffect, useState } from "react";
import "./index.css";

const API_URL = "https://california-housing-price-prediction-gt4v.onrender.com";

const images = {
  hero: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1400&auto=format&fit=crop",
  house1: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=700&auto=format&fit=crop",
  house2: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=700&auto=format&fit=crop",
  house3: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=700&auto=format&fit=crop",
};

const initialForm = {
  longitude: -122.23,
  latitude: 37.88,
  housing_median_age: 30,
  total_rooms: 2000,
  total_bedrooms: 400,
  population: 1000,
  households: 350,
  median_income: 4.5,
  ocean_proximity: "NEAR BAY",
};

const properties = [
  { name: "Coastal Residence", location: "Malibu, California", price: "$1.24M", image: images.house1, tag: "COASTAL" },
  { name: "Modern Hillside Home", location: "Los Angeles, California", price: "$895K", image: images.house2, tag: "MODERN" },
  { name: "Contemporary Estate", location: "San Diego, California", price: "$1.08M", image: images.house3, tag: "PREMIUM" },
];

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const [apiStatus, setApiStatus] = useState("Checking");
  const [form, setForm] = useState(initialForm);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function checkAPI() {
      try {
        const response = await fetch(`${API_URL}/`);
        if (!response.ok) throw new Error("API unavailable");
        if (mounted) setApiStatus("Connected");
      } catch {
        if (mounted) setApiStatus("Offline");
      }
    }

    checkAPI();
    const timer = setInterval(checkAPI, 10000);

    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, []);

  function navigate(page) {
    setActivePage(page);
    setMenuOpen(false);
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((old) => ({
      ...old,
      [name]: name === "ocean_proximity" ? value : value === "" ? "" : Number(value),
    }));
  }

  async function handlePrediction(event) {
    event.preventDefault();
    setLoading(true);
    setPrediction(null);
    setError("");

    try {
      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Prediction failed.");
      setPrediction(data.predicted_price);
    } catch (err) {
      setError(err.message || "Could not connect to the prediction API.");
    } finally {
      setLoading(false);
    }
  }

  const money = (value) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(value);

  const navigation = [
    { name: "Dashboard", symbol: "▦" },
    { name: "Predict Price", symbol: "⌕" },
    { name: "Model Overview", symbol: "◈" },
  ];

  function Field({ label, name, step = "any" }) {
    return (
      <label className="form-field">
        <span>{label}</span>
        <input
          type="number"
          name={name}
          value={form[name]}
          step={step}
          onChange={handleChange}
          required
        />
      </label>
    );
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">H</div>
          <div className="brand-name">
            <strong>HOMESCAPE</strong>
            <span>INTELLIGENCE</span>
          </div>
          <button className="mobile-close" onClick={() => setMenuOpen(false)}>×</button>
        </div>

        <div className="side-caption">MAIN MENU</div>
        <nav className="navigation">
          {navigation.map((item) => (
            <button
              key={item.name}
              onClick={() => navigate(item.name)}
              className={`nav-item ${activePage === item.name ? "active" : ""}`}
            >
              <span className="nav-symbol">{item.symbol}</span>
              {item.name}
              {activePage === item.name && <span className="nav-arrow">↗</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-photo">
          <img src={images.house2} alt="Modern California house" />
          <div className="sidebar-photo-overlay">
            <span>DISCOVER CALIFORNIA</span>
            <strong>Find your next perspective.</strong>
          </div>
        </div>

        <div className="sidebar-bottom">
          <div className="connection">
            <span className={`status-dot ${apiStatus === "Connected" ? "online" : ""}`} />
            <div>
              <strong>BACKEND STATUS</strong>
              <span>{apiStatus}</span>
            </div>
          </div>
          <span className="sidebar-version">HOMESCAPE · VERSION 2.0</span>
        </div>
      </aside>

      {menuOpen && <button className="mobile-backdrop" onClick={() => setMenuOpen(false)} />}

      <main className="main-content">
        <header className="topbar">
          <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>☰</button>
          <div className="topbar-heading">
            <span>WORKSPACE / {activePage.toUpperCase()}</span>
            <h3>{activePage}</h3>
          </div>
          <div className="topbar-actions">
            <div className="live-indicator">
              <span className={`status-dot ${apiStatus === "Connected" ? "online" : ""}`} />
              {apiStatus}
            </div>
            <div className="top-avatar">HS</div>
          </div>
        </header>

        {activePage === "Dashboard" && (
          <div className="page-content">
            <section className="hero-banner">
              <img src={images.hero} alt="Luxury California home" />
              <div className="hero-shade" />
              <div className="hero-content">
                <span className="eyebrow light-eyebrow">REAL ESTATE · DATA · INTELLIGENCE</span>
                <h1>See the value<br />beyond the <em>address.</em></h1>
                <p>Smarter property insights, powered by machine learning.</p>
                <button className="hero-button" onClick={() => navigate("Predict Price")}>
                  Explore price prediction <span>↗</span>
                </button>
              </div>
              <div className="hero-index"><strong>01</strong><span>CALIFORNIA<br />HOUSING</span></div>
            </section>

            <div className="section-heading">
              <div>
                <span className="eyebrow">YOUR OVERVIEW</span>
                <h2>Market at a glance</h2>
              </div>
              <span className="muted-note">Dataset insights · California</span>
            </div>

            <section className="stats-grid">
              <article className="stat-card">
                <div className="stat-top"><span>DATASET RECORDS</span><span className="stat-icon">▤</span></div>
                <strong>20,640</strong>
                <small>Housing observations</small>
                <div className="stat-line"><span style={{ width: "82%" }} /></div>
              </article>
              <article className="stat-card">
                <div className="stat-top"><span>FEATURES</span><span className="stat-icon">◈</span></div>
                <strong>9</strong>
                <small>Property input variables</small>
                <div className="stat-line"><span style={{ width: "64%" }} /></div>
              </article>
              <article className="stat-card">
                <div className="stat-top"><span>MODEL API</span><span className="stat-icon">⌁</span></div>
                <strong className="status-value">{apiStatus}</strong>
                <small>Live backend connection</small>
                <div className="stat-line"><span style={{ width: apiStatus === "Connected" ? "100%" : "20%" }} /></div>
              </article>
            </section>

            <section className="dashboard-grid">
              <article className="panel chart-panel">
                <div className="panel-title-row">
                  <div><span className="eyebrow">DATA EXPLORER</span><h2>Housing value distribution</h2></div>
                  <span className="panel-chip">OVERVIEW</span>
                </div>
                <p className="panel-description">Illustrative distribution of housing value ranges in the dataset.</p>
                <div className="chart-area">
                  {[38, 55, 46, 72, 60, 88, 68, 78, 52, 92, 65, 48].map((height, index) => (
                    <div className="chart-column" key={index}>
                      <div className="chart-bar" style={{ height: `${height}%` }} />
                      <span>{index % 3 === 0 ? `$${index + 1}00k` : ""}</span>
                    </div>
                  ))}
                </div>
                <div className="chart-legend"><span /> Housing value ranges <span className="chart-note">Visual overview</span></div>
              </article>

              <article className="panel insight-panel">
                <span className="eyebrow">MODEL WORKFLOW</span>
                <h2>From data to decisions.</h2>
                <p className="panel-description">A machine learning pipeline built to turn property features into price estimates.</p>
                <div className="workflow">
                  <div><span>01</span><strong>Dataset</strong><small>California housing</small></div>
                  <div><span>02</span><strong>Preprocessing</strong><small>Scale & encode</small></div>
                  <div><span>03</span><strong>Prediction</strong><small>Trained ML model</small></div>
                </div>
                <button className="text-button" onClick={() => navigate("Model Overview")}>Explore model details ↗</button>
              </article>
            </section>

            <div className="section-heading properties-heading">
              <div><span className="eyebrow">CURATED INSPIRATION</span><h2>California living</h2></div>
              <span className="muted-note">Property photography</span>
            </div>

            <section className="property-grid">
              {properties.map((property) => (
                <article className="property-card" key={property.name}>
                  <div className="property-image">
                    <img src={property.image} alt={property.name} />
                    <span>{property.tag}</span>
                  </div>
                  <div className="property-info">
                    <div><h3>{property.name}</h3><p>⌖ {property.location}</p></div>
                    <strong>{property.price}</strong>
                  </div>
                </article>
              ))}
            </section>
            <p className="disclaimer">Property images and sample listing labels are for visual presentation only, not live listings or dataset records.</p>
          </div>
        )}

        {activePage === "Predict Price" && (
          <div className="page-content">
            <div className="page-intro">
              <span className="eyebrow">HOMESCAPE ESTIMATOR</span>
              <h1>What could this home <em>be worth?</em></h1>
              <p>Enter the property characteristics to receive an estimate from your trained machine learning model.</p>
            </div>

            <div className="prediction-layout">
              <form className="panel prediction-form" onSubmit={handlePrediction}>
                <div className="panel-title-row">
                  <div><span className="eyebrow">PROPERTY INPUTS</span><h2>Tell us about the home</h2></div>
                  <span className="panel-chip">9 VARIABLES</span>
                </div>
                <div className="form-section-label">LOCATION</div>
                <div className="form-grid">
                  <Field label="Longitude" name="longitude" />
                  <Field label="Latitude" name="latitude" />
                </div>
                <div className="form-section-label">PROPERTY DETAILS</div>
                <div className="form-grid">
                  <Field label="Housing median age" name="housing_median_age" />
                  <Field label="Total rooms" name="total_rooms" />
                  <Field label="Total bedrooms" name="total_bedrooms" />
                  <Field label="Population" name="population" />
                  <Field label="Households" name="households" />
                  <Field label="Median income" name="median_income" step="0.1" />
                  <label className="form-field full-field">
                    <span>Ocean proximity</span>
                    <select name="ocean_proximity" value={form.ocean_proximity} onChange={handleChange}>
                      <option value="<1H OCEAN">{"<1H OCEAN"}</option>
                      <option value="INLAND">INLAND</option>
                      <option value="ISLAND">ISLAND</option>
                      <option value="NEAR BAY">NEAR BAY</option>
                      <option value="NEAR OCEAN">NEAR OCEAN</option>
                    </select>
                  </label>
                </div>
                {error && <div className="error-message">{error}</div>}
                <button className="primary-button" type="submit" disabled={loading || apiStatus !== "Connected"}>
                  {loading ? "Calculating estimate..." : "Calculate property estimate ↗"}
                </button>
                <p className="form-footnote">Your inputs are sent to your local FastAPI model for prediction.</p>
              </form>

              <aside className="result-card">
                <div className="result-image">
                  <img src={images.house3} alt="California modern home" />
                  <span>AI PROPERTY ESTIMATE</span>
                </div>
                <div className="result-body">
                  <span className="eyebrow">ESTIMATED MEDIAN VALUE</span>
                  {prediction !== null ? (
                    <>
                      <div className="result-price">{money(prediction)}</div>
                      <div className="result-success">✓ Prediction generated successfully</div>
                    </>
                  ) : (
                    <>
                      <div className="result-placeholder">— — —</div>
                      <p>Your estimated property value will appear here after you submit the details.</p>
                    </>
                  )}
                  <div className="result-divider" />
                  <div className="result-meta"><span>ENGINE</span><strong>California Housing ML</strong></div>
                  <div className="result-meta"><span>API STATUS</span><strong>{apiStatus}</strong></div>
                  <p className="result-disclaimer">This is a model-generated estimate, not a formal appraisal or current market quote.</p>
                </div>
              </aside>
            </div>
          </div>
        )}

        {activePage === "Model Overview" && (
          <div className="page-content">
            <div className="page-intro">
              <span className="eyebrow">UNDER THE HOOD</span>
              <h1>Intelligence in <em>every layer.</em></h1>
              <p>A look at the data science workflow powering the Homescape prediction experience.</p>
            </div>
            <div className="model-hero">
              <img src={images.house1} alt="California property" />
              <div><span className="eyebrow light-eyebrow">MACHINE LEARNING PROJECT</span><h2>California Housing<br />Price Prediction</h2><p>End-to-end machine learning with a React interface and FastAPI backend.</p></div>
            </div>
            <div className="section-heading"><div><span className="eyebrow">THE PIPELINE</span><h2>How it works</h2></div></div>
            <div className="model-steps">
              {[
                ["01", "Data ingestion", "Load and inspect the California housing dataset."],
                ["02", "Data preparation", "Stratified split and handle missing values."],
                ["03", "Feature engineering", "Scale numerical variables and encode categories."],
                ["04", "Model selection", "Compare models and tune hyperparameters."],
                ["05", "Model serving", "Save the model and preprocessor using Joblib."],
                ["06", "Prediction API", "Expose predictions through FastAPI to React."],
              ].map(([number, title, description]) => (
                <article className="model-step" key={number}>
                  <span>{number}</span><div><h3>{title}</h3><p>{description}</p></div><b>↗</b>
                </article>
              ))}
            </div>
            <div className="tech-stack">
              <span className="eyebrow">TECHNOLOGY STACK</span>
              <div><span>Python</span><span>Pandas</span><span>Scikit-learn</span><span>Joblib</span><span>FastAPI</span><span>React</span><span>CSS</span></div>
            </div>
          </div>
        )}

        <footer className="main-footer">HOMESCAPE INTELLIGENCE <span>•</span> CALIFORNIA HOUSING PROJECT <span>•</span> 2026</footer>
      </main>
    </div>
  );
}

export default App;

