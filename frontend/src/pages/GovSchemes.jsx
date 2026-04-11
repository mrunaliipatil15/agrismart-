// src/pages/GovSchemes.jsx
import React from "react";
import { useTranslation } from "react-i18next";
import PageHeader from "../components/PageHeader";

const SCHEMES = [
  { key:"pmKisan",    desc:"pmKisanDesc",    icon:"💰", color:"#1a5c28", bg:"#eaf4ea" },
  { key:"pmfby",      desc:"pmfbyDesc",      icon:"🌾", color:"#1a4a7a", bg:"#e4eff8" },
  { key:"kcc",        desc:"kccDesc",        icon:"💳", color:"#6a1a7a", bg:"#f5e8fa" },
  { key:"soilHealth", desc:"soilHealthDesc", icon:"🧪", color:"#7a4a10", bg:"#fdf2e4" },
  { key:"pmKusum",    desc:"pmKusumDesc",    icon:"☀️", color:"#7a6a10", bg:"#fdf8e4" },
  { key:"eNam",       desc:"eNamDesc",       icon:"📊", color:"#2d6a4f", bg:"#d8f3dc" },
];

export default function GovSchemes() {
  const { t } = useTranslation();

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        .gs-root{min-height:100vh;background:#f0f4f0;font-family:'DM Sans',sans-serif;color:#1a2b1a}
        .gs-body{padding:32px 40px;max-width:900px;margin:0 auto}
        .gs-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:18px}
        .gs-card{background:#fff;border:1px solid #cfe3cf;border-radius:14px;padding:22px;display:flex;flex-direction:column;gap:14px;transition:box-shadow 0.2s,transform 0.2s}
        .gs-card:hover{box-shadow:0 6px 24px rgba(26,92,40,0.09);transform:translateY(-2px)}
        .gs-card-top{display:flex;align-items:center;justify-content:space-between}
        .gs-icon-box{width:44px;height:44px;border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:22px}
        .gs-active-badge{font-size:10px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;padding:3px 10px;border-radius:100px;background:#eaf4ea;color:#1a5c28;border:1px solid #aad4aa}
        .gs-name{font-family:'DM Serif Display',serif;font-size:18px;color:#1a2b1a;line-height:1.2}
        .gs-desc{font-size:13px;color:#4a6b4a;line-height:1.6;flex:1}
        .gs-actions{display:flex;gap:8px}
        .gs-apply-btn{background:#1a5c28;color:#fff;border:none;border-radius:7px;padding:8px 16px;font-size:12.5px;font-weight:600;cursor:pointer;font-family:'DM Sans',sans-serif;flex:1}
        .gs-apply-btn:hover{background:#14491f}
        .gs-learn-btn{background:#fff;color:#1a5c28;border:1.5px solid #bdd6bd;border-radius:7px;padding:8px 14px;font-size:12.5px;font-weight:600;cursor:pointer;font-family:'DM Sans',sans-serif}
        .gs-coming{text-align:center;margin-top:32px;font-size:13.5px;color:#8aaa8a;font-style:italic;padding:20px}
        @media(max-width:600px){.gs-body{padding:22px 18px}}
      `}</style>

      <div className="gs-root">
        <PageHeader title={t("schemes_title")} subtitle={t("schemes_sub")} backLabel={t("back_dashboard")} />
        <div className="gs-body">
          <div className="gs-grid">
            {SCHEMES.map((s,i)=>(
              <div key={i} className="gs-card">
                <div className="gs-card-top">
                  <div className="gs-icon-box" style={{background:s.bg,color:s.color}}>{s.icon}</div>
                  <span className="gs-active-badge">{t("active_badge")}</span>
                </div>
                <div className="gs-name">{t(s.key)}</div>
                <div className="gs-desc">{t(s.desc)}</div>
                <div className="gs-actions">
                  <button className="gs-apply-btn">{t("apply_now")}</button>
                  <button className="gs-learn-btn">{t("learn_more")}</button>
                </div>
              </div>
            ))}
          </div>
          <div className="gs-coming">{t("coming_soon")}</div>
        </div>
      </div>
    </>
  );
}