"use client";


import { useState, useCallback, useEffect, useRef } from "react";

// Ordered by broad linguistic-family closeness:
// Romance → Germanic → Slavic → Turkic → Semitic → Iranian → CJK
const LANGUAGES = [
  { code: "English",               label: "English",   script: "EN", dir: "ltr", font: "inherit" },
  { code: "French",                label: "Français",  script: "FR", dir: "ltr", font: "inherit" },
  { code: "Spanish",               label: "Español",   script: "ES", dir: "ltr", font: "inherit" },
  { code: "German",                label: "Deutsch",   script: "DE", dir: "ltr", font: "inherit" },
  { code: "Russian",               label: "Русский",   script: "РУ", dir: "ltr", font: "'Noto Serif', serif" },
  { code: "Turkish",               label: "Türkçe",    script: "TR", dir: "ltr", font: "inherit" },
  { code: "Arabic",                label: "العربية",   script: "عر", dir: "rtl", font: "'Noto Naskh Arabic', serif" },
  { code: "Persian",               label: "فارسی",     script: "فا", dir: "rtl", font: "'Noto Naskh Arabic', serif" },
  { code: "Korean",                label: "한국어",     script: "한", dir: "ltr", font: "'Noto Sans KR', sans-serif" },
  { code: "Japanese",              label: "日本語",     script: "日", dir: "ltr", font: "'Noto Sans JP', sans-serif" },
  { code: "Chinese (Simplified)",  label: "简体中文",   script: "简", dir: "ltr", font: "'Noto Sans SC', sans-serif" },
  { code: "Chinese (Traditional)", label: "繁體中文",   script: "繁", dir: "ltr", font: "'Noto Sans TC', sans-serif" },
];

const getLang = (code) => LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];

