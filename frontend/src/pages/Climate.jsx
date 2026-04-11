// src/pages/Climate.jsx
import { useState, useEffect, useRef } from "react";
import { getWeather } from "../services/weatherService";
import { usePageTranslations } from "../hooks/usePageTranslation";
import LanguageSwitcher from "../components/LanguageSwitcher";

// ─── HELPER FUNCTIONS (Sitting outside the component) ───────────────────────

const getFarmingAdvice = (weather) => {
  if (!weather?.main) return [];
  const { temp, humidity } = weather.main;
  const windSpeed = weather.wind?.speed || 0;
  const condition = weather.weather[0]?.main?.toLowerCase() || "";
  const advice = [];

  if (condition.includes("rain") || humidity > 80) {
    advice.push({ category: "Irrigation", icon: "💧", status: "skip", label: "Skip Today", detail: "Natural moisture is sufficient. Avoid waterlogging in low-lying fields." });
  } else if (temp > 34 || humidity < 40) {
    advice.push({ category: "Irrigation", icon: "💧", status: "urgent", label: "Irrigate Now", detail: "High evaporation risk. Water crops before 7 AM or after 5 PM." });
  } else {
    advice.push({ category: "Irrigation", icon: "💧", status: "ok", label: "Proceed as Scheduled", detail: "Temperature and moisture levels allow standard irrigation." });
  }

  if (windSpeed > 5) {
    advice.push({ category: "Pesticide Spray", icon: "🌿", status: "skip", label: "Postpone", detail: `Wind at ${windSpeed.toFixed(1)} m/s will cause spray drift. Reschedule for calmer conditions.` });
  } else if (condition.includes("rain")) {
    advice.push({ category: "Pesticide Spray", icon: "🌿", status: "skip", label: "Do Not Spray", detail: "Rainfall will wash off chemicals before they can be absorbed." });
  } else {
    advice.push({ category: "Pesticide Spray", icon: "🌿", status: "ok", label: "Good Window", detail: "Low wind and dry air. Apply in early morning for best uptake." });
  }

  if (condition.includes("clear") && humidity < 60 && temp >= 20 && temp <= 32) {
    advice.push({ category: "Harvesting", icon: "🌾", status: "ok", label: "Proceed", detail: "Clear skies and low humidity are ideal for mechanical harvesting." });
  } else if (condition.includes("rain") || condition.includes("storm")) {
    advice.push({ category: "Harvesting", icon: "🌾", status: "urgent", label: "Halt Operations", detail: "Wet conditions damage grain quality. Secure harvested produce immediately." });
  } else {
    advice.push({ category: "Harvesting", icon: "🌾", status: "caution", label: "Use Caution", detail: "Check soil moisture and compaction before running machinery." });
  }

  if (temp >= 18 && temp <= 30 && humidity >= 50) {
    advice.push({ category: "Sowing", icon: "🫘", status: "ok", label: "Ideal Window", detail: "Germination conditions are optimal. Prioritise moisture-sensitive seeds." });
  } else if (temp < 12) {
    advice.push({ category: "Sowing", icon: "🫘", status: "skip", label: "Too Cold", detail: "Soil too cold for germination. Wait for temperatures above 15 °C." });
  } else {
    advice.push({ category: "Sowing", icon: "🫘", status: "caution", label: "Monitor Closely", detail: "Borderline conditions. Choose hardy or drought-tolerant seed varieties." });
  }

  return advice;
};

