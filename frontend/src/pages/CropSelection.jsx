// src/pages/CropSelection.jsx
// ── ONLY CHANGE from your original: added LanguageSwitcher import + placed it in navTop ──
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllMandiData } from "../services/mandiService";
import  LanguageSwitcher  from "../components/LanguageSwitcher"; // ← NEW

const soilData = {
  loamy: { label: "Loamy", crops: ["Wheat", "Sugarcane", "Potato", "Onion"], icon: "🌱" },
  clayey: { label: "Clayey", crops: ["Rice", "Cabbage", "Tomato"], icon: "💧" },
  sandy: { label: "Sandy", crops: ["Groundnut", "Watermelon", "Bajra"], icon: "🏜️" },
  black: { label: "Black", crops: ["Cotton", "Soybean", "Jowar"], icon: "🌑" },
  red: { label: "Red", crops: ["Groundnut", "Cashew", "Ragi"], icon: "🔴" },
};

export default function CropSelection() {
  const [soil, setSoil] = useState("");
  const [results, setResults] = useState(null);
  const navigate = useNavigate();

  const analyze = async () => {
    const data = await getAllMandiData();
    const suitable = soilData[soil].crops;

    const filtered = data.filter((d) => suitable.includes(d.commodity));

    const uniqueCrops = new Map();
    filtered.forEach((d) => {
      const price = parseInt(d.modal_price) || 0;
      if (!uniqueCrops.has(d.commodity) || uniqueCrops.get(d.commodity).price < price) {
        uniqueCrops.set(d.commodity, { crop: d.commodity, price });
      }
    });

    const ranked = Array.from(uniqueCrops.values())
      .sort((a, b) => b.price - a.price)
      .slice(0, 5);

    setResults(ranked);
  };

  return (
    <div style={S.page}>
      {/* HEADER SECTION */}
      <div style={S.header}>
        <div style={S.navTop}>
          <div style={S.badge}>
            <span style={{ cursor: "pointer" }} onClick={() => navigate("/dashboard")}>
              ← AGRISMART - CROP INTELLIGENCE
            </span>
          </div>

          {/* ── LANGUAGE SWITCHER ── */}
          <LanguageSwitcher /> {/* ← NEW */}
        </div>

        <div style={S.headerContent}>
          <h1 style={S.mainTitle}>Crop Selection</h1>
          <p style={S.mainSubtitle}>Select your soil type to get the best crops based on live market prices.</p>
        </div>
      </div>

      {/* BODY SECTION */}
      <div style={S.container}>

        {/* INPUT STRIP */}
        <div style={S.actionStrip}>
          <div style={S.selectedSoilDisplay}>
            <span style={S.label}>SELECTED SOIL</span>
            <div style={S.inputText}>
              {soil ? soilData[soil].label : "None selected"}
            </div>
          </div>
          <button
            style={{ ...S.fetchBtn, opacity: soil ? 1 : 0.5 }}
            onClick={analyze}
            disabled={!soil}
          >
            Fetch Best Crops
          </button>
        </div>

        {/* SOIL SELECTION CARDS */}
        <div style={S.section}>
          <h3 style={S.sectionTitle}>Select Soil Type</h3>
          <p style={S.sectionDesc}>Click a card below to define your farm's base soil profile.</p>

          <div style={S.grid}>
            {Object.keys(soilData).map((key) => {
              const isSelected = soil === key;
              return (
                <div
                  key={key}
                  onClick={() => setSoil(key)}
                  style={{
                    ...S.card,
                    border: isSelected ? "2px solid #0b4d32" : "1px solid #e0e8e3",
                    boxShadow: isSelected ? "0 4px 12px rgba(11,77,50,0.15)" : "none",
                  }}
                >
                  <div style={S.cardHeader}>
                    <span style={S.cardIcon}>{soilData[key].icon}</span>
                    {isSelected && <span style={S.tagSuitable}>SELECTED</span>}
                  </div>
                  <h4 style={S.cardTitle}>{soilData[key].label} Soil</h4>
                  <p style={S.cardSubtitle}>Suitable for {soilData[key].crops.slice(0,2).join(", ")}...</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* RESULTS CARDS */}
        {results && (
          <div style={S.section}>
            <div style={S.divider}></div>
            <h3 style={S.sectionTitle}>Crop Recommendations</h3>
            <p style={S.sectionDesc}>Top yielding suggestions per square yard based on current mandi rates.</p>

            {results.length > 0 ? (
              <div style={S.resultsGrid}>
                {results.map((r, i) => (
                  <div key={i} style={S.card}>
                    <div style={S.cardHeader}>
                      <span style={S.cardIcon}>🌾</span>
                      <span style={S.tagBest}>RECOMMENDED</span>
                    </div>
                    <h4 style={S.cardTitle}>{r.crop}</h4>
                    <p style={S.priceText}>
                      ₹{r.price} <span style={S.unitText}>/ sq. yard</span>
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p style={S.emptyState}>No market data found for this soil type.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const S = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#f4f7f5",
    color: "#2d3732",
    fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
  },
  header: {
    backgroundColor: "#0b4d32",
    color: "#ffffff",
    padding: "20px 40px 40px 40px",
    borderBottom: "1px solid rgba(255,255,255,0.1)",
  },
  navTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",       // ← vertically centers badge + switcher
    marginBottom: "30px",
  },
  badge: {
    backgroundColor: "rgba(255,255,255,0.15)",
    padding: "6px 14px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
    letterSpacing: "0.5px",
  },
  headerContent: {
    maxWidth: "1200px",
    margin: "0 auto",
  },
  mainTitle: {
    fontFamily: "'Playfair Display', serif",
    fontSize: "42px",
    margin: "0 0 10px 0",
    fontWeight: "600",
  },
  mainSubtitle: {
    margin: 0,
    fontSize: "14px",
    color: "rgba(255,255,255,0.8)",
  },
  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "0 40px 40px 40px",
  },
  actionStrip: {
    backgroundColor: "#ffffff",
    padding: "15px 25px",
    display: "flex",
    alignItems: "center",
    gap: "20px",
    marginTop: "-30px",
    borderRadius: "8px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
    border: "1px solid #e0e8e3",
  },
  label: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#6b7a71",
    letterSpacing: "1px",
    textTransform: "uppercase",
  },
  inputText: {
    fontSize: "16px",
    color: "#1a1a1a",
    fontWeight: "500",
    marginTop: "4px",
  },
  selectedSoilDisplay: {
    flex: 1,
    borderRight: "1px solid #e0e8e3",
  },
  fetchBtn: {
    backgroundColor: "#1e7b44",
    color: "#ffffff",
    border: "none",
    padding: "10px 24px",
    borderRadius: "6px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "0.2s",
  },
  section: {
    marginTop: "40px",
  },
  sectionTitle: {
    fontFamily: "'Playfair Display', serif",
    fontSize: "22px",
    color: "#1a1a1a",
    margin: "0 0 5px 0",
  },
  sectionDesc: {
    fontSize: "13px",
    color: "#6b7a71",
    margin: "0 0 20px 0",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
    gap: "20px",
  },
  resultsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
    gap: "20px",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: "10px",
    padding: "20px",
    border: "1px solid #e0e8e3",
    cursor: "pointer",
    transition: "all 0.2s ease",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "15px",
  },
  cardIcon: { fontSize: "24px" },
  tagSuitable: {
    backgroundColor: "#e8f5ed",
    color: "#1e7b44",
    fontSize: "10px",
    fontWeight: "700",
    padding: "4px 8px",
    borderRadius: "12px",
  },
  tagBest: {
    backgroundColor: "#eef2ff",
    color: "#4338ca",
    fontSize: "10px",
    fontWeight: "700",
    padding: "4px 8px",
    borderRadius: "12px",
  },
  cardTitle: {
    margin: "0 0 8px 0",
    fontSize: "16px",
    fontWeight: "600",
    color: "#1a1a1a",
  },
  cardSubtitle: {
    margin: 0,
    fontSize: "12px",
    color: "#6b7a71",
    lineHeight: "1.4",
  },
  priceText: {
    margin: "10px 0 0 0",
    fontSize: "24px",
    fontWeight: "700",
    color: "#0b4d32",
  },
  unitText: {
    fontSize: "14px",
    fontWeight: "500",
    color: "#6b7a71",
  },
  divider: {
    height: "2px",
    backgroundColor: "#e0e8e3",
    margin: "40px 0",
  },
  emptyState: {
    color: "#6b7a71",
    fontSize: "14px",
    fontStyle: "italic",
  },
};