export default function Translator() {
  const [inputText, setInputText]   = useState("");
  const [outputText, setOutputText] = useState("");
  const [fromLang, setFromLang]     = useState("English");
  const [toLang, setToLang]         = useState("Arabic");
  const [loading, setLoading]       = useState(false);
  const [copied, setCopied]         = useState(false);
  const abortRef    = useRef(null);
  const debounceRef = useRef(null);

  // ── Core translation — accepts args directly so it's always fresh ─────────
  const runTranslate = useCallback(async (text, from, to) => {
    if (!text.trim()) return;
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setOutputText("");

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          "x-api-key": process.env.NEXT_PUBLIC_ANTHROPIC_KEY ?? "",
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1024,
          stream: true,
          system: "You are a professional translator. Reply ONLY with the translated text — no preamble, no quotes, no explanation whatsoever.",
          messages: [{ role: "user", content: `Translate from ${from} to ${to}:\n\n${text}` }],
        }),
      });

      if (!res.ok) { setOutputText("API error — check your key."); setLoading(false); return; }

      setLoading(false); // first byte = streaming starts

      const reader  = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const raw = line.slice(6).trim();
          if (raw === "[DONE]") break;
          try {
            const evt = JSON.parse(raw);
            if (evt.type === "content_block_delta" && evt.delta?.type === "text_delta") {
              setOutputText((prev) => prev + evt.delta.text);
            }
          } catch { /* partial JSON — ignore */ }
        }
      }
    } catch (e) {
      if (e.name !== "AbortError") { setOutputText("Translation failed. Please try again."); setLoading(false); }
    }
  }, []);

  // ── Debounce: 300 ms after typing stops ───────────────────────────────────
  useEffect(() => {
    if (!inputText.trim()) { setOutputText(""); return; }
    debounceRef.current = setTimeout(() => runTranslate(inputText, fromLang, toLang), 300);
    return () => clearTimeout(debounceRef.current);
  }, [inputText, fromLang, toLang, runTranslate]);

  const swap = () => {
    setFromLang(toLang); setToLang(fromLang);
    setInputText(outputText); setOutputText(inputText);
  };

  const copy = () => {
    navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const fromMeta = getLang(fromLang);
  const toMeta   = getLang(toLang);

  return (
    <div style={{
      minHeight: "100vh", background: "#f5f0e8",
      fontFamily: "'DM Serif Display', Georgia, serif",
      display: "flex", flexDirection: "column", alignItems: "center",
      padding: "0 16px 48px", position: "relative", overflow: "hidden",
    }}>

      {/* Grain */}
      <svg style={{ position:"fixed",inset:0,width:"100%",height:"100%",opacity:0.035,pointerEvents:"none",zIndex:0 }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="4" stitchTiles="stitch"/>
          <feColorMatrix type="saturate" values="0"/>
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)"/>
      </svg>
      <div style={{ position:"fixed",top:"-120px",right:"-80px",width:"500px",height:"500px",borderRadius:"50%",
        background:"radial-gradient(circle,rgba(192,57,43,0.07) 0%,transparent 70%)",pointerEvents:"none",zIndex:0 }}/>
      <div style={{ position:"fixed",bottom:"-100px",left:"-60px",width:"400px",height:"400px",borderRadius:"50%",
        background:"radial-gradient(circle,rgba(30,60,120,0.05) 0%,transparent 70%)",pointerEvents:"none",zIndex:0 }}/>

      {/* Header */}
      <div style={{
        width:"100%",maxWidth:"860px",borderBottom:"2px solid #1a1a1a",
        paddingTop:"40px",paddingBottom:"18px",marginBottom:"36px",
        display:"flex",justifyContent:"space-between",alignItems:"flex-end",
        position:"relative",zIndex:1,
      }}>
        <div>
          <div style={{ fontSize:"10px",letterSpacing:"4px",color:"#888",marginBottom:"4px",fontFamily:"monospace" }}>
            LANGUAGE STUDIO — EST. 2025
          </div>
          <h1 style={{ margin:0,fontSize:"clamp(36px,6vw,62px)",fontWeight:400,color:"#1a1a1a",lineHeight:1,letterSpacing:"-1px" }}>
            Trans<em style={{ fontStyle:"italic",color:"#c0392b" }}>late</em>
          </h1>
        </div>
        <div style={{ textAlign:"right",paddingBottom:"4px" }}>
          <div style={{ fontSize:"28px",opacity:0.13,lineHeight:1,fontFamily:"serif" }}>
            {fromMeta.script} → {toMeta.script}
          </div>
        </div>
      </div>

      <div style={{ position:"relative",zIndex:1,width:"100%",maxWidth:"860px" }}>

        {/* Language bar */}
        <div style={{ display:"flex",alignItems:"center",gap:"12px",marginBottom:"20px" }}>
          <LangPicker value={fromLang} onChange={setFromLang} exclude={toLang} />
          <button
            onClick={swap} title="Swap languages"
            style={{
              flexShrink:0,width:"44px",height:"44px",
              background:"#1a1a1a",border:"none",
              color:"#f5f0e8",cursor:"pointer",fontSize:"18px",
              display:"flex",alignItems:"center",justifyContent:"center",
              transition:"transform 0.3s cubic-bezier(.34,1.56,.64,1),background 0.2s",
              clipPath:"polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)",
            }}
            onMouseEnter={e=>{ e.currentTarget.style.background="#c0392b"; e.currentTarget.style.transform="rotate(180deg)"; }}
            onMouseLeave={e=>{ e.currentTarget.style.background="#1a1a1a"; e.currentTarget.style.transform="rotate(0deg)"; }}
          >⇄</button>
          <LangPicker value={toLang} onChange={setToLang} exclude={fromLang} alignRight />
        </div>

        {/* Two-panel grid */}
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",border:"2px solid #1a1a1a" }}>

          {/* ── Input ── */}
          <div style={{ borderRight:"1px solid #1a1a1a",display:"flex",flexDirection:"column" }}>
            <PanelHeader dark label={`INPUT / ${fromLang.toUpperCase()}`}
              right={<span style={{ color:"rgba(245,240,232,0.45)",fontSize:"11px",fontFamily:"monospace" }}>{inputText.length}</span>}
            />
            <textarea
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => {
                if (e.key==="Enter"&&(e.ctrlKey||e.metaKey)) {
                  clearTimeout(debounceRef.current); // cancel any pending debounce
                  runTranslate(inputText,fromLang,toLang);
                }
              }}
              placeholder={`Write in ${fromLang}…`}
              dir={fromMeta.dir}
              style={{
                flex:1,minHeight:"220px",padding:"20px",
                background:"transparent",border:"none",outline:"none",
                color:"#1a1a1a",fontSize:"18px",lineHeight:"1.75",
                resize:"none",fontFamily:fromMeta.font,
                width:"100%",boxSizing:"border-box",
                textAlign:fromMeta.dir==="rtl"?"right":"left",
              }}
            />
            <div style={{ padding:"10px 14px",borderTop:"1px solid #e0d8cc",display:"flex",justifyContent:"flex-end",gap:"8px" }}>
              {inputText && <TxtBtn onClick={()=>{ setInputText(""); setOutputText(""); }}>Clear</TxtBtn>}
              <TxtBtn onClick={()=>{ clearTimeout(debounceRef.current); runTranslate(inputText,fromLang,toLang); }} disabled={!inputText.trim()||loading} accent>
                {loading?"Translating…":"Translate ↵"}
              </TxtBtn>
            </div>
          </div>

          {/* ── Output ── */}
          <div style={{ display:"flex",flexDirection:"column",background:"#fff8f0" }}>
            <PanelHeader red label={`OUTPUT / ${toLang.toUpperCase()}`}
              right={outputText && (
                <button onClick={copy} style={{
                  background:"none",border:"none",cursor:"pointer",
                  color:copied?"#ffe082":"rgba(255,255,255,0.65)",
                  fontSize:"11px",letterSpacing:"2px",fontFamily:"monospace",padding:0,transition:"color 0.2s",
                }}>{copied?"COPIED ✓":"COPY"}</button>
              )}
            />

            <div style={{ flex:1,padding:"20px",minHeight:"220px",position:"relative" }}>
              {loading && (
                <div style={{
                  display:"flex",gap:"5px",position:"absolute",top:"22px",
                  left:toMeta.dir==="rtl"?"auto":"20px",
                  right:toMeta.dir==="rtl"?"20px":"auto",
                }}>
                  {[0,1,2,3].map(i=>(
                    <div key={i} style={{
                      width:"3px",height:"20px",background:"#c0392b",
                      borderRadius:"2px",opacity:0.7,
                      animation:`bar 0.9s ease-in-out ${i*0.15}s infinite`,
                    }}/>
                  ))}
                </div>
              )}
              {/*
                RTL bidi fix: `unicode-bidi: plaintext` lets the browser infer
                base direction from content rather than locking it to dir="rtl".
                Combined with textAlign it prevents the LTR-chunk jumble seen
                when streaming Arabic/Persian into a mixed bidi container.
              */}
              <div
                dir={toMeta.dir}
                style={{
                  color:outputText?"#1a1a1a":"rgba(26,26,26,0.2)",
                  fontSize:"18px",lineHeight:"1.75",
                  fontFamily:toMeta.font,
                  whiteSpace:"pre-wrap",
                  minHeight:"100%",
                  unicodeBidi:"plaintext",
                  textAlign:toMeta.dir==="rtl"?"right":"left",
                }}
              >
                {outputText||(!loading&&`${toMeta.script} translation streams here…`)}
              </div>
            </div>

            <div style={{ padding:"10px 16px",borderTop:"1px solid #e0d8cc",
              display:"flex",justifyContent:"space-between",alignItems:"center" }}>
              <span style={{ fontSize:"10px",color:"#aaa",fontFamily:"monospace",letterSpacing:"1px" }}>⌘+↵ to translate</span>
              <span style={{ fontSize:"10px",color:"#aaa",fontFamily:"monospace" }}>
                {outputText.length>0?`${outputText.length} chars`:""}
              </span>
            </div>
          </div>
        </div>

        {/* Language chips */}
        <div style={{ marginTop:"28px",display:"flex",alignItems:"center",gap:"16px" }}>
          <div style={{ flex:1,height:"1px",background:"#1a1a1a" }}/>
          <span style={{ fontSize:"10px",fontFamily:"monospace",letterSpacing:"3px",color:"#888" }}>{LANGUAGES.length} LANGUAGES</span>
          <div style={{ flex:1,height:"1px",background:"#1a1a1a" }}/>
        </div>
        <div style={{ marginTop:"14px",display:"flex",flexWrap:"wrap",gap:"7px",justifyContent:"center" }}>
          {LANGUAGES.map(l=>{
            const active = fromLang===l.code||toLang===l.code;
            return (
              <button key={l.code}
                onClick={()=>{ if(!active) setToLang(l.code); }}
                title={`Translate to ${l.code}`}
                style={{
                  padding:"4px 11px",
                  border:`1px solid ${active?"#1a1a1a":"#ccc"}`,
                  background:active?"#1a1a1a":"transparent",
                  color:active?"#f5f0e8":"#888",
                  fontSize:"12px",fontFamily:"monospace",letterSpacing:"1px",
                  cursor:active?"default":"pointer",transition:"all 0.15s",
                }}
                onMouseEnter={e=>{ if(!active){ e.currentTarget.style.borderColor="#1a1a1a"; e.currentTarget.style.color="#1a1a1a"; }}}
                onMouseLeave={e=>{ if(!active){ e.currentTarget.style.borderColor="#ccc"; e.currentTarget.style.color="#888"; }}}
              >{l.script}</button>
            );
          })}
        </div>
        <p style={{ textAlign:"center",fontSize:"10px",fontFamily:"monospace",color:"#bbb",marginTop:"8px",letterSpacing:"1px" }}>
          CLICK ANY CHIP TO SET AS TARGET LANGUAGE
        </p>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Noto+Serif:wght@400;700&family=Noto+Naskh+Arabic:wght@400;700&family=Noto+Sans+KR:wght@400;500&family=Noto+Sans+SC:wght@400;500&family=Noto+Sans+TC:wght@400;500&family=Noto+Sans+JP:wght@400;500&display=swap');
        @keyframes bar{0%,100%{transform:scaleY(0.35);opacity:0.3}50%{transform:scaleY(1.3);opacity:1}}
        *{box-sizing:border-box}
        textarea::placeholder{color:rgba(26,26,26,0.2)}
        ::-webkit-scrollbar{width:4px}
        ::-webkit-scrollbar-thumb{background:#ccc}
        @media(max-width:560px){
          .grid-panels{grid-template-columns:1fr!important}
        }
      `}</style>
    </div>
  );
}

// ── PanelHeader ──────────────────────────────────────────────────────────────
function PanelHeader({ dark, red, label, right }) {
  return (
    <div style={{
      padding:"10px 16px",borderBottom:"1px solid #1a1a1a",
      display:"flex",justifyContent:"space-between",alignItems:"center",
      background:red?"#c0392b":"#1a1a1a",
    }}>
      <span style={{ color:"#f5f0e8",fontSize:"11px",letterSpacing:"3px",fontFamily:"monospace" }}>{label}</span>
      {right}
    </div>
  );
}

// ── LangPicker — self-contained open/close, ref-based outside-click ──────────
function LangPicker({ value, onChange, exclude, alignRight }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const meta = getLang(value);

  useEffect(() => {
    const close = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div ref={wrapRef} style={{ flex:1,position:"relative" }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width:"100%",padding:"10px 14px",
          background:open?"#1a1a1a":"#fff",
          border:"2px solid #1a1a1a",
          color:open?"#f5f0e8":"#1a1a1a",
          cursor:"pointer",fontSize:"14px",
          display:"flex",alignItems:"center",justifyContent:"space-between",
          fontFamily:"monospace",letterSpacing:"1px",transition:"all 0.15s",
        }}
      >
        <span>{meta.script} {meta.label}</span>
        <span style={{ opacity:0.5,fontSize:"10px" }}>{open?"▲":"▼"}</span>
      </button>

      {open && (
        <div style={{
          position:"absolute",
          top:"calc(100% + 3px)",
          left:alignRight?"auto":0,
          right:alignRight?0:"auto",
          width:"100%",minWidth:"210px",
          background:"#fff",border:"2px solid #1a1a1a",
          zIndex:200,maxHeight:"300px",overflowY:"auto",
          boxShadow:"4px 4px 0 #1a1a1a",
        }}>
          {LANGUAGES.filter(l => l.code !== exclude).map(l => (
            <button
              key={l.code}
              onClick={() => { onChange(l.code); setOpen(false); }}
              style={{
                width:"100%",padding:"10px 14px",
                background:l.code===value?"#1a1a1a":"transparent",
                color:l.code===value?"#f5f0e8":"#1a1a1a",
                border:"none",borderBottom:"1px solid #eee",
                cursor:"pointer",textAlign:"left",
                fontSize:"13px",fontFamily:"monospace",
                display:"flex",gap:"10px",alignItems:"center",
                transition:"background 0.1s",
              }}
              onMouseEnter={e=>{ if(l.code!==value) e.currentTarget.style.background="#f5f0e8"; }}
              onMouseLeave={e=>{ if(l.code!==value) e.currentTarget.style.background="transparent"; }}
            >
              <span style={{ fontSize:"17px",opacity:0.75,fontFamily:l.font,minWidth:"26px" }}>{l.script}</span>
              <span>{l.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── TxtBtn ───────────────────────────────────────────────────────────────────
function TxtBtn({ onClick, disabled, children, accent }) {
  return (
    <button
      onClick={onClick} disabled={disabled}
      style={{
        padding:"6px 16px",
        background:accent&&!disabled?"#1a1a1a":"transparent",
        border:`1px solid ${accent&&!disabled?"#1a1a1a":"#ccc"}`,
        color:accent&&!disabled?"#f5f0e8":"#aaa",
        cursor:disabled?"not-allowed":"pointer",
        fontSize:"11px",letterSpacing:"2px",fontFamily:"monospace",
        transition:"all 0.15s",opacity:disabled?0.4:1,
      }}
      onMouseEnter={e=>{
        if(!disabled&&accent){ e.currentTarget.style.background="#c0392b"; e.currentTarget.style.borderColor="#c0392b"; }
        if(!disabled&&!accent) e.currentTarget.style.color="#1a1a1a";
      }}
      onMouseLeave={e=>{
        if(!disabled&&accent){ e.currentTarget.style.background="#1a1a1a"; e.currentTarget.style.borderColor="#1a1a1a"; }
        if(!disabled&&!accent) e.currentTarget.style.color="#aaa";
      }}
    >{children}</button>
  );
}
