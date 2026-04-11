// src/pages/PricePrediction.jsx
import React, { useState } from 'react';
import { Line } from 'react-chartjs-2';
import { useTranslation } from 'react-i18next';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import PageHeader from "../components/PageHeader";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function PricePrediction() {
  const { t } = useTranslation();
  const [cropInput,      setCropInput]      = useState('Wheat');
  const [locationInput,  setLocationInput]  = useState('Mumbai');
  const [selectedMonth,  setSelectedMonth]  = useState('Jan');
  const [displayData,    setDisplayData]    = useState({
    crop:'Wheat', location:'Mumbai', month:'Jan',
    prices:[2200,2250,2300,2400,2450,2550,2600,2700,2650,2500,2450,2400]
  });

  const handleAnalyze = () => {
    let m = 1;
    if (locationInput.toLowerCase().includes('mumbai')) m = 1.2;
    else if (locationInput.toLowerCase().includes('delhi')) m = 1.1;
    else if (locationInput.toLowerCase().includes('pune')) m = 1.05;
    const base = cropInput.toLowerCase().includes('mustard')
      ? [4000,4100,4200,4300,4500,4600,4700,4800,4750,4600,4500,4400]
      : [2100,2150,2200,2300,2400,2500,2600,2700,2650,2500,2400,2350];
    setDisplayData({ crop:cropInput, location:locationInput, month:selectedMonth, prices:base.map(p=>Math.round(p*m)) });
  };

  const data = {
    labels: MONTHS,
    datasets: [{
      label: `${displayData.crop} Trend`,
      data: displayData.prices,
      fill: true,
      borderColor: '#1a5c28',
      backgroundColor: 'rgba(26,92,40,0.08)',
      tension: 0.4,
      pointRadius:          (ctx) => MONTHS[ctx.dataIndex] === displayData.month ? 8 : 4,
      pointBackgroundColor: (ctx) => MONTHS[ctx.dataIndex] === displayData.month ? '#f59e0b' : '#fff',
    }]
  };
  const options = { responsive:true, maintainAspectRatio:false, plugins:{ legend:{display:false} }, scales:{ y:{beginAtZero:false}, x:{grid:{display:false}} } };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        .pp-root{min-height:100vh;background:#fcfaf5;font-family:'DM Sans',sans-serif;color:#1a2b1a}
        .pp-body{padding:32px 40px}
        .search-bar{display:flex;gap:20px;background:#fff;padding:20px 30px;border-radius:50px;border:1px solid #e0e0e0;box-shadow:0 4px 15px rgba(0,0,0,0.05);margin-bottom:30px;align-items:center;flex-wrap:wrap}
        .inp-group{display:flex;flex-direction:column;min-width:150px;flex:1}
        .inp-lbl{font-size:10px;color:#888;font-weight:700;margin-bottom:6px;letter-spacing:1px;text-transform:uppercase}
        .inp-field{border:1px solid #eee;border-radius:12px;padding:10px 15px;outline:none;background:#fcfaf5;font-size:14px;color:#333;font-family:'DM Sans',sans-serif}
        .analyze-btn{background:#1a5c28;color:#fff;border:none;padding:15px 30px;border-radius:30px;font-weight:700;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:14px;white-space:nowrap}
        .analyze-btn:hover{background:#14491f}
        .pp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:20px}
        .pp-card{background:#fff;padding:25px;border-radius:24px;border:1px solid #eef0ed;box-shadow:0 4px 12px rgba(0,0,0,0.03)}
        .pp-card.dark{background:#1a5c28;color:#fff}
        .pp-card.warn{border-left:5px solid #f59e0b}
        .pp-row{display:flex;justify-content:space-between;align-items:center}
        .pp-badge{background:#e8f5e9;color:#2e7d32;padding:6px 14px;border-radius:20px;font-size:12px;font-weight:700}
        .pp-price{font-family:'DM Serif Display',serif;font-size:40px;margin:10px 0;line-height:1}
        .pp-price-lbl{font-size:12px;opacity:0.8}
        .pp-sentiment{font-size:14px;opacity:0.9;margin-top:8px;line-height:1.5}
        .warn-title{font-family:'DM Serif Display',serif;font-size:17px;color:#b45309;margin:0 0 10px}
        .warn-txt{font-size:14px;color:#78350f;line-height:1.6}
        @media(max-width:600px){.pp-body{padding:20px 18px}}
      `}</style>

      <div className="pp-root">
        <PageHeader title={t("price_title")} subtitle={t("price_sub")} backLabel={t("back_dashboard")} />
        <div className="pp-body">
          <div className="search-bar">
            <div className="inp-group"><label className="inp-lbl">{t("crop_lbl")}</label><input className="inp-field" value={cropInput} onChange={e=>setCropInput(e.target.value)}/></div>
            <div className="inp-group"><label className="inp-lbl">{t("city_lbl")}</label><input className="inp-field" value={locationInput} onChange={e=>setLocationInput(e.target.value)}/></div>
            <div className="inp-group">
              <label className="inp-lbl">{t("month_lbl")}</label>
              <select className="inp-field" value={selectedMonth} onChange={e=>setSelectedMonth(e.target.value)}>
                {MONTHS.map(m=><option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <button className="analyze-btn" onClick={handleAnalyze}>{t("analyze_btn")}</button>
          </div>

          <div className="pp-grid">
            <div className="pp-card" style={{gridColumn:"1 / -1"}}>
              <div className="pp-row">
                <h4 style={{margin:0,fontFamily:"'DM Serif Display',serif",fontSize:18}}>{displayData.crop} — {displayData.location}</h4>
                <span className="pp-badge">{t("focus_month")}: {displayData.month}</span>
              </div>
              <div style={{height:350,marginTop:20}}><Line data={data} options={options}/></div>
            </div>
            <div className="pp-card dark">
              <div className="pp-price-lbl">{t("predicted_price")} {displayData.month.toUpperCase()}</div>
              <div className="pp-price">₹{displayData.prices[MONTHS.indexOf(displayData.month)].toLocaleString()}</div>
              <div className="pp-sentiment">{t("sentiment")}</div>
            </div>
            <div className="pp-card warn">
              <div className="warn-title">⚠ {t("risk_title")}</div>
              <div className="warn-txt">{t("risk_msg")}</div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}