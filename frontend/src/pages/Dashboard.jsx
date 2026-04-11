// src/pages/Dashboard.jsx
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import logo from "../assets/logo.png";
import { useTranslation } from "react-i18next";
import { Cloud, Leaf, Wrench, FileText, TrendingUp, BookOpen, Thermometer, CheckCircle2 } from "lucide-react";
import LanguageSwitcher from "../components/LanguageSwitcher";

const MODULES = [
  { name:"Logistics & Transport", path:"/transport",  icon:"🚛",        desc:"Direct driver connection to skip high middleman commissions", tag:"0% Commission", tagColor:"#7a1a1a", tagBg:"#f8e4e4" },
  { name:"Climate Intelligence",  path:"/climate",    icon:Cloud,       desc:"View forecasts and rainfall data",             tag:"Live",        tagColor:"#1a6b4a", tagBg:"#e6f4ee" },
  { name:"Crop Selection",        path:"/crop",       icon:Leaf,        desc:"Choose best crop for your land",               tag:"AI Powered",  tagColor:"#5a7a1a", tagBg:"#f0f5e0" },
  { name:"Resources",             path:"/resource",   icon:Wrench,      desc:"Track water, fertilizer & tools",              tag:"Track",       tagColor:"#7a4a10", tagBg:"#fdf2e4" },
  { name:"Gov. Schemes",          path:"/schemes",    icon:FileText,    desc:"Check PM-KISAN and other benefits",            tag:"Updated",     tagColor:"#1a4a7a", tagBg:"#e4eff8" },
  { name:"Price Prediction",      path:"/price",      icon:TrendingUp,  desc:"Market prices for your crops",                 tag:"Real-time",   tagColor:"#6a1a7a", tagBg:"#f5e8fa" },
  { name:"Farm Ledger",           path:"/ledger",     icon:BookOpen,    desc:"Income and expense records",                   tag:"Records",     tagColor:"#2d6a4f", tagBg:"#d8f3dc" },
];