const getTimeSchedule = (weather) => {
  if (!weather?.main || !weather?.sys) return [];
  const { temp, humidity } = weather.main;
  const windSpeed = weather.wind?.speed || 0;
  const condition = weather.weather[0]?.main?.toLowerCase() || "";
  const sunriseH = new Date(weather.sys.sunrise * 1000).getHours();
  const sunsetH  = new Date(weather.sys.sunset * 1000).getHours();

  const fmt = (h) => {
    const period = h < 12 ? "AM" : "PM";
    const display = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return `${display}:00 ${period}`;
  };
  const range = (s, e) => `${fmt(s)} – ${fmt(e)}`;
  const schedule = [];

  if (condition.includes("rain") || humidity > 80) {
    schedule.push({ icon: "💧", activity: "Irrigation", windows: [{ type: "avoid", label: "Avoid all day", reason: "Rain / high humidity — soil already saturated" }] });
  } else if (temp > 34 || humidity < 40) {
    schedule.push({ icon: "💧", activity: "Irrigation", windows: [
      { type: "best",  label: range(sunriseH, sunriseH + 2), reason: "Coolest part of day — least evaporation loss" },
      { type: "avoid", label: range(11, 15), reason: "Peak heat — water evaporates before absorption" },
      { type: "ok",    label: range(17, 19), reason: "Evening window — acceptable alternative" },
    ]});
  } else {
    schedule.push({ icon: "💧", activity: "Irrigation", windows: [
      { type: "best", label: range(sunriseH, sunriseH + 3), reason: "Early morning is always optimal" },
      { type: "ok",   label: range(16, sunsetH - 1), reason: "Late afternoon also suitable" },
    ]});
  }

  if (windSpeed > 5 || condition.includes("rain")) {
    schedule.push({ icon: "🌿", activity: "Pesticide Spray", windows: [{ type: "avoid", label: "Postpone entire day", reason: windSpeed > 5 ? `Wind ${windSpeed.toFixed(1)} m/s — drift risk` : "Rain will wash off chemicals" }] });
  } else {
    schedule.push({ icon: "🌿", activity: "Pesticide Spray", windows: [
      { type: "best",  label: range(sunriseH, sunriseH + 3), reason: "Low wind, cool temp — ideal absorption" },
      { type: "avoid", label: range(10, 15), reason: "Heat increases volatility; wind rises midday" },
      { type: "ok",    label: range(16, sunsetH), reason: "Evening window — wind usually calmer" },
    ]});
  }

  if (condition.includes("rain") || condition.includes("storm")) {
    schedule.push({ icon: "🌾", activity: "Harvesting", windows: [{ type: "avoid", label: "Halt all day", reason: "Wet crops and muddy fields risk machinery damage and grain loss" }] });
  } else if (temp > 38) {
    schedule.push({ icon: "🌾", activity: "Harvesting", windows: [
      { type: "best",  label: range(sunriseH, 10), reason: "Before peak heat — safer for operators and machinery" },
      { type: "avoid", label: range(11, 15), reason: "Extreme heat — risk of heat exhaustion and fire in dry fields" },
      { type: "ok",    label: range(16, sunsetH - 1), reason: "Temperature drops — resume operations" },
    ]});
  } else {
    schedule.push({ icon: "🌾", activity: "Harvesting", windows: [
      { type: "best", label: range(9, 13), reason: "Dew has dried, humidity is low — ideal for grain quality" },
      { type: "ok",   label: range(14, sunsetH - 1), reason: "Afternoon continues to be suitable" },
    ]});
  }

  if (temp < 12) {
    schedule.push({ icon: "🫘", activity: "Sowing", windows: [{ type: "avoid", label: "Defer today", reason: "Soil below 12 °C — germination will fail" }] });
  } else if (condition.includes("rain")) {
    schedule.push({ icon: "🫘", activity: "Sowing", windows: [
      { type: "ok",    label: range(sunriseH, 9), reason: "Pre-rain window if soil is ready" },
      { type: "avoid", label: "After rain starts", reason: "Waterlogged soil hinders seed placement" },
    ]});
  } else {
    schedule.push({ icon: "🫘", activity: "Sowing", windows: [
      { type: "best",  label: range(8, 11), reason: "Soil warm, moisture retained from night" },
      { type: "ok",    label: range(15, sunsetH - 1), reason: "Cooler afternoon also works well" },
      { type: "avoid", label: range(11, 14), reason: "Midday heat stresses newly placed seeds" },
    ]});
  }

  if (temp > 38) {
    schedule.push({ icon: "🚜", activity: "Field Work", windows: [
      { type: "best",  label: range(sunriseH, 10), reason: "Cool enough for heavy labour and machinery" },
      { type: "avoid", label: range(11, 16), reason: "Extreme heat — risk to workers and equipment" },
      { type: "ok",    label: range(16, sunsetH), reason: "Temperature eases — field work can resume" },
    ]});
  } else {
    schedule.push({ icon: "🚜", activity: "Field Work", windows: [
      { type: "best", label: range(8, sunsetH - 1), reason: "Daylight with manageable temperature — full working day" },
    ]});
  }

  return schedule;
};

