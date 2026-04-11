// src/pages/FarmLedger.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import PageHeader from "../components/PageHeader";

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const getMonthKey   = (d) => { const p=d.split("/"); if(p.length===3){const m=parseInt(p[1])-1,y=parseInt(p[2]);return`${y}-${String(m+1).padStart(2,"0")}`;} return null; };
const getMonthLabel = (k) => { const [y,m]=k.split("-"); return `${MONTHS[parseInt(m)-1]} ${y}`; };
const getYearFromKey= (k) => k.split("-")[0];
const loadRecords   = () => { try{return JSON.parse(localStorage.getItem("farm_records")||"[]");}catch{return[];} };
const loadNotes     = () => { try{return JSON.parse(localStorage.getItem("farm_month_notes")||"{}");}catch{return{};} };

export default function FarmLedger() {
  const navigate = useNavigate();
  const { t }    = useTranslation();
  const now      = new Date();
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}`;

  const [entries,     setEntries]     = useState(()=>loadRecords());
  const [monthNotes,  setMonthNotes]  = useState(()=>loadNotes());
  const [desc,        setDesc]        = useState("");
  const [amount,      setAmount]      = useState("");
  const [type,        setType]        = useState("expense");
  const [activeMonth, setActiveMonth] = useState(currentMonthKey);
  const [view,        setView]        = useState("month");
  const [activeYear,  setActiveYear]  = useState(String(now.getFullYear()));
  const [editingNote, setEditingNote] = useState(false);
  const [noteText,    setNoteText]    = useState("");

  useEffect(()=>{ localStorage.setItem("farm_records",     JSON.stringify(entries));    },[entries]);
  useEffect(()=>{ localStorage.setItem("farm_month_notes", JSON.stringify(monthNotes)); },[monthNotes]);

  const allMonthKeys = [...new Set(entries.map(e=>getMonthKey(e.date)).filter(Boolean))].sort((a,b)=>b.localeCompare(a));
  const monthKeys    = allMonthKeys.includes(currentMonthKey)?allMonthKeys:[currentMonthKey,...allMonthKeys];
  const allYears     = [...new Set(monthKeys.map(getYearFromKey))].sort((a,b)=>b-a);
  const calcTotals   = (ents)=>ents.reduce((acc,c)=>{if(c.type==="sale")acc.sales+=Number(c.amount);else acc.expenses+=Number(c.amount);return acc;},{sales:0,expenses:0});
  const monthEntries = entries.filter(e=>getMonthKey(e.date)===activeMonth);
  const monthTotals  = calcTotals(monthEntries);
  const monthProfit  = monthTotals.sales-monthTotals.expenses;
  const yearMonths   = monthKeys.filter(k=>getYearFromKey(k)===activeYear);
  const yearData     = yearMonths.map(k=>{const ents=entries.filter(e=>getMonthKey(e.date)===k);const tot=calcTotals(ents);return{key:k,label:getMonthLabel(k),...tot,profit:tot.sales-tot.expenses};});
  const yearTotals   = calcTotals(entries.filter(e=>getYearFromKey(getMonthKey(e.date)||"")===activeYear));
  const yearProfit   = yearTotals.sales-yearTotals.expenses;

  const addRecord   = (e)=>{e.preventDefault();if(!desc.trim()||!amount)return;setEntries(prev=>[{id:Date.now(),desc:desc.trim(),amount:parseFloat(amount),type,date:new Date().toLocaleDateString("en-IN")},...prev]);setDesc("");setAmount("");};
  const deleteRecord= (id)=>setEntries(prev=>prev.filter(e=>e.id!==id));
  const openNote    = ()=>{setNoteText(monthNotes[activeMonth]||"");setEditingNote(true);};
  const saveNote    = ()=>{setMonthNotes(prev=>({...prev,[activeMonth]:noteText}));setEditingNote(false);};
  const pctBar      = (v,m)=>m===0?0:Math.min(100,Math.round((v/m)*100));

  return(
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        .fl-wrap{min-height:100vh;background:#f0f4f0;font-family:'DM Sans',sans-serif;color:#1a2b1a}
        .fl-tabs{background:#e8f0e8;border-bottom:1px solid #c5dbc5;padding:0 40px;display:flex}
        .fl-tab{padding:13px 22px;font-size:13px;font-weight:600;color:#6b906b;cursor:pointer;border-bottom:2.5px solid transparent;background:none;border-left:none;border-right:none;border-top:none;font-family:'DM Sans',sans-serif;transition:color 0.15s,border-color 0.15s}
        .fl-tab.active{color:#1a5c28;border-bottom-color:#1a5c28}
        .fl-body{padding:32px 40px;display:flex;flex-direction:column;gap:28px}
        .month-nav{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
        .month-lbl{font-size:11px;text-transform:uppercase;letter-spacing:0.10em;color:#4a6b4a;font-weight:600;white-space:nowrap}
        .month-pills{display:flex;gap:7px;flex-wrap:wrap}
        .month-pill{padding:6px 14px;border-radius:100px;border:1px solid #c5dbc5;background:#fff;font-size:12.5px;color:#4a6b4a;cursor:pointer;font-family:'DM Sans',sans-serif;font-weight:500;transition:background 0.14s,color 0.14s,border-color 0.14s}
        .month-pill.active{background:#1a5c28;color:#fff;border-color:#1a5c28}
        .month-pill:hover:not(.active){background:#e8f0e8;border-color:#aacaaa}
        .year-pill{padding:6px 18px;border-radius:100px;border:1px solid #c5dbc5;background:#fff;font-size:13px;color:#4a6b4a;cursor:pointer;font-family:'DM Sans',sans-serif;font-weight:600;transition:background 0.14s,color 0.14s}
        .year-pill.active{background:#1a5c28;color:#fff;border-color:#1a5c28}
        .stats-row{display:flex;gap:14px;flex-wrap:wrap}
        .stat-card{flex:1;min-width:130px;background:#fff;border:1px solid #cfe3cf;border-radius:13px;padding:18px 20px}
        .stat-card.profit{background:#1a5c28;border-color:#1a5c28}
        .stat-lbl{font-size:10px;text-transform:uppercase;letter-spacing:0.10em;color:#8aaa8a;font-weight:600;margin-bottom:6px}
        .stat-card.profit .stat-lbl{color:rgba(255,255,255,0.55)}
        .stat-val{font-family:'DM Serif Display',serif;font-size:26px;color:#1a2b1a;line-height:1}
        .stat-card.profit .stat-val{color:#fff}
        .stat-val.red{color:#8a2020}.stat-val.green{color:#1a5c28}.stat-val.neg{color:#c0392b}
        .note-card{background:#fffdf0;border:1px solid #e8dc9a;border-radius:13px;padding:16px 20px}
        .note-toprow{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
        .note-head{font-size:11px;text-transform:uppercase;letter-spacing:0.10em;color:#9a8a30;font-weight:600}
        .note-edit-btn{font-size:11.5px;font-weight:600;color:#9a7a10;cursor:pointer;background:rgba(200,180,60,0.12);border:1px solid #d8c060;border-radius:5px;padding:3px 10px;font-family:'DM Sans',sans-serif}
        .note-text{font-size:13.5px;color:#5a4a10;line-height:1.6;white-space:pre-wrap}
        .note-empty{font-size:13px;color:#b8a860;font-style:italic}
        .note-textarea{width:100%;border:1px solid #d8c060;border-radius:7px;padding:10px 12px;font-size:13.5px;color:#5a4a10;font-family:'DM Sans',sans-serif;resize:vertical;min-height:80px;background:#fffef5;outline:none;line-height:1.6}
        .note-save-btn{margin-top:8px;background:#786020;color:#fff;border:none;border-radius:6px;padding:7px 18px;font-size:13px;font-weight:600;cursor:pointer;font-family:'DM Sans',sans-serif}
        .fl-form{background:#fff;border:1px solid #cfe3cf;border-radius:13px;padding:20px;display:flex;gap:10px;flex-wrap:wrap;align-items:center}
        .fl-form-title{font-size:11px;text-transform:uppercase;letter-spacing:0.10em;color:#6b906b;font-weight:600;width:100%;margin-bottom:2px}
        .fl-inp{flex:1;min-width:140px;padding:9px 13px;border:1.5px solid #bdd6bd;border-radius:7px;font-size:13.5px;color:#1a2b1a;font-family:'DM Sans',sans-serif;background:#fff;outline:none}
        .fl-inp:focus{border-color:#1a5c28}
        .fl-sel{padding:9px 13px;border:1.5px solid #bdd6bd;border-radius:7px;font-size:13.5px;color:#1a2b1a;background:#fff;font-family:'DM Sans',sans-serif;outline:none;cursor:pointer}
        .fl-add-btn{background:#1a5c28;color:#fff;border:none;border-radius:7px;padding:9px 22px;font-size:13.5px;font-weight:600;cursor:pointer;font-family:'DM Sans',sans-serif;white-space:nowrap}
        .fl-add-btn:hover{background:#14491f}
        .entries-card{background:#fff;border:1px solid #cfe3cf;border-radius:13px;overflow:hidden}
        .entries-head{padding:16px 20px 14px;border-bottom:1px solid #e8f3e8;background:#f8fbf8;display:flex;align-items:center;justify-content:space-between}
        .entries-title{font-size:13px;font-weight:600;color:#1a2b1a}.entries-count{font-size:12px;color:#8aaa8a}
        .entry-row{display:flex;align-items:center;justify-content:space-between;padding:13px 20px;border-bottom:1px solid #f2f7f2;gap:12px}
        .entry-row:last-child{border-bottom:none}
        .entry-date{font-size:10.5px;color:#aaa;margin-bottom:2px}
        .entry-desc{font-size:14px;color:#1a2b1a;font-weight:500}
        .entry-amt{font-size:15px;font-weight:700;white-space:nowrap}
        .entry-amt.sale{color:#1a5c28}.entry-amt.expense{color:#8a2020}
        .del-btn{background:none;border:none;cursor:pointer;color:#c8b0b0;font-size:14px;padding:4px;border-radius:4px;transition:color 0.15s;flex-shrink:0}
        .del-btn:hover{color:#8a2020}
        .no-entries{padding:40px 20px;text-align:center;color:#aac8aa;font-size:13.5px;font-style:italic}
        .year-report-card{background:#fff;border:1px solid #cfe3cf;border-radius:13px;overflow:hidden}
        .yr-head{padding:16px 20px 14px;background:#f8fbf8;border-bottom:1px solid #e8f3e8;display:flex;align-items:center;justify-content:space-between}
        .yr-head-title{font-family:'DM Serif Display',serif;font-size:18px;color:#1a2b1a;font-weight:400}
        .yr-head-year{font-size:12px;color:#8aaa8a;font-weight:500}
        .yr-month-row{display:flex;align-items:center;padding:14px 20px;border-bottom:1px solid #f2f7f2;gap:16px;cursor:pointer;transition:background 0.12s}
        .yr-month-row:last-child{border-bottom:none}.yr-month-row:hover{background:#f8fbf8}
        .yr-month-name{font-size:13.5px;font-weight:600;color:#1a2b1a;min-width:130px;flex-shrink:0}
        .yr-bars{flex:1;display:flex;flex-direction:column;gap:5px}
        .yr-bar-row{display:flex;align-items:center;gap:8px}
        .yr-bar-lbl{font-size:10px;color:#8aaa8a;width:44px;flex-shrink:0;text-align:right}
        .yr-bar-track{flex:1;height:6px;background:#eaf3ea;border-radius:100px;overflow:hidden}
        .yr-bar-fill{height:100%;border-radius:100px;transition:width 0.6s ease}
        .yr-bar-fill.sale{background:#1a5c28}.yr-bar-fill.expense{background:#a02020}
        .yr-profit{font-size:13.5px;font-weight:700;min-width:90px;text-align:right;flex-shrink:0}
        .yr-profit.pos{color:#1a5c28}.yr-profit.neg{color:#8a2020}
        .yr-footer{background:#1a5c28;padding:20px;display:flex}
        .yr-foot-item{flex:1;text-align:center}
        .yr-foot-item+.yr-foot-item{border-left:1px solid rgba(255,255,255,0.15)}
        .yr-foot-lbl{font-size:10px;text-transform:uppercase;letter-spacing:0.10em;color:rgba(255,255,255,0.5);margin-bottom:5px}
        .yr-foot-val{font-family:'DM Serif Display',serif;font-size:22px;color:#fff}
        .yr-foot-val.neg{color:#f4a0a0}
        .yr-empty{padding:40px;text-align:center;color:#aac8aa;font-size:13.5px;font-style:italic}
        @media(max-width:600px){.fl-tabs,.fl-body{padding-left:18px;padding-right:18px}.yr-month-name{min-width:90px;font-size:12px}.yr-profit{min-width:70px;font-size:12px}}
      `}</style>

      <div className="fl-wrap">
        <PageHeader title={t("ledger_title")} subtitle={t("ledger_sub")} backLabel={t("back_dashboard")} />
        <div className="fl-tabs">
          <button className={`fl-tab ${view==="month"?"active":""}`} onClick={()=>setView("month")}>{t("monthly_view")}</button>
          <button className={`fl-tab ${view==="year" ?"active":""}`} onClick={()=>setView("year")} >{t("yearly_report")}</button>
        </div>
        <div className="fl-body">
          {view==="month"&&(<>
            <div className="month-nav">
              <span className="month-lbl">{t("select_month")}</span>
              <div className="month-pills">
                {monthKeys.map(k=>(<button key={k} className={`month-pill ${activeMonth===k?"active":""}`} onClick={()=>setActiveMonth(k)}>{getMonthLabel(k)}</button>))}
              </div>
            </div>
            <div className="stats-row">
              <div className="stat-card"><div className="stat-lbl">{t("spent")}</div><div className="stat-val red">₹{monthTotals.expenses.toLocaleString()}</div></div>
              <div className="stat-card"><div className="stat-lbl">{t("earned")}</div><div className="stat-val green">₹{monthTotals.sales.toLocaleString()}</div></div>
              <div className="stat-card profit"><div className="stat-lbl">{t("net_profit")}</div><div className={`stat-val ${monthProfit<0?"neg":""}`}>₹{monthProfit.toLocaleString()}</div></div>
            </div>
            <div className="note-card">
              <div className="note-toprow">
                <span className="note-head">📝 {t("note_for")} {getMonthLabel(activeMonth)}</span>
                {!editingNote&&<button className="note-edit-btn" onClick={openNote}>{monthNotes[activeMonth]?t("edit_note"):t("add_note")}</button>}
              </div>
              {editingNote?(<>
                <textarea className="note-textarea" value={noteText} onChange={e=>setNoteText(e.target.value)} placeholder={t("note_ph")} autoFocus/>
                <div style={{display:"flex",gap:8}}>
                  <button className="note-save-btn" onClick={saveNote}>{t("save_note")}</button>
                  <button className="note-save-btn" style={{background:"#9aa09a"}} onClick={()=>setEditingNote(false)}>{t("cancel")}</button>
                </div>
              </>):monthNotes[activeMonth]?<div className="note-text">{monthNotes[activeMonth]}</div>:<div className="note-empty">{t("no_note")}</div>}
            </div>
            <form className="fl-form" onSubmit={addRecord}>
              <div className="fl-form-title">{t("add_record")}</div>
              <input className="fl-inp" placeholder={t("desc_ph")} value={desc} onChange={e=>setDesc(e.target.value)}/>
              <input className="fl-inp" type="number" placeholder={t("amount_ph")} value={amount} onChange={e=>setAmount(e.target.value)} style={{maxWidth:160}}/>
              <select className="fl-sel" value={type} onChange={e=>setType(e.target.value)}>
                <option value="expense">{t("expense_lbl")}</option>
                <option value="sale">{t("sale_lbl")}</option>
              </select>
              <button type="submit" className="fl-add-btn">{t("add_btn")}</button>
            </form>
            <div className="entries-card">
              <div className="entries-head">
                <span className="entries-title">{t("recent_activity")} — {getMonthLabel(activeMonth)}</span>
                <span className="entries-count">{monthEntries.length} {t("entries_lbl")}</span>
              </div>
              {monthEntries.length===0?<div className="no-entries">{t("no_records")}</div>:monthEntries.map(item=>(
                <div key={item.id} className="entry-row">
                  <div><div className="entry-date">{item.date}</div><div className="entry-desc">{item.desc}</div></div>
                  <span className={`entry-amt ${item.type}`}>{item.type==="sale"?"+":"−"} ₹{Number(item.amount).toLocaleString()}</span>
                  <button className="del-btn" onClick={()=>deleteRecord(item.id)}>✕</button>
                </div>
              ))}
            </div>
          </>)}

          {view==="year"&&(<>
            <div className="month-nav">
              <span className="month-lbl">{t("select_year")}</span>
              {allYears.length===0?<span style={{fontSize:13,color:"#aaa"}}>{t("no_data")}</span>:allYears.map(y=>(
                <button key={y} className={`year-pill ${activeYear===y?"active":""}`} onClick={()=>setActiveYear(y)}>{y}</button>
              ))}
            </div>
            {yearData.length>0&&(<div className="stats-row">
              <div className="stat-card"><div className="stat-lbl">{t("total_spent")}</div><div className="stat-val red">₹{yearTotals.expenses.toLocaleString()}</div></div>
              <div className="stat-card"><div className="stat-lbl">{t("total_earned")}</div><div className="stat-val green">₹{yearTotals.sales.toLocaleString()}</div></div>
              <div className="stat-card profit"><div className="stat-lbl">{t("net_profit")} {activeYear}</div><div className={`stat-val ${yearProfit<0?"neg":""}`}>₹{yearProfit.toLocaleString()}</div></div>
            </div>)}
            <div className="year-report-card">
              <div className="yr-head"><span className="yr-head-title">{t("month_break")}</span><span className="yr-head-year">{activeYear}</span></div>
              {yearData.length===0?<div className="yr-empty">{t("no_year_data")} {activeYear}.</div>:(()=>{
                const maxVal=Math.max(...yearData.flatMap(d=>[d.sales,d.expenses]),1);
                return(<>
                  {yearData.map(d=>(<div key={d.key} className="yr-month-row" onClick={()=>{setActiveMonth(d.key);setView("month");}}>
                    <div className="yr-month-name">{d.label}</div>
                    <div className="yr-bars">
                      <div className="yr-bar-row"><span className="yr-bar-lbl" style={{color:"#1a5c28"}}>{t("earned")}</span><div className="yr-bar-track"><div className="yr-bar-fill sale" style={{width:`${pctBar(d.sales,maxVal)}%`}}/></div><span style={{fontSize:11,color:"#1a5c28",minWidth:72,textAlign:"right"}}>₹{d.sales.toLocaleString()}</span></div>
                      <div className="yr-bar-row"><span className="yr-bar-lbl" style={{color:"#8a2020"}}>{t("spent")}</span><div className="yr-bar-track"><div className="yr-bar-fill expense" style={{width:`${pctBar(d.expenses,maxVal)}%`}}/></div><span style={{fontSize:11,color:"#8a2020",minWidth:72,textAlign:"right"}}>₹{d.expenses.toLocaleString()}</span></div>
                    </div>
                    <div className={`yr-profit ${d.profit>=0?"pos":"neg"}`}>{d.profit>=0?"+":""}₹{d.profit.toLocaleString()}</div>
                  </div>))}
                  <div className="yr-footer">
                    <div className="yr-foot-item"><div className="yr-foot-lbl">{t("total_earned")}</div><div className="yr-foot-val">₹{yearTotals.sales.toLocaleString()}</div></div>
                    <div className="yr-foot-item"><div className="yr-foot-lbl">{t("total_spent")}</div><div className="yr-foot-val">₹{yearTotals.expenses.toLocaleString()}</div></div>
                    <div className="yr-foot-item"><div className="yr-foot-lbl">{t("net_profit")}</div><div className={`yr-foot-val ${yearProfit<0?"neg":""}`}>₹{yearProfit.toLocaleString()}</div></div>
                  </div>
                </>);
              })()}
            </div>
          </>)}
        </div>
      </div>
    </>
  );
}