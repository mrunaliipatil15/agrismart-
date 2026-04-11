import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function RegisterTransporter() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    bizName: "",
    driverName: "",
    vehicleType: "",
    capacity: "",
    rate: "",
    location: "",
    phone: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault(); // Move this to the very top!

    const cleanPhone = formData.phone.replace(/\D/g, "");
    const finalData = { ...formData, phone: cleanPhone };

    try {
      const response = await axios.post(
        "http://localhost:5000/api/transport/register",
        finalData,
      );
      console.log("Success:", response.data);
      alert("Registration Successful! Farmers can now find you.");
      navigate("/transport");
    } catch (err) {
      console.error("Registration Error:", err);
      alert("Error registering. Please try again.");
    }
  };
  return (
    <div style={S.page}>
      <div style={S.formCard}>
        <h2 style={S.title}>Transport Business Registration</h2>
        <p style={S.sub}>
          Fill details to list your vehicle on the AgriSmart Marketplace
        </p>

        <form onSubmit={handleSubmit} style={S.form}>
          <input
            type="text"
            placeholder="Business Name"
            required
            style={S.input}
            onChange={(e) =>
              setFormData({ ...formData, bizName: e.target.value })
            }
          />

          <input
            type="text"
            placeholder="Driver Name"
            required
            style={S.input}
            onChange={(e) =>
              setFormData({ ...formData, driverName: e.target.value })
            }
          />

          <div style={S.row}>
            <input
              type="text"
              placeholder="Vehicle (e.g. Tata Ace)"
              required
              style={S.input}
              onChange={(e) =>
                setFormData({ ...formData, vehicleType: e.target.value })
              }
            />
            <input
              type="text"
              placeholder="Capacity (e.g. 2 Tons)"
              required
              style={S.input}
              onChange={(e) =>
                setFormData({ ...formData, capacity: e.target.value })
              }
            />
          </div>

          <div style={S.row}>
            <input
              type="number"
              placeholder="Rate per KM (₹)"
              required
              style={S.input}
              onChange={(e) =>
                setFormData({ ...formData, rate: e.target.value })
              }
            />
            <input
              type="text"
              placeholder="Current Location (City)"
              required
              style={S.input}
              onChange={(e) =>
                setFormData({ ...formData, location: e.target.value })
              }
            />
          </div>

          <input
            type="text"
            placeholder="WhatsApp Number (With Country Code, e.g. 9198...)"
            required
            style={S.input}
            onChange={(e) =>
              setFormData({ ...formData, phone: e.target.value })
            }
          />

          <button type="submit" style={S.submitBtn}>
            Register Business
          </button>
        </form>
      </div>
    </div>
  );
}

const S = {
  page: {
    minHeight: "100vh",
    background: "#f2f5f2",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
  },
  formCard: {
    background: "#fff",
    padding: "40px",
    borderRadius: "16px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
    maxWidth: "500px",
    width: "100%",
  },
  title: { color: "#1a4d2e", marginBottom: "10px", textAlign: "center" },
  sub: {
    color: "#666",
    fontSize: "14px",
    textAlign: "center",
    marginBottom: "30px",
  },
  form: { display: "flex", flexDirection: "column", gap: "15px" },
  input: {
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    outline: "none",
    fontSize: "14px",
  },
  row: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" },
  submitBtn: {
    background: "#1a4d2e",
    color: "#fff",
    border: "none",
    padding: "15px",
    borderRadius: "8px",
    fontWeight: "bold",
    cursor: "pointer",
    marginTop: "10px",
  },
};