const getWeatherBg = (condition = "", temp = 25) => {
  const c = condition.toLowerCase();
  if (c.includes("rain") || c.includes("drizzle")) return "linear-gradient(135deg,#1e3a5f 0%,#2d6a8f 50%,#4a90b8 100%)";
  if (c.includes("cloud")) return "linear-gradient(135deg,#2c3e50 0%,#4a5568 50%,#718096 100%)";
  if (c.includes("snow")) return "linear-gradient(135deg,#e8eaf6 0%,#c5cae9 50%,#9fa8da 100%)";
  if (c.includes("thunder") || c.includes("storm")) return "linear-gradient(135deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%)";
  if (temp > 35) return "linear-gradient(135deg,#7f1d1d 0%,#c2410c 50%,#ea580c 100%)";
  if (temp < 10) return "linear-gradient(135deg,#1e3a5f 0%,#1e40af 50%,#3b82f6 100%)";
  return "linear-gradient(135deg,#064e3b 0%,#065f46 50%,#047857 100%)";
};

const WeatherIcon = ({ condition = "" }) => {
  const c = condition.toLowerCase();
  const size = 80;
  if (c.includes("rain") || c.includes("drizzle")) {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
        <ellipse cx="38" cy="28" rx="22" ry="14" fill="rgba(255,255,255,0.25)" />
        <ellipse cx="24" cy="32" rx="14" ry="10" fill="rgba(255,255,255,0.2)" />
        <ellipse cx="52" cy="33" rx="12" ry="9" fill="rgba(255,255,255,0.2)" />
        {[20,30,40,50,60].map((x,i) => <line key={i} x1={x} y1={48+i*2} x2={x-4} y2={62+i*2} stroke="#93c5fd" strokeWidth="2.5" strokeLinecap="round"/>)}
      </svg>
    );
  }
  if (c.includes("cloud")) {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
        <ellipse cx="42" cy="32" rx="24" ry="16" fill="rgba(255,255,255,0.3)" />
        <ellipse cx="26" cy="38" rx="16" ry="12" fill="rgba(255,255,255,0.25)" />
        <ellipse cx="56" cy="40" rx="14" ry="11" fill="rgba(255,255,255,0.2)" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
      <circle cx="40" cy="40" r="18" fill="rgba(255,220,80,0.9)" />
      {[0,45,90,135,180,225,270,315].map((angle,i) => {
        const r = (angle*Math.PI)/180;
        return <line key={i} x1={40+22*Math.cos(r)} y1={40+22*Math.sin(r)} x2={40+30*Math.cos(r)} y2={40+30*Math.sin(r)} stroke="rgba(255,220,80,0.8)" strokeWidth="3" strokeLinecap="round"/>;
      })}
    </svg>
  );
};

const statusConfig = {
  ok:      { bar: "#2d7a3a" },
  caution: { bar: "#8a7a35" },
  urgent:  { bar: "#8a3535" },
  skip:    { bar: "#4a6060" },
};

const windowStyle = {
  best:  { bg: "#eaf4ea", border: "#b0d8b0", dot: "#2d6a2d", dotLabel: "#2d6a2d", tag: "Best Time",  tagBg: "#d4edda", tagColor: "#1a5c28" },
  ok:    { bg: "#f2f8f2", border: "#c8dcc8", dot: "#5a8a5a", dotLabel: "#4a7a4a", tag: "Suitable",   tagBg: "#e2f0e2", tagColor: "#3a6a3a" },
  avoid: { bg: "#fdf2f2", border: "#e8c4c4", dot: "#9a3a3a", dotLabel: "#8a2a2a", tag: "Avoid",      tagBg: "#f5dede", tagColor: "#7a2020" },
};

const CLIMATE_TEXT = {
  title: "Climate Intelligence",
  search: "Search for your city...",
  irrigation: "Irrigation",
  pesticide: "Pesticide Spray",
  noLocation: "No location selected",
  emptySub: "Search for your city above to see farming suggestions.",
};

// ─── MAIN COMPONENT ─────────────────────────────────────────────────────────

