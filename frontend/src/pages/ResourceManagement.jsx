import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import { usePageTranslations } from "../hooks/usePageTranslation";

const RM_STRINGS = {
  pageTitle:"Crop Resource Analyser", pageSub:"AI-powered pesticide & fertilizer recommendations from crop photos",
  backLabel:"← Dashboard", historyBtn:"History", camPanelTitle:"Capture or Upload Crop Photo",
  camPanelSub:"Point at leaves, stems, or the full plant for best results",
  openCamera:"Open Camera", uploadPhoto:"Upload Photo", capture:"Capture",
  stopCamera:"Stop Camera", retake:"Retake", differentPhoto:"Different Photo",
  analyseCrop:"Analyse Crop", analysing:"Analysing…", clear:"Clear",
  analysingTxt:"Analysing your crop…", analysingSubTxt:"Identifying conditions and calculating dosages",
  camPlaceholderTxt:"Open the camera to photograph your crop or upload an image from your device",
  issuesDetected:"Issues Detected", irrigationAdvice:"Irrigation Advice",
  nextSteps:"Prioritised Next Steps", fertilizers:"Fertilizers", pesticides:"Pesticides",
  noFertilizer:"No fertilizer recommendations for this condition.",
  noPesticide:"No pesticide treatment needed — crop looks healthy!",
  histTitle:"Analysis History", close:"Close", noHistory:"No analyses saved yet.",
  errPermission:"Camera permission denied. Please allow camera access in your browser settings.",
  errNoCamera:"No camera found on this device. Please upload a photo instead.",
  errAnalysis:"Analysis failed. Please try again with a clearer crop photo.",
};

const dataURLtoBase64=(d)=>d.split(",")[1];
const dataURLtoMediaType=(d)=>d.split(";")[0].split(":")[1];

const callClaudeVision=async(base64Image,mediaType)=>{
  const systemPrompt=`You are an expert agronomist and crop protection specialist with 20+ years of experience in Indian farming. Analyze the crop image and give precise recommendations. ALWAYS respond with ONLY valid JSON: {"crop":"","growth_stage":"","health_status":"Healthy/Mild Stress/Moderate Stress/Severe Stress","issues_detected":[],"overall_condition":"","fertilizers":[{"name":"","type":"","reason":"","dose_per_acre":"","application_method":"","frequency":"","timing":"","estimated_cost_inr":""}],"pesticides":[{"name":"","active_ingredient":"","target":"","reason":"","dose_per_acre":"","dilution":"","application_method":"","frequency":"","safety_interval_days":"","estimated_cost_inr":""}],"irrigation_advice":"","next_steps":[],"urgency":"Low/Medium/High/Critical"}`;
  const response=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,system:systemPrompt,messages:[{role:"user",content:[{type:"image",source:{type:"base64",media_type:mediaType,data:base64Image}},{type:"text",text:"Analyze this crop image and provide detailed fertilizer and pesticide recommendations with exact dosages for Indian farming conditions."}]}]})});
  const data=await response.json();
  const text=data.content?.map(b=>b.text||"").join("")||"";
  return JSON.parse(text.replace(/```json|```/g,"").trim());
};

const urgencyConfig={Low:{bg:"#eaf4ea",color:"#1a5c28",border:"#b0d8b0"},Medium:{bg:"#f6f2e4",color:"#735c18",border:"#d4c06a"},High:{bg:"#f5eaea",color:"#7a2020",border:"#d4a0a0"},Critical:{bg:"#fde8e8",color:"#6a0000",border:"#f5a0a0"}};
const healthConfig={"Healthy":{dot:"#1a5c28",text:"#1a5c28",bg:"#eaf4ea"},"Mild Stress":{dot:"#786020",text:"#735c18",bg:"#f6f2e4"},"Moderate Stress":{dot:"#a05010",text:"#8a4010",bg:"#fdf0e4"},"Severe Stress":{dot:"#8a2020",text:"#7a1010",bg:"#f5eaea"}};