export default function Dashboard() {
  const navigate    = useNavigate();
  const { t, i18n } = useTranslation();
  const user        = JSON.parse(localStorage.getItem("currentUser") || "{}");

  useEffect(() => {
    if (!localStorage.getItem("currentUser")) navigate("/");
  }, [navigate]);

  return (
    <div style={S.page}>
      <nav style={S.nav}>
        <div style={S.navLeft}>
          <img src={logo} alt="logo" style={S.logoImg} />
          <span style={S.brandName}>{t("nav_title")}</span>
        </div>
        <div style={S.navRight}>
          <LanguageSwitcher />
          <button onClick={()=>{ localStorage.removeItem("currentUser"); navigate("/"); }} style={S.logoutBtn}>
            {t("logout")}
          </button>
          <div style={S.avatarWrap}>
            <span style={S.avatarName}>{user?.username || "Farmer"}</span>
          </div>
        </div>
      </nav>

      <div style={S.hero}>
        <div style={S.heroInner}>
          <div>
            <h1 style={S.heroTitle}>{t("hero_title")}</h1>
            <p  style={S.heroSub}>{t("hero_sub")}</p>
          </div>
          <div style={S.heroStats}>
            <div style={S.statCard}>
              <Thermometer size={20} color="#fff" />
              <div style={S.statVal}>{t("temperature")}</div>
              <div style={S.statLbl}>{t("todayWeather")}</div>
            </div>
            <div style={S.statCard}>
              <CheckCircle2 size={20} color="#fff" />
              <div style={S.statVal}>{t("tasksCount")}</div>
              <div style={S.statLbl}>{t("pendingTasks")}</div>
            </div>
          </div>
        </div>
      </div>

      <div style={S.body}>
        <h2 style={S.sectionTitle}>{t("quickLinks")}</h2>
        <div style={S.grid}>
          {MODULES.map((m,i) => {
            const IconComponent = typeof m.icon !== "string" ? m.icon : null;
            const emojiIcon     = typeof m.icon === "string"  ? m.icon : null;
            return (
              <div
                key={i}
                style={S.card}
                onClick={()=>navigate(m.path)}
                onMouseEnter={e=>{ e.currentTarget.style.transform="translateY(-5px)"; e.currentTarget.style.boxShadow="0 12px 30px rgba(0,0,0,0.08)"; }}
                onMouseLeave={e=>{ e.currentTarget.style.transform="translateY(0)";    e.currentTarget.style.boxShadow="0 4px 20px rgba(0,0,0,0.04)"; }}
              >
                <div style={S.cardHeader}>
                  <div style={{...S.iconBox, background:m.tagBg}}>
                    {emojiIcon ? <span style={{fontSize:22}}>{emojiIcon}</span> : <IconComponent size={24} color={m.tagColor}/>}
                  </div>
                  {m.tag && <span style={{...S.cardTag, color:m.tagColor, background:m.tagBg}}>{m.tag}</span>}
                </div>
                <h3 style={S.cardTitle}>{m.name}</h3>
                <p  style={S.cardDesc}>{m.desc}</p>
                <div style={S.cardFooter}>
                  <span style={{...S.openBtn, color:m.tagColor}}>{t("open_module")} →</span>
                </div>
                <div style={{...S.cardAccentLine, background:m.tagColor}} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const S = {
  page:         { minHeight:"100vh", background:"#f8faf8", fontFamily:"sans-serif" },
  nav:          { display:"flex", justifyContent:"space-between", alignItems:"center", padding:"15px 40px", background:"#1a4d2e", color:"white" },
  navLeft:      { display:"flex", alignItems:"center", gap:10 },
  logoImg:      { width:35, height:35, borderRadius:"50%" },
  brandName:    { fontWeight:"bold", fontSize:20 },
  navRight:     { display:"flex", alignItems:"center", gap:14 },
  avatarWrap:   { background:"rgba(255,255,255,0.1)", padding:"5px 15px", borderRadius:20 },
  avatarName:   { fontSize:13, fontWeight:"bold", color:"white" },
  logoutBtn:    { background:"rgba(255,255,255,0.1)", border:"1px solid rgba(255,255,255,0.25)", color:"#fff", borderRadius:8, padding:"6px 14px", fontSize:13, cursor:"pointer" },
  hero:         { background:"#1a4d2e", padding:"50px 40px", color:"#fff", borderTop:"1px solid rgba(255,255,255,0.1)" },
  heroInner:    { maxWidth:1000, margin:"0 auto", display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:20 },
  heroTitle:    { fontSize:32, margin:0 },
  heroSub:      { opacity:0.8, marginTop:10 },
  heroStats:    { display:"flex", gap:15 },
  statCard:     { background:"rgba(255,255,255,0.1)", padding:15, borderRadius:12, minWidth:120, textAlign:"center" },
  statVal:      { fontSize:18, fontWeight:"bold", marginTop:5, color:"#fff" },
  statLbl:      { fontSize:11, opacity:0.7, color:"#fff" },
  body:         { maxWidth:1000, margin:"0 auto", padding:"40px" },
  sectionTitle: { marginBottom:25, color:"#1a2e1a", fontWeight:"bold" },
  grid:         { display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(250px,1fr))", gap:20 },
  card:         { background:"#fff", padding:25, borderRadius:15, border:"1px solid #eee", cursor:"pointer", transition:"transform 0.25s, box-shadow 0.25s", boxShadow:"0 4px 20px rgba(0,0,0,0.04)", position:"relative", overflow:"hidden" },
  cardHeader:   { display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 },
  iconBox:      { width:46, height:46, borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center" },
  cardTag:      { fontSize:11, fontWeight:700, padding:"3px 10px", borderRadius:100, letterSpacing:"0.04em" },
  cardTitle:    { fontSize:17, margin:"0 0 8px", color:"#1a2e1a", fontWeight:"bold" },
  cardDesc:     { fontSize:13, color:"#666", lineHeight:1.5, margin:0 },
  cardFooter:   { marginTop:16 },
  openBtn:      { fontSize:13, fontWeight:600 },
  cardAccentLine:{ position:"absolute", bottom:0, left:0, right:0, height:3 },
};