function Climate() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState("");
  const [time, setTime] = useState(new Date());
  const inputRef = useRef(null);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const { t } = usePageTranslations(CLIMATE_TEXT);

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.continuous = false;
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.replace(/[.,]/g, "");
      setCity(transcript);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const fetchWeather = async () => {
    if (!city.trim()) return;
    setLoading(true);
    setError("");
    try {
      const data = await getWeather(city.trim());
      if (data.cod === "404" || data.cod === 404) { 
        setError("City not found. Please check the spelling."); 
        setWeather(null); 
      }
      else setWeather(data);
    } catch { setError("Failed to fetch weather. Check your connection."); }
    setLoading(false);
  };

  const handleKey = (e) => { if (e.key === "Enter") fetchWeather(); };

  const advice   = getFarmingAdvice(weather);
  const schedule = getTimeSchedule(weather);
  const condition = weather?.weather?.[0]?.main || "";
  const bg = getWeatherBg(condition, weather?.main?.temp);
  const score = advice.length ? Math.round((advice.filter(a => a.status === "ok").length / advice.length) * 100) : 0;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}

        .climate-root { min-height:100vh; background:#f0f4f0; font-family:'DM Sans',sans-serif; color:#1a2b1a; }
        .climate-hero { background:${bg}; padding:48px 40px 56px; position:relative; overflow:hidden; transition:background 1.2s ease; }
        .climate-hero::before { content:''; position:absolute; inset:0; background:url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/svg%3E"); pointer-events:none; }

        .hero-top { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px; position:relative; z-index:1; }
        .brand-pill { display:inline-flex; align-items:center; gap:8px; background:rgba(255,255,255,0.12); border:1px solid rgba(255,255,255,0.2); padding:6px 14px; border-radius:100px; font-size:13px; font-weight:500; color:rgba(255,255,255,0.9); letter-spacing:0.04em; text-transform:uppercase; }
        .hero-top-right { display:flex; align-items:center; gap:12px; }

        .live-badge { display:inline-flex; align-items:center; gap:6px; background:rgba(255,255,255,0.1); border:1px solid rgba(255,255,255,0.15); padding:6px 14px; border-radius:100px; font-size:13px; color:rgba(255,255,255,0.75); }
        .live-dot { width:7px; height:7px; background:#86efac; border-radius:50%; animation:pulse-dot 2s infinite; box-shadow:0 0 6px #86efac; }
        @keyframes pulse-dot{0%,100%{opacity:1}50%{opacity:0.4}}

        .hero-main { margin-top:36px; display:flex; align-items:center; gap:24px; flex-wrap:wrap; position:relative; z-index:1; }
        .temp-display { font-family:'DM Serif Display',serif; font-size:96px; line-height:1; color:#fff; letter-spacing:-2px; text-shadow:0 4px 32px rgba(0,0,0,0.3); }
        .temp-unit { font-size:40px; opacity:0.7; vertical-align:super; }
        .weather-meta { flex:1; min-width:180px; }
        .city-name { font-family:'DM Serif Display',serif; font-size:32px; color:#fff; font-style:italic; }
        .condition-tag { display:inline-block; margin-top:8px; background:rgba(255,255,255,0.15); border:1px solid rgba(255,255,255,0.2); padding:4px 12px; border-radius:6px; font-size:14px; color:rgba(255,255,255,0.85); letter-spacing:0.05em; }
        .stats-row { display:flex; gap:24px; margin-top:16px; padding-top:16px; border-top:1px solid rgba(255,255,255,0.15); flex-wrap:wrap; }
        .stat-item { display:flex; flex-direction:column; gap:3px; }
        .stat-label { font-size:11px; text-transform:uppercase; letter-spacing:0.08em; color:rgba(255,255,255,0.5); }
        .stat-value { font-size:17px; font-weight:600; color:rgba(255,255,255,0.95); }

        .search-section { padding:28px 40px; background:#e8f0e8; border-bottom:1px solid #c8dbc8; display:flex; align-items:center; gap:16px; flex-wrap:wrap; }
        .search-label { font-size:12px; text-transform:uppercase; letter-spacing:0.1em; color:#4a6b4a; white-space:nowrap; font-weight:500; }
        
        .search-container { position: relative; flex: 1; max-width: 400px; display: flex; align-items: center; }
        .search-input { width: 100%; min-width:180px; background:#fff; border:1.5px solid #c0d8c0; border-radius:8px; padding:11px 16px; padding-right: 45px; font-size:15px; color:#1a2b1a; font-family:'DM Sans',sans-serif; outline:none; transition:border-color 0.2s; }
        .search-input::placeholder { color:#8aaa8a; }
        .search-input:focus { border-color:#3a7a3a; }
        
        .voice-btn { position: absolute; right: 12px; background: none; border: none; cursor: pointer; color: ${isListening ? '#ef4444' : '#8aaa8a'}; display: flex; align-items: center; justify-content: center; transition: color 0.2s; padding: 5px; }
        .voice-btn:hover { color: ${isListening ? '#b91c1c' : '#2d6a2d'}; }
        @keyframes pulse-mic { 0% { opacity: 1; } 50% { opacity: 0.5; } 100% { opacity: 1; } }
        .mic-active { animation: pulse-mic 1.5s infinite; }

        .search-btn { background:#2d6a2d; color:#fff; border:none; border-radius:8px; padding:11px 28px; font-size:14px; font-weight:600; letter-spacing:0.04em; cursor:pointer; font-family:'DM Sans',sans-serif; transition:background 0.2s,transform 0.15s; }
        .search-btn:hover { background:#235a23; transform:translateY(-1px); }
        .search-btn:disabled { background:#9ab09a; cursor:not-allowed; transform:none; }
        .error-msg { font-size:13px; color:#7a3030; width:100%; }

        /* content layout */
        .content-area { padding:36px 40px; display:flex; flex-direction:column; gap:40px; }
        .section-heading { font-family:'DM Serif Display',serif; font-size:22px; color:#1a2b1a; margin-bottom:16px; font-weight:400; }
        .section-sub { font-size:13px; color:#6b906b; margin-top:-10px; margin-bottom:16px; }

        .schedule-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(300px,1fr)); gap:16px; }
        .sched-card { background:#fff; border:1px solid #d0e4d0; border-radius:14px; overflow:hidden; }
        .sched-card-head { display:flex; align-items:center; gap:10px; padding:16px 18px 14px; border-bottom:1px solid #eaf3ea; }
        .sched-icon { font-size:20px; }
        .sched-activity { font-size:14px; font-weight:600; color:#1a2b1a; letter-spacing:0.01em; }
        .sched-windows { padding:4px 0 8px; }
        .win-row { display:flex; align-items:flex-start; gap:12px; padding:12px 18px; border-bottom:1px solid #f2f7f2; position:relative; }
        .win-row:last-child { border-bottom:none; }
        .win-dot-col { display:flex; flex-direction:column; align-items:center; padding-top:4px; gap:0; flex-shrink:0; }
        .win-dot { width:10px; height:10px; border-radius:50%; flex-shrink:0; }
        .win-line { width:2px; flex:1; min-height:20px; background:#e0ece0; margin-top:4px; }
        .win-body { flex:1; }
        .win-time-row { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:4px; }
        .win-time { font-size:15px; font-weight:700; color:#1a2b1a; letter-spacing:-0.01em; }
        .win-tag { font-size:10px; font-weight:700; letter-spacing:0.08em; text-transform:uppercase; padding:3px 9px; border-radius:100px; }
        .win-reason { font-size:12.5px; color:#5a7a5a; line-height:1.5; }

        .suitability-card { background:#fff; border:1px solid #d0e4d0; border-radius:16px; padding:24px 28px; }
        .suit-header { display:flex; justify-content:space-between; align-items:center; margin-bottom:20px; flex-wrap:wrap; gap:8px; }
        .suit-score { font-family:'DM Serif Display',serif; font-size:42px; color:#2d6a2d; }
        .suit-bar-track { width:100%; height:6px; background:#d8ecd8; border-radius:100px; overflow:hidden; margin-bottom:12px; }
        .suit-bar-fill { height:100%; border-radius:100px; background:linear-gradient(90deg,#2d6a2d,#5aad5a); transition:width 1s ease; }
        .suit-legend { display:flex; gap:20px; flex-wrap:wrap; }
        .legend-item { display:flex; align-items:center; gap:6px; font-size:12px; color:#6b906b; }
        .legend-dot { width:8px; height:8px; border-radius:50%; }

        .advice-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(260px,1fr)); gap:16px; }
        .advice-card { background:#fff; border:1px solid #d0e4d0; border-radius:14px; overflow:hidden; display:flex; transition:box-shadow 0.2s,transform 0.2s; }
        .advice-card:hover { box-shadow:0 6px 24px rgba(45,106,45,0.10); transform:translateY(-2px); }
        .card-bar { width:4px; flex-shrink:0; }
        .card-inner { padding:20px 20px 20px 18px; display:flex; flex-direction:column; gap:10px; flex:1; }
        .card-top { display:flex; align-items:center; justify-content:space-between; }
        .card-icon { font-size:22px; line-height:1; }
        .card-pill { font-size:11px; font-weight:600; letter-spacing:0.06em; text-transform:uppercase; padding:4px 10px; border-radius:100px; border:1px solid; }
        .pill-ok { background:#eaf4ea; color:#2d6a2d; border-color:#b0d8b0; }
        .pill-caution { background:#f6f2e6; color:#786020; border-color:#d8c87a; }
        .pill-urgent { background:#f5eaea; color:#782020; border-color:#d8a0a0; }
        .pill-skip { background:#eaf0f0; color:#3a6060; border-color:#a0c8c8; }
        .card-category { font-size:11px; text-transform:uppercase; letter-spacing:0.1em; color:#8aaa8a; font-weight:500; }
        .card-label { font-family:'DM Serif Display',serif; font-size:19px; color:#1a2b1a; line-height:1.2; }
        .card-detail { font-size:13.5px; line-height:1.6; color:#4a6b4a; }

        .empty-state { text-align:center; padding:80px 20px; border:1px dashed #c0d8c0; border-radius:16px; }
        .empty-icon { font-size:56px; opacity:0.3; animation:float 4s ease-in-out infinite; }
        @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
        .empty-title { font-family:'DM Serif Display',serif; font-size:26px; color:#8aaa8a; margin-top:12px; font-style:italic; }
        .empty-sub { font-size:14px; color:#8aaa8a; margin-top:6px; }

        .spinner { display:inline-block; width:14px; height:14px; border:2px solid rgba(255,255,255,0.3); border-top-color:#fff; border-radius:50%; animation:spin 0.8s linear infinite; }
        @keyframes spin{to{transform:rotate(360deg)}}

        @media(max-width:600px){
          .climate-hero{padding:32px 20px 40px}
          .search-section,.content-area{padding-left:20px;padding-right:20px}
          .content-area{padding-top:24px}
          .temp-display{font-size:72px}
        }
      `}</style>

      <div className="climate-root">
        <div className="climate-hero">
          <div className="hero-top">
            <div className="brand-pill">🌾 AgriSmart · Climate Intelligence</div>
            <div className="hero-top-right">
              <LanguageSwitcher />
              <div className="live-badge">
                <span className="live-dot" />
                {time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </div>
            </div>
          </div>

          {weather?.main ? (
            <div className="hero-main">
              <WeatherIcon condition={condition} />
              <div>
                <div className="temp-display">
                  {Math.round(weather.main.temp)}<span className="temp-unit">°C</span>
                </div>
                <div className="weather-meta">
                  <div className="city-name">{weather.name}, {weather.sys?.country}</div>
                  <div className="condition-tag">{weather.weather[0]?.description}</div>
                  <div className="stats-row">
                    {[
                      ["Feels Like", `${Math.round(weather.main.feels_like)}°C`],
                      ["Humidity",   `${weather.main.humidity}%`],
                      ["Wind",       `${weather.wind?.speed?.toFixed(1)} m/s`],
                      ["Pressure",   `${weather.main.pressure} hPa`],
                    ].map(([l,v]) => (
                      <div key={l} className="stat-item">
                        <span className="stat-label">{l}</span>
                        <span className="stat-value">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ marginTop:40, position:"relative", zIndex:1 }}>
              <div style={{ fontFamily:"'DM Serif Display',serif", fontSize:44, color:"rgba(255,255,255,0.35)", fontStyle:"italic" }}>
                Enter a city to begin
              </div>
              <div style={{ marginTop:8, color:"rgba(255,255,255,0.25)", fontSize:16 }}>
                Real-time climate data and farming insights
              </div>
            </div>
          )}
        </div>

        <div className="search-section">
          <div className="search-label">Your Location</div>
          <div className="search-container">
            <input
              ref={inputRef}
              className="search-input"
              type="text"
              placeholder={isListening ? "Listening..." : "e.g. Pune, Nagpur, Amritsar…"}
              value={city}
              onChange={(e) => setCity(e.target.value)}
              onKeyDown={handleKey}
            />
            <button 
              type="button" 
              className={`voice-btn ${isListening ? 'mic-active' : ''}`}
              onClick={startListening}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
                <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
              </svg>
            </button>
          </div>
          <button className="search-btn" onClick={fetchWeather} disabled={loading || !city.trim()}>
            {loading ? <span className="spinner" /> : "Fetch Weather"}
          </button>
          {error && <div className="error-msg">⚠ {error}</div>}
        </div>

        <div className="content-area">
          {weather?.main ? (
            <>
              <div>
                <div className="section-heading">Today's Farming Schedule</div>
                <div className="section-sub">Best & avoid time windows based on today's live weather</div>
                <div className="schedule-grid">
                  {schedule.map((item, si) => (
                    <div key={si} className="sched-card">
                      <div className="sched-card-head">
                        <span className="sched-icon">{item.icon}</span>
                        <span className="sched-activity">{item.activity}</span>
                      </div>
                      <div className="sched-windows">
                        {item.windows.map((w, wi) => {
                          const s = windowStyle[w.type];
                          const isLast = wi === item.windows.length - 1;
                          return (
                            <div key={wi} className="win-row">
                              <div className="win-dot-col">
                                <div className="win-dot" style={{ background: s.dot }} />
                                {!isLast && <div className="win-line" />}
                              </div>
                              <div className="win-body">
                                <div className="win-time-row">
                                  <span className="win-time">{w.label}</span>
                                  <span className="win-tag" style={{ background: s.tagBg, color: s.tagColor }}>{s.tag}</span>
                                </div>
                                <div className="win-reason">{w.reason}</div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="suitability-card">
                {(() => {
                  const label = score >= 75 ? "Excellent for Farming" : score >= 50 ? "Moderately Suitable" : "Challenging Conditions";
                  return (
                    <>
                      <div className="suit-header">
                        <div>
                          <div className="section-heading" style={{ marginBottom:4 }}>Overall Farm Suitability</div>
                          <div style={{ fontSize:14, color:"#6b906b" }}>{label}</div>
                        </div>
                        <div className="suit-score">{score}%</div>
                      </div>
                      <div className="suit-bar-track">
                        <div className="suit-bar-fill" style={{ width:`${score}%` }} />
                      </div>
                      <div className="suit-legend">
                        {[["#2d6a2d","Favourable"],["#786020","Caution"],["#782020","Avoid"]].map(([c,l]) => (
                          <div key={l} className="legend-item">
                            <div className="legend-dot" style={{ background:c }} />{l}
                          </div>
                        ))}
                      </div>
                    </>
                  );
                })()}
              </div>

              <div>
                <div className="section-heading">Activity Recommendations</div>
                <div className="advice-grid">
                  {advice.map((a, i) => {
                    const cfg = statusConfig[a.status] || statusConfig.caution;
                    const pillText = { ok:"Suitable", caution:"Caution", urgent:"Act Now", skip:"Postpone" }[a.status];
                    return (
                      <div key={i} className="advice-card">
                        <div className="card-bar" style={{ background:cfg.bar }} />
                        <div className="card-inner">
                          <div className="card-top">
                            <span className="card-icon">{a.icon}</span>
                            <span className={`card-pill pill-${a.status}`}>{pillText}</span>
                          </div>
                          <div className="card-category">{a.category}</div>
                          <div className="card-label">{a.label}</div>
                          <div className="card-detail">{a.detail}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">🌦️</div>
              <div className="empty-title">{t.noLocation}</div>
              <div className="empty-sub">{t.emptySub}</div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default Climate;