const RecommendationCard=({item,type})=>(
  <div style={{background:"#fff",border:"1px solid #cfe3cf",borderRadius:12,overflow:"hidden",display:"flex",marginBottom:12}}>
    <div style={{width:4,background:type==="fertilizer"?"#1a5c28":"#786020",flexShrink:0}}/>
    <div style={{padding:"16px 18px",flex:1}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8,marginBottom:8}}>
        <div>
          <div style={{fontSize:13,fontWeight:700,color:"#1a2b1a",marginBottom:2}}>{item.name}</div>
          {item.active_ingredient&&<div style={{fontSize:11,color:"#8aaa8a"}}>{item.active_ingredient}</div>}
          {item.type&&<div style={{fontSize:11,color:"#6b906b"}}>{item.type}</div>}
        </div>
        <div style={{fontSize:10,fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",padding:"3px 10px",borderRadius:100,flexShrink:0,background:type==="fertilizer"?"#eaf4ea":"#f6f2e4",color:type==="fertilizer"?"#1a5c28":"#735c18",border:`1px solid ${type==="fertilizer"?"#aad4aa":"#d4c06a"}`}}>
          {type==="fertilizer"?"Fertilizer":"Pesticide"}
        </div>
      </div>
      <div style={{fontSize:12.5,color:"#4a6b4a",marginBottom:12,lineHeight:1.5}}>{item.reason}</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))",gap:8}}>
        {[["📦 Dose/Acre",item.dose_per_acre],item.dilution&&["💧 Dilution",item.dilution],["🚜 Application",item.application_method],["🔁 Frequency",item.frequency],item.timing&&["⏰ Timing",item.timing],item.safety_interval_days&&["🛡 Safety",`${item.safety_interval_days} days`],item.estimated_cost_inr&&["₹ Cost",item.estimated_cost_inr+" / acre"]].filter(Boolean).map(([label,val])=>(
          <div key={label} style={{background:"#f8fbf8",border:"1px solid #e0eee0",borderRadius:8,padding:"8px 10px"}}>
            <div style={{fontSize:10,color:"#8aaa8a",fontWeight:600,letterSpacing:"0.06em",marginBottom:3}}>{label}</div>
            <div style={{fontSize:12,color:"#1a2b1a",fontWeight:500}}>{val}</div>
          </div>
        ))}
      </div>
      {item.target&&<div style={{marginTop:10,fontSize:12,color:"#7a4a20",background:"#fdf4ec",border:"1px solid #e8c890",borderRadius:6,padding:"5px 10px"}}>🎯 Targets: <strong>{item.target}</strong></div>}
    </div>
  </div>
);

