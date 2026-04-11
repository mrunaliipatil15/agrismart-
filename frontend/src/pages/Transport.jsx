import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Transport() {
  const navigate = useNavigate();
  const [providers, setProviders] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // 1. Fetch real businesses from your MongoDB via the Backend API
  useEffect(() => {
    const fetchDrivers = async () => {
      try {
        // Update the URL to your deployed backend or localhost
        const res = await axios.get("http://localhost:5000/api/transport/all");
        setProviders(res.data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching transport data:", err);
        setLoading(false);
      }
    };
    fetchDrivers();
  }, []);

  // 2. Filter logic for the search bar
  const filtered = providers.filter(
    (p) =>
      p.location.toLowerCase().includes(search.toLowerCase()) ||
      p.vehicleType.toLowerCase().includes(search.toLowerCase()) ||
      p.bizName.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div style={S.page}>
      {/* HEADER SECTION */}
      <div style={S.header}>
        <div style={S.navTop}>
          <button onClick={() => navigate("/dashboard")} style={S.backBtn}>
            ← Back to Dashboard
          </button>
        </div>
        <div style={S.headerContent}>
          <h1 style={S.title}>Logistics Marketplace</h1>
          <p style={S.subtitle}>
            Direct connection with verified local drivers. No middlemen, no
            extra commissions.
          </p>
        </div>
      </div>

      <div style={S.container}>
        {/* SEARCH & ACTION BAR */}
        <div style={S.searchStrip}>
          <input
            type="text"
            placeholder="Search by city, vehicle type, or business name..."
            style={S.input}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button
            style={S.regBtn}
            onClick={() => navigate("/register-transport")}
          >
            List Your Business
          </button>
        </div>

        {/* LOADING STATE */}
        {loading ? (
          <div style={S.statusMsg}>Searching for available transport...</div>
        ) : (
          <div style={S.grid}>
            {filtered.map((p) => (
              <div key={p._id} style={S.card}>
                <div style={S.cardHeader}>
                  <span style={S.vType}>{p.vehicleType}</span>
                  <span style={S.vBadge}>Verified ✓</span>
                </div>

                <h3 style={S.bizName}>{p.bizName}</h3>

                <div style={S.details}>
                  <p>
                    📍 <strong>{p.location}</strong>
                  </p>
                  <p>👨‍✈️ Driver: {p.driverName}</p>
                  <p>📦 Capacity: {p.capacity}</p>
                </div>

                <div style={S.priceZone}>
                  <div style={S.priceLabel}>BASE RATE</div>
                  <div>
                    <span style={S.price}>₹{p.rate}</span>
                    <span style={S.unit}>/ km</span>
                  </div>
                </div>
                <p
                  style={{
                    fontSize: "11px",
                    color: "#666",
                    marginBottom: "8px",
                  }}
                >
                  ⚠️ <strong>Direct Deal:</strong> Agree on price with the
                  driver before they start. AgriSmart takes no commission.
                </p>
                <button
                  style={S.contactBtn}
                  onClick={() =>
                    window.open(
                      `https://wa.me/${p.phone}?text=Hello ${p.driverName}, I saw your business ${p.bizName} on AgriSmart. I need transport for my crops.`,
                    )
                  }
                >
                  Contact on WhatsApp
                </button>
              </div>
            ))}
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && filtered.length === 0 && (
          <div style={S.statusMsg}>
            No transporters found for "{search}". <br />
            Try searching for a nearby city.
          </div>
        )}
      </div>
    </div>
  );
}

const S = {
  page: {
    minHeight: "100vh",
    background: "#f4f7f5",
    color: "#1a2e1a",
    fontFamily: "inherit",
  },
  header: {
    background: "linear-gradient(135deg, #1a4d2e 0%, #2d6a4f 100%)",
    padding: "60px 20px",
    color: "#fff",
    textAlign: "center",
  },
  backBtn: {
    background: "rgba(255,255,255,0.15)",
    color: "#fff",
    border: "none",
    padding: "8px 18px",
    borderRadius: "20px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "600",
  },
  navTop: {
    maxWidth: "1100px",
    margin: "0 auto",
    textAlign: "left",
    marginBottom: "20px",
  },
  headerContent: { maxWidth: "800px", margin: "0 auto" },
  title: { fontSize: "42px", margin: "0 0 10px", fontWeight: "800" },
  subtitle: { opacity: 0.85, fontSize: "15px", lineHeight: "1.5" },
  container: { maxWidth: "1100px", margin: "0 auto", padding: "0 20px 60px" },
  searchStrip: {
    display: "flex",
    gap: "15px",
    marginTop: "-35px",
    background: "#fff",
    padding: "20px",
    borderRadius: "16px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
  },
  input: {
    flex: 1,
    padding: "15px",
    border: "1px solid #e0e8e0",
    borderRadius: "10px",
    outline: "none",
    fontSize: "15px",
  },
  regBtn: {
    background: "#1a2e1a",
    color: "#fff",
    border: "none",
    padding: "0 25px",
    borderRadius: "10px",
    fontWeight: "700",
    cursor: "pointer",
    transition: "background 0.2s",
  },
  statusMsg: {
    textAlign: "center",
    padding: "80px 20px",
    color: "#6b7a71",
    fontSize: "16px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: "25px",
    marginTop: "50px",
  },
  card: {
    background: "#fff",
    borderRadius: "20px",
    padding: "28px",
    border: "1px solid #e8ede9",
    boxShadow: "0 4px 15px rgba(0,0,0,0.02)",
    display: "flex",
    flexDirection: "column",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "15px",
    alignItems: "center",
  },
  vType: {
    fontSize: "11px",
    fontWeight: "800",
    color: "#1a6b4a",
    background: "#e6f4ee",
    padding: "5px 12px",
    borderRadius: "6px",
    textTransform: "uppercase",
  },
  vBadge: { fontSize: "12px", color: "#22c55e", fontWeight: "700" },
  bizName: {
    fontSize: "22px",
    margin: "0 0 12px",
    color: "#1a2e1a",
    fontWeight: "700",
  },
  details: {
    fontSize: "14px",
    color: "#556b5e",
    lineHeight: "1.8",
    marginBottom: "20px",
  },
  priceZone: {
    background: "#f8faf9",
    padding: "15px",
    borderRadius: "12px",
    marginBottom: "20px",
    border: "1px dashed #d0d8d3",
  },
  priceLabel: {
    fontSize: "10px",
    fontWeight: "700",
    color: "#888",
    marginBottom: "4px",
  },
  price: { fontSize: "28px", fontWeight: "800", color: "#1a4d2e" },
  unit: { fontSize: "14px", color: "#666", marginLeft: "4px" },
  contactBtn: {
    width: "100%",
    background: "#25D366",
    color: "#fff",
    border: "none",
    padding: "14px",
    borderRadius: "10px",
    fontWeight: "700",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    fontSize: "15px",
  },
};
