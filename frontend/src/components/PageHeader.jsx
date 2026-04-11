// src/components/PageHeader.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import LanguageSwitcher from "./LanguageSwitcher";

export default function PageHeader({ title, subtitle, backLabel, right }) {
  const navigate = useNavigate();

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600&display=swap');
        .ph-root{background:linear-gradient(135deg,#0d3320 0%,#1a5c28 60%,#2d7a3a 100%);padding:28px 40px 36px;color:#fff;font-family:'DM Sans',sans-serif}
        .ph-toprow{display:flex;align-items:center;justify-content:space-between;margin-bottom:24px;flex-wrap:wrap;gap:10px}
        .ph-back{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:rgba(255,255,255,0.7);background:rgba(255,255,255,0.10);border:1px solid rgba(255,255,255,0.18);border-radius:100px;padding:6px 14px;cursor:pointer;font-family:'DM Sans',sans-serif;transition:background 0.18s,color 0.18s}
        .ph-back:hover{background:rgba(255,255,255,0.18);color:#fff}
        .ph-right-slot{display:flex;align-items:center;gap:10px}
        .ph-title{font-family:'DM Serif Display',serif;font-size:36px;font-weight:400;color:#fff;line-height:1.1;margin:0 0 8px 0}
        .ph-subtitle{font-size:14px;color:rgba(255,255,255,0.65);margin:0;line-height:1.5}
        @media(max-width:600px){.ph-root{padding:22px 18px 28px}.ph-title{font-size:28px}}
      `}</style>

      <div className="ph-root">
        <div className="ph-toprow">
          <button className="ph-back" onClick={() => navigate("/dashboard")}>
            {backLabel || "← Dashboard"}
          </button>
          <div className="ph-right-slot">
            {right && right}
            <LanguageSwitcher />
          </div>
        </div>
        <h1 className="ph-title">{title}</h1>
        {subtitle && <p className="ph-subtitle">{subtitle}</p>}
      </div>
    </>
  );
}