export default function ResourceManagement(){
  const navigate=useNavigate();
  const canvasRef=useRef(null);const fileRef=useRef(null);const videoRef=useRef(null);const streamRef=useRef(null);
  const[cameraOn,setCameraOn]=useState(false);const[capturedImg,setCapturedImg]=useState(null);const[analyzing,setAnalyzing]=useState(false);const[result,setResult]=useState(null);const[error,setError]=useState("");const[activeTab,setActiveTab]=useState("fertilizers");const[history,setHistory]=useState([]);const[showHistory,setShowHistory]=useState(false);
  const{t}=usePageTranslations(RM_STRINGS);

  useEffect(()=>{const saved=JSON.parse(localStorage.getItem("crop_analysis_history")||"[]");setHistory(saved);return()=>killStream();},[]);

  const killStream=()=>{if(streamRef.current){streamRef.current.getTracks().forEach(tr=>tr.stop());streamRef.current=null;}};
  const attachStream=(el)=>{if(!el||!streamRef.current)return;el.srcObject=streamRef.current;el.play().catch(()=>{});};
  const videoCallbackRef=(el)=>{videoRef.current=el;if(el)attachStream(el);};

  const startCamera=async()=>{setError("");setCapturedImg(null);setResult(null);killStream();
    try{const ms=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:1280},height:{ideal:720}},audio:false});streamRef.current=ms;setCameraOn(true);if(videoRef.current)attachStream(videoRef.current);}
    catch(err){setError(err.name==="NotAllowedError"?t.errPermission:err.name==="NotFoundError"?t.errNoCamera:"Could not start camera: "+err.message);}
  };
  const stopCamera=()=>{killStream();setCameraOn(false);};
  const capturePhoto=()=>{const video=videoRef.current;const canvas=canvasRef.current;if(!video||!canvas)return;canvas.width=video.videoWidth||640;canvas.height=video.videoHeight||480;canvas.getContext("2d").drawImage(video,0,0,canvas.width,canvas.height);setCapturedImg(canvas.toDataURL("image/jpeg",0.92));stopCamera();setResult(null);};
  const handleFileUpload=(e)=>{const file=e.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=(ev)=>{setCapturedImg(ev.target.result);setResult(null);setError("");};reader.readAsDataURL(file);e.target.value="";};
  const analyzeImage=async()=>{if(!capturedImg)return;setAnalyzing(true);setError("");setResult(null);
    try{const data=await callClaudeVision(dataURLtoBase64(capturedImg),dataURLtoMediaType(capturedImg));setResult(data);setActiveTab("fertilizers");const entry={id:Date.now(),date:new Date().toLocaleDateString("en-IN"),image:capturedImg,result:data};const updated=[entry,...history].slice(0,10);setHistory(updated);localStorage.setItem("crop_analysis_history",JSON.stringify(updated));}
    catch{setError(t.errAnalysis);}setAnalyzing(false);
  };
  const reset=()=>{setCapturedImg(null);setResult(null);setError("");stopCamera();};
  const loadFromHistory=(entry)=>{setCapturedImg(entry.image);setResult(entry.result);setShowHistory(false);setActiveTab("fertilizers");};
  const urgCfg=result?(urgencyConfig[result.urgency]||urgencyConfig.Low):null;
  const healthCfg=result?(healthConfig[result.health_status]||healthConfig["Healthy"]):null;

  return(<><style>{`
    @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600&display=swap');
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
    .ca-root{min-height:100vh;background:#f0f4f0;font-family:'DM Sans',sans-serif;color:#1a2b1a}
    .ca-body{padding:32px 40px;max-width:860px;margin:0 auto;display:flex;flex-direction:column;gap:24px}
    .cam-panel{background:#fff;border:1px solid #cfe3cf;border-radius:14px;overflow:hidden}
    .cam-head{background:#f8fbf8;border-bottom:1px solid #e8f3e8;padding:14px 20px}
    .cam-head-title{font-size:13px;font-weight:600;color:#1a2b1a}
    .cam-head-sub{font-size:11.5px;color:#8aaa8a;margin-top:2px}
    .cam-viewport{position:relative;background:#0d1f0d;min-height:300px;display:flex;align-items:center;justify-content:center;overflow:hidden}
    .cam-video{width:100%;height:360px;object-fit:cover;display:block}
    .cam-img{width:100%;max-height:360px;object-fit:contain;display:block}
    .cam-placeholder{display:flex;flex-direction:column;align-items:center;gap:12px;padding:56px 20px;text-align:center}
    .cam-ph-ico{font-size:56px;opacity:0.2}
    .cam-ph-txt{font-size:13.5px;color:rgba(255,255,255,0.3);line-height:1.7}
    .shutter-wrap{position:absolute;bottom:0;left:0;right:0;display:flex;justify-content:center;padding:16px;background:linear-gradient(to top,rgba(0,0,0,0.55),transparent)}
    .shutter-btn{width:66px;height:66px;border-radius:50%;background:rgba(255,255,255,0.92);border:4px solid #fff;cursor:pointer;font-size:24px;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 16px rgba(0,0,0,0.45);transition:transform 0.12s}
    .shutter-btn:hover{transform:scale(1.08)}.shutter-btn:active{transform:scale(0.96)}
    .cam-actions{padding:16px 20px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;border-top:1px solid #e8f3e8}
    .btn-primary{background:#1a5c28;color:#fff;border:none;border-radius:7px;padding:10px 20px;font-size:13.5px;font-weight:600;cursor:pointer;font-family:'DM Sans',sans-serif;transition:background 0.15s;display:inline-flex;align-items:center;gap:7px;white-space:nowrap}
    .btn-primary:hover:not(:disabled){background:#14491f}.btn-primary:disabled{background:#92b092;cursor:not-allowed}
    .btn-secondary{background:#fff;color:#1a5c28;border:1.5px solid #bdd6bd;border-radius:7px;padding:9px 18px;font-size:13.5px;font-weight:600;cursor:pointer;font-family:'DM Sans',sans-serif;display:inline-flex;align-items:center;gap:7px;white-space:nowrap}
    .btn-secondary:hover{background:#f0f8f0}
    .btn-ghost{background:#fff;color:#8a2020;border:1.5px solid #e0a0a0;border-radius:7px;padding:9px 16px;font-size:13px;font-weight:500;cursor:pointer;font-family:'DM Sans',sans-serif}
    .btn-ghost:hover{background:#fdf0f0}
    .err-box{font-size:13px;color:#7a2828;background:#fdf0f0;border:1px solid #e8b0b0;border-radius:8px;padding:11px 16px}
    .analyzing-box{background:#fff;border:1px solid #cfe3cf;border-radius:14px;padding:48px 20px;text-align:center}
    .spin-ring{width:46px;height:46px;border-radius:50%;border:3px solid #d8ecd8;border-top-color:#1a5c28;animation:spin 0.85s linear infinite;margin:0 auto 16px}
    @keyframes spin{to{transform:rotate(360deg)}}
    .analyzing-txt{font-size:15px;color:#1a2b1a;font-weight:500}.analyzing-sub{font-size:12.5px;color:#8aaa8a;margin-top:5px}
    .result-card{background:#fff;border:1px solid #cfe3cf;border-radius:14px;overflow:hidden}
    .result-hero{background:#1a5c28;padding:20px 24px;display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:12px}
    .result-crop{font-family:'DM Serif Display',serif;font-size:26px;color:#fff;font-style:italic}
    .result-stage{font-size:12px;color:rgba(255,255,255,0.55);margin-top:3px}
    .result-body{padding:20px 24px;display:flex;flex-direction:column;gap:14px}
    .badge-pill{display:inline-flex;align-items:center;gap:6px;border-radius:100px;padding:5px 12px}
    .info-block{background:#f8fbf8;border:1px solid #e0eee0;border-radius:9px;padding:12px 14px;font-size:13px;color:#4a6b4a;line-height:1.6}
    .info-lbl{font-size:10.5px;text-transform:uppercase;letter-spacing:0.10em;color:#8aaa8a;font-weight:600;margin-bottom:7px}
    .tag-list{display:flex;flex-wrap:wrap;gap:6px}
    .issue-tag{font-size:12px;padding:4px 12px;border-radius:100px;background:#fdf0e8;color:#7a4010;border:1px solid #e8c080}
    .irr-note{font-size:13px;color:#1a4060;background:#eaf4fc;border:1px solid #a8d0f0;border-radius:8px;padding:10px 14px;line-height:1.6}
    .step-row{display:flex;gap:10px;align-items:flex-start;font-size:13px;color:#1a2b1a;line-height:1.5}
    .step-num{width:20px;height:20px;border-radius:50%;background:#1a5c28;color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:2px}
    .rec-tabs{background:#e8f0e8;border-bottom:1px solid #c5dbc5;display:flex}
    .rec-tab{padding:12px 22px;font-size:13px;font-weight:600;color:#6b906b;cursor:pointer;border-bottom:2.5px solid transparent;background:none;border-left:none;border-right:none;border-top:none;font-family:'DM Sans',sans-serif;transition:color 0.15s,border-color 0.15s}
    .rec-tab.active{color:#1a5c28;border-bottom-color:#1a5c28}
    .rec-content{padding:20px}
    .no-rec{text-align:center;padding:32px 20px;font-size:13.5px;color:#aac8aa;font-style:italic}
    .hist-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.45);z-index:200;display:flex;justify-content:flex-end}
    .hist-panel{background:#f0f4f0;width:320px;max-width:90vw;height:100%;overflow-y:auto;display:flex;flex-direction:column}
    .hist-head{background:linear-gradient(160deg,#064e3b,#047857);padding:20px;display:flex;align-items:center;justify-content:space-between;flex-shrink:0}
    .hist-title{font-family:'DM Serif Display',serif;font-size:20px;color:#fff;font-style:italic}
    .hist-close{background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.2);color:#fff;border-radius:6px;padding:5px 11px;font-size:13px;cursor:pointer;font-family:'DM Sans',sans-serif}
    .hist-body{padding:16px;flex:1;display:flex;flex-direction:column;gap:12px}
    .hist-item{background:#fff;border:1px solid #cfe3cf;border-radius:11px;overflow:hidden;cursor:pointer;transition:box-shadow 0.14s}
    .hist-item:hover{box-shadow:0 4px 16px rgba(26,92,40,0.10)}
    .hist-img{width:100%;height:90px;object-fit:cover;display:block;background:#1a2b1a}
    .hist-info{padding:10px 12px}
    .hist-crop{font-size:13.5px;font-weight:600;color:#1a2b1a}
    .hist-date{font-size:11px;color:#8aaa8a;margin-top:2px}
    .hist-empty{text-align:center;padding:48px 20px;font-size:13px;color:#aac8aa;font-style:italic}
    @media(max-width:600px){.ca-body{padding-left:18px;padding-right:18px;padding-top:22px}.cam-video{height:260px}}
  `}</style>

  <div className="ca-root">
    <PageHeader
      title={t.pageTitle}
      subtitle={t.pageSub}
      backLabel={t.backLabel}
      right={<button style={{background:"rgba(255,255,255,0.10)",border:"1px solid rgba(255,255,255,0.18)",color:"rgba(255,255,255,0.82)",borderRadius:7,padding:"7px 16px",fontSize:12.5,fontWeight:500,cursor:"pointer",fontFamily:"'DM Sans',sans-serif"}} onClick={()=>setShowHistory(true)}>📋 {t.historyBtn} ({history.length})</button>}
    />

    <div className="ca-body">
      <div className="cam-panel">
        <div className="cam-head">
          <div className="cam-head-title">{t.camPanelTitle}</div>
          <div className="cam-head-sub">{t.camPanelSub}</div>
        </div>
        <div className="cam-viewport">
          {cameraOn&&<video ref={videoCallbackRef} autoPlay playsInline muted className="cam-video"/>}
          {!cameraOn&&capturedImg&&<img src={capturedImg} alt="Captured crop" className="cam-img"/>}
          {!cameraOn&&!capturedImg&&<div className="cam-placeholder"><div className="cam-ph-ico">📷</div><div className="cam-ph-txt">{t.camPlaceholderTxt}</div></div>}
          {cameraOn&&<div className="shutter-wrap"><button className="shutter-btn" onClick={capturePhoto}>📸</button></div>}
        </div>
        <canvas ref={canvasRef} style={{display:"none"}}/>
        <div className="cam-actions">
          {!cameraOn&&!capturedImg&&<><button className="btn-primary" onClick={startCamera}>📷 {t.openCamera}</button><button className="btn-secondary" onClick={()=>fileRef.current?.click()}>📁 {t.uploadPhoto}</button></>}
          {cameraOn&&<><button className="btn-primary" onClick={capturePhoto}>📸 {t.capture}</button><button className="btn-ghost" onClick={stopCamera}>{t.stopCamera}</button></>}
          {!cameraOn&&capturedImg&&!analyzing&&<><button className="btn-primary" onClick={analyzeImage}>🔬 {t.analyseCrop}</button><button className="btn-secondary" onClick={startCamera}>📷 {t.retake}</button><button className="btn-secondary" onClick={()=>fileRef.current?.click()}>📁 {t.differentPhoto}</button><button className="btn-ghost" onClick={reset}>✕ {t.clear}</button></>}
          {!cameraOn&&capturedImg&&analyzing&&<button className="btn-primary" disabled>🔬 {t.analysing}</button>}
          <input ref={fileRef} type="file" accept="image/*" style={{display:"none"}} onChange={handleFileUpload}/>
        </div>
        {error&&<div style={{padding:"0 20px 16px"}}><div className="err-box">⚠ {error}</div></div>}
      </div>

      {analyzing&&<div className="analyzing-box"><div className="spin-ring"/><div className="analyzing-txt">{t.analysingTxt}</div><div className="analyzing-sub">{t.analysingSubTxt}</div></div>}

      {result&&!analyzing&&(
        <div className="result-card">
          <div className="result-hero">
            <div><div className="result-crop">{result.crop}</div><div className="result-stage">{result.growth_stage}</div></div>
            <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
              {healthCfg&&<div className="badge-pill" style={{background:healthCfg.bg}}><div style={{width:8,height:8,borderRadius:"50%",background:healthCfg.dot}}/><span style={{fontSize:12,fontWeight:700,color:healthCfg.text}}>{result.health_status}</span></div>}
              {urgCfg&&<div className="badge-pill" style={{background:urgCfg.bg,border:`1px solid ${urgCfg.border}`}}><span style={{fontSize:12,fontWeight:700,color:urgCfg.color}}>{result.urgency} Urgency</span></div>}
            </div>
          </div>
          <div className="result-body">
            <div className="info-block">{result.overall_condition}</div>
            {result.issues_detected?.length>0&&<div><div className="info-lbl">{t.issuesDetected}</div><div className="tag-list">{result.issues_detected.map((iss,i)=><span key={i} className="issue-tag">{iss}</span>)}</div></div>}
            {result.irrigation_advice&&<div><div className="info-lbl">{t.irrigationAdvice}</div><div className="irr-note">💧 {result.irrigation_advice}</div></div>}
            {result.next_steps?.length>0&&<div><div className="info-lbl">{t.nextSteps}</div><div style={{display:"flex",flexDirection:"column",gap:6}}>{result.next_steps.map((step,i)=><div key={i} className="step-row"><div className="step-num">{i+1}</div><span>{step}</span></div>)}</div></div>}
          </div>
          <div className="rec-tabs">
            <button className={`rec-tab ${activeTab==="fertilizers"?"active":""}`} onClick={()=>setActiveTab("fertilizers")}>🌱 {t.fertilizers} ({result.fertilizers?.length||0})</button>
            <button className={`rec-tab ${activeTab==="pesticides"?"active":""}`} onClick={()=>setActiveTab("pesticides")}>🛡 {t.pesticides} ({result.pesticides?.length||0})</button>
          </div>
          <div className="rec-content">
            {activeTab==="fertilizers"&&(result.fertilizers?.length>0?result.fertilizers.map((f,i)=><RecommendationCard key={i} item={f} type="fertilizer"/>):<div className="no-rec">{t.noFertilizer}</div>)}
            {activeTab==="pesticides"&&(result.pesticides?.length>0?result.pesticides.map((p,i)=><RecommendationCard key={i} item={p} type="pesticide"/>):<div className="no-rec">{t.noPesticide}</div>)}
          </div>
        </div>
      )}
    </div>

    {showHistory&&(
      <div className="hist-overlay" onClick={()=>setShowHistory(false)}>
        <div className="hist-panel" onClick={e=>e.stopPropagation()}>
          <div className="hist-head"><div className="hist-title">{t.histTitle}</div><button className="hist-close" onClick={()=>setShowHistory(false)}>✕ {t.close}</button></div>
          <div className="hist-body">
            {history.length===0?<div className="hist-empty">{t.noHistory}</div>:history.map(entry=>(
              <div key={entry.id} className="hist-item" onClick={()=>loadFromHistory(entry)}>
                <img src={entry.image} alt={entry.result?.crop||"Crop"} className="hist-img"/>
                <div className="hist-info"><div className="hist-crop">{entry.result?.crop||"Unknown Crop"}</div><div className="hist-date">{entry.date} · {entry.result?.health_status}</div></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )}
  </div>
  </>);
}