"use client";

import { useState, useCallback, useEffect, useLayoutEffect, useRef } from "react";

const LANGUAGES = [
  { code: "en",    label: "English",    script: "EN", dir: "ltr" },
  { code: "fr",    label: "Français",   script: "FR", dir: "ltr" },
  { code: "es",    label: "Español",    script: "ES", dir: "ltr" },
  { code: "de",    label: "Deutsch",    script: "DE", dir: "ltr" },
  { code: "ru",    label: "Русский",    script: "РУ", dir: "ltr" },
  { code: "tr",    label: "Türkçe",     script: "TR", dir: "ltr" },
  { code: "ar",    label: "العربية",    script: "عر", dir: "rtl" },
  { code: "fa",    label: "فارسی",      script: "فا", dir: "rtl" },
  { code: "ko",    label: "한국어",      script: "한", dir: "ltr" },
  { code: "ja",    label: "日本語",      script: "日", dir: "ltr" },
  { code: "zh-CN", label: "简体中文",    script: "简", dir: "ltr" },
  { code: "zh-TW", label: "繁體中文",    script: "繁", dir: "ltr" },
];

const getLang = (code) => LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];

// ── SVG Icon Components ──────────────────────────────────────────────────────

function IconSwap({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 16V4m0 0L3 8m4-4l4 4" />
      <path d="M17 8v12m0 0l4-4m-4 4l-4-4" />
    </svg>
  );
}

function IconClipboard({ size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="2" width="6" height="4" rx="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    </svg>
  );
}

function IconScan({ size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7V5a2 2 0 0 1 2-2h2" />
      <path d="M17 3h2a2 2 0 0 1 2 2v2" />
      <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
      <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
      <line x1="7" y1="12" x2="17" y2="12" />
    </svg>
  );
}

function IconSpeaker({ size = 12, active }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      {active ? (
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" strokeDasharray="2 2" />
      ) : (
        <>
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </>
      )}
    </svg>
  );
}

function IconX({ size = 11 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function IconTranslate({ size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 8l6 6" />
      <path d="M4 14s1-1 4-1 5 2 5 2" />
      <path d="M2 5h12" />
      <path d="M7 2h1" />
      <path d="M22 22l-5-10-5 10" />
      <path d="M14 18h6" />
    </svg>
  );
}

function IconCopy({ size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function IconCheck({ size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function IconChevronUp({ size = 10 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="18 15 12 9 6 15" />
    </svg>
  );
}

function IconChevronDown({ size = 10 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function IconKeyboard({ size = 11 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8" />
    </svg>
  );
}

// ── Backend helpers ──────────────────────────────────────────────────────────

const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 800;

async function fetchWithRetry(url, options, retries = MAX_RETRIES) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, options);
      if (!res.ok) {
        if (attempt < retries) {
          await new Promise(r => setTimeout(r, RETRY_DELAY_MS * (attempt + 1)));
          continue;
        }
        throw new Error(`HTTP ${res.status}`);
      }
      return res;
    } catch (err) {
      if (err.name === "AbortError") throw err;
      if (attempt < retries) {
        await new Promise(r => setTimeout(r, RETRY_DELAY_MS * (attempt + 1)));
        continue;
      }
      throw err;
    }
  }
}

async function translateText(text, from, to, signal) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${from}&tl=${to}&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetchWithRetry(url, { signal });
  const data = await res.json();
  const out = Array.isArray(data?.[0]) ? data[0].map((seg) => seg?.[0] ?? "").join("") : "";
  if (out) return { ok: true, text: out };
  return { ok: false, error: "Translation failed." };
}

async function detectLangFromText(text) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=${encodeURIComponent(text.slice(0, 200))}`;
  const res = await fetchWithRetry(url, {});
  const data = await res.json();
  const detected = typeof data?.[2] === "string" ? data[2] : "";
  return detected ? detected.split("-")[0].toLowerCase() : null;
}

// ── Main Component ───────────────────────────────────────────────────────────

export default function Translator() {
  const [inputText, setInputText]       = useState("");
  const [outputText, setOutputText]     = useState("");
  const [fromLang, setFromLang]         = useState("en");
  const [toLang, setToLang]             = useState("ar");
  const [loading, setLoading]           = useState(false);
  const [copied, setCopied]             = useState(false);
  const [autoDetect, setAutoDetect]     = useState(false);
  const [detectedLang, setDetectedLang] = useState("");
  const [speaking, setSpeaking]         = useState(false);
  const [speakErr, setSpeakErr]         = useState("");
  const abortRef    = useRef(null);
  const debounceRef = useRef(null);
  const fromLangRef = useRef(fromLang);
  const audioRef    = useRef(null);
  const toLangRef   = useRef(toLang);

  useEffect(() => { fromLangRef.current = fromLang; }, [fromLang]);
  useEffect(() => { toLangRef.current   = toLang;   }, [toLang]);

  const runTranslate = useCallback(async (text, from, to) => {
    if (!text.trim()) return;
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setOutputText("");
    try {
      const result = await translateText(text, from, to, controller.signal);
      if (result.ok) {
        setOutputText(result.text);
      } else {
        setOutputText(`Error: ${result.error}`);
      }
    } catch (e) {
      if (e.name !== "AbortError") setOutputText("Translation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  const runDetectThenTranslate = useCallback(async (text) => {
    if (!text.trim()) return;
    try {
      const detectedCode = await detectLangFromText(text);
      if (detectedCode) {
        const match = LANGUAGES.find(
          (l) => l.code === detectedCode || l.code.startsWith(detectedCode)
        );
        if (match && match.code !== toLangRef.current) {
          setFromLang(match.code);
          setDetectedLang(`Detected: ${match.label}`);
          await runTranslate(text, match.code, toLangRef.current);
          return;
        }
      }
    } catch { /* fall through to translate with current lang */ }
    await runTranslate(text, fromLangRef.current, toLangRef.current);
  }, [runTranslate]);

  // Auto-translate debounce on input change
  useEffect(() => {
    if (!inputText.trim()) {
      setOutputText("");
      setDetectedLang("");
      return;
    }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (autoDetect) {
        runDetectThenTranslate(inputText);
      } else {
        runTranslate(inputText, fromLangRef.current, toLangRef.current);
      }
    }, 300);
    return () => clearTimeout(debounceRef.current);
  }, [inputText, autoDetect, runTranslate, runDetectThenTranslate]);

  // Re-translate when languages change (without re-detecting)
  useEffect(() => {
    if (!inputText.trim()) return;
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      runTranslate(inputText, fromLangRef.current, toLangRef.current);
    }, 300);
    return () => clearTimeout(debounceRef.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromLang, toLang]);

  const speak = useCallback((text, langCode) => {
    if (!text.trim()) return;
    setSpeakErr("");
    const synth = window.speechSynthesis;
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    if (synth && (synth.speaking || synth.pending)) synth.cancel();

    const speakNative = () => {
      if (!synth) { setSpeakErr("No audio"); return; }
      let started = false;
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang  = langCode;
      utter.rate  = 0.85;
      utter.pitch = 1;
      // Pick best matching voice if available
      const voices = synth.getVoices();
      const match  = voices.find(v => v.lang.replace("_", "-").startsWith(langCode)) ||
                     voices.find(v => v.lang.replace("_", "-").startsWith(langCode.split("-")[0]));
      if (match) utter.voice = match;
      utter.onstart = () => { started = true; setSpeaking(true); };
      utter.onend   = () => setSpeaking(false);
      utter.onerror = (e) => { setSpeaking(false); if (e.error !== "interrupted" && e.error !== "canceled") setSpeakErr("No audio"); };
      setTimeout(() => {
        synth.speak(utter);
        setTimeout(() => { if (!started) setSpeakErr("No audio"); }, 2500);
      }, 60);
    };

    if (text.length > 200) { speakNative(); return; }

    let failed = false;
    const fail = () => {
      if (failed) return;
      failed = true;
      setSpeaking(false);
      speakNative();
    };
    const audio = new Audio(`/api/tts?tl=${langCode}&q=${encodeURIComponent(text)}`);
    audioRef.current = audio;
    audio.onplay  = () => setSpeaking(true);
    audio.onended = () => setSpeaking(false);
    audio.onerror = fail;
    audio.play().catch(fail);
  }, []);

  const paste = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) setInputText(text);
    } catch {
      // fallback: focus textarea so user can paste manually
    }
  }, []);

  const swap = () => {
    setFromLang(toLang);
    setToLang(fromLang);
    setInputText(outputText);
    setOutputText(inputText);
    setDetectedLang("");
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
      minHeight: "100vh",
      background: "#f5f0e8",
      fontFamily: "Georgia, serif",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      padding: "0 16px 48px",
      position: "relative",
      overflow: "hidden",
    }}>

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
          <div style={{ fontSize:"28px",opacity:0.13,lineHeight:1 }}>
            {fromMeta.script} → {toMeta.script}
          </div>
        </div>
      </div>

      <div style={{ position:"relative",zIndex:1,width:"100%",maxWidth:"860px" }}>

        {/* Language bar */}
        <div style={{ display:"flex",alignItems:"center",gap:"12px",marginBottom:"20px" }}>
          <LangPicker value={fromLang} onChange={(v)=>{ setFromLang(v); setDetectedLang(""); }} exclude={toLang} />
          <button
            onClick={swap} title="Swap languages"
            style={{
              flexShrink:0,width:"44px",height:"44px",
              background:"#1a1a1a",border:"none",
              color:"#f5f0e8",cursor:"pointer",
              display:"flex",alignItems:"center",justifyContent:"center",
              transition:"transform 0.3s cubic-bezier(.34,1.56,.64,1),background 0.2s",
              clipPath:"polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)",
            }}
            onMouseEnter={e=>{ e.currentTarget.style.background="#c0392b"; e.currentTarget.style.transform="rotate(180deg)"; }}
            onMouseLeave={e=>{ e.currentTarget.style.background="#1a1a1a"; e.currentTarget.style.transform="rotate(0deg)"; }}
          >
            <IconSwap size={18} />
          </button>
          <LangPicker value={toLang} onChange={setToLang} exclude={fromLang} alignRight />
        </div>

        {/* Two-panel grid */}
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",border:"2px solid #1a1a1a" }}>

          {/* Input */}
          <div style={{ borderRight:"1px solid #1a1a1a",display:"flex",flexDirection:"column" }}>
            <PanelHeader label={`INPUT / ${fromMeta.label.toUpperCase()}`}
              right={<span style={{ color:"rgba(245,240,232,0.45)",fontSize:"11px",fontFamily:"monospace" }}>{inputText.length}</span>}
            />
            <textarea
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => {
                if (e.key==="Enter" && (e.ctrlKey||e.metaKey)) runTranslate(inputText, fromLang, toLang);
              }}
              placeholder={`Type in ${fromMeta.label}…`}
              dir={fromMeta.dir}
              style={{
                flex:1,minHeight:"220px",padding:"20px",
                background:"transparent",border:"none",outline:"none",
                color:"#1a1a1a",fontSize:"18px",lineHeight:"1.75",
                resize:"none",fontFamily:"Georgia, serif",fontWeight:400,
                width:"100%",boxSizing:"border-box",
                textAlign:fromMeta.dir==="rtl"?"right":"left",
              }}
            />
            {/* Input actions */}
            <div style={{ padding:"10px 14px",borderTop:"1px solid #e0d8cc",display:"flex",justifyContent:"space-between",alignItems:"center",gap:"8px",flexWrap:"wrap" }}>
              <div style={{ display:"flex",gap:"6px",alignItems:"center" }}>
                <TxtBtn onClick={paste} title="Paste from clipboard" icon={<IconClipboard size={12} />}>Paste</TxtBtn>
                <TxtBtn
                  onClick={()=>{ setAutoDetect(d=>!d); setDetectedLang(""); }}
                  active={autoDetect}
                  icon={<IconScan size={12} />}
                  title={autoDetect ? "Auto-detect ON — click to turn off" : "Auto-detect OFF — click to turn on"}>
                  {autoDetect ? "Detect" : "Detect"}
                </TxtBtn>
                {inputText && (
                  <TxtBtn onClick={()=>speak(inputText, fromMeta.code)} disabled={speaking}
                    icon={<IconSpeaker size={12} active={speaking} />}>
                    <span style={{ display:"inline-block",minWidth:"calc(8ch + 12px)" }}>{speaking ? "Playing…" : speakErr || "Listen"}</span>
                  </TxtBtn>
                )}
              </div>
              <div style={{ display:"flex",gap:"6px" }}>
                {inputText && (
                  <TxtBtn onClick={()=>{ setInputText(""); setOutputText(""); setDetectedLang(""); }}
                    icon={<IconX size={11} />}>Clear</TxtBtn>
                )}
              </div>
            </div>
            {/* Detected language badge */}
            {detectedLang && (
              <div style={{ padding:"6px 14px",background:"#1a1a1a",
                fontSize:"10px",fontFamily:"monospace",letterSpacing:"2px",color:"#f5f0e8" }}>
                {detectedLang}
              </div>
            )}
          </div>

          {/* Output */}
          <div style={{ display:"flex",flexDirection:"column",background:"#fff8f0" }}>
            <PanelHeader red label={`OUTPUT / ${toMeta.label.toUpperCase()}`}
              right={outputText && (
                <button onClick={copy} style={{
                  background:"none",border:"none",cursor:"pointer",
                  color:copied?"#ffe082":"rgba(255,255,255,0.65)",
                  fontSize:"11px",letterSpacing:"2px",fontFamily:"monospace",padding:0,
                  display:"flex",alignItems:"center",gap:"5px",transition:"color 0.2s",
                }}>
                  {copied ? <IconCheck size={12} /> : <IconCopy size={12} />}
                  <span style={{ display:"inline-block",minWidth:"calc(6ch + 12px)",textAlign:"left" }}>{copied ? "COPIED" : "COPY"}</span>
                </button>
              )}
            />
            <div style={{ flex:1,padding:"20px",minHeight:"220px",position:"relative",boxSizing:"border-box" }}>
              {loading && (
                <div style={{ display:"flex",gap:"5px",position:"absolute",top:"22px",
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
              <div dir={toMeta.dir} style={{
                color:outputText?"#1a1a1a":"rgba(26,26,26,0.2)",
                fontSize:"18px",lineHeight:"1.75",fontWeight:400,
                fontFamily:"Georgia, serif",
                whiteSpace:"pre-wrap",minHeight:"100%",
                unicodeBidi:"plaintext",
                textAlign:toMeta.dir==="rtl"?"right":"left",
              }}>
                {outputText||(!loading&&`${toMeta.script} translation appears here…`)}
              </div>
            </div>
            {/* Output actions */}
            <div style={{ padding:"10px 16px",borderTop:"1px solid #e0d8cc",
              display:"flex",justifyContent:"space-between",alignItems:"center",gap:"8px" }}>
              <div style={{ display:"flex",gap:"6px" }}>
                {outputText && (
                  <TxtBtn onClick={()=>speak(outputText, toMeta.code)} disabled={speaking}
                    icon={<IconSpeaker size={12} active={speaking} />}>
                    <span style={{ display:"inline-block",minWidth:"calc(8ch + 12px)" }}>{speaking ? "Playing…" : speakErr || "Listen"}</span>
                  </TxtBtn>
                )}
              </div>
              <span style={{ fontSize:"10px",color:"#aaa",fontFamily:"monospace",display:"flex",alignItems:"center",gap:"4px" }}>
                {outputText.length > 0
                  ? `${outputText.length} chars`
                  : <><IconKeyboard size={11} /> type to translate…</>
                }
              </span>
            </div>
          </div>
        </div>

      </div>

      <style>{`
        @keyframes bar{0%,100%{transform:scaleY(0.35);opacity:0.3}50%{transform:scaleY(1.3);opacity:1}}
        *{box-sizing:border-box}
        textarea::placeholder{color:rgba(26,26,26,0.2)}
        ::-webkit-scrollbar{width:4px;height:4px}
        ::-webkit-scrollbar-thumb{background:#ccc}
      `}</style>
    </div>
  );
}

function PanelHeader({ red, label, right }) {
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

function LangPicker({ value, onChange, exclude, alignRight }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const listRef = useRef(null);
  const activeRef = useRef(null);
  const meta = getLang(value);

  useLayoutEffect(() => {
    if (!open || !listRef.current || !activeRef.current) return;
    const list = listRef.current;
    const item = activeRef.current;
    list.scrollTop = item.offsetTop - (list.clientHeight - item.offsetHeight) / 2;
  }, [open]);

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
        <span>{meta.label}</span>
        <span style={{ opacity:0.5,display:"flex",alignItems:"center" }}>
          {open ? <IconChevronUp size={10} /> : <IconChevronDown size={10} />}
        </span>
      </button>
      {open && (
        <div ref={listRef} style={{
          position:"absolute",top:"calc(100% + 3px)",
          left:alignRight?"auto":0,right:alignRight?0:"auto",
          width:"100%",minWidth:"210px",
          background:"#fff",border:"2px solid #1a1a1a",
          zIndex:200,maxHeight:"300px",overflowY:"auto",
          boxShadow:"4px 4px 0 #1a1a1a",
        }}>
          {LANGUAGES.filter(l => l.code !== exclude).map(l => (
            <button key={l.code} ref={l.code===value ? activeRef : null}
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
              <span style={{ fontSize:"17px",opacity:0.75,minWidth:"26px" }}>{l.script}</span>
              <span>{l.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function TxtBtn({ onClick, disabled, children, accent, active, title, icon }) {
  const isOn = active && !accent;
  return (
    <button onClick={onClick} disabled={disabled} title={title}
      style={{
        padding:"5px 12px",
        background: accent&&!disabled ? "#1a1a1a" : isOn ? "#1a1a1a" : "transparent",
        border:`1px solid ${accent&&!disabled ? "#1a1a1a" : isOn ? "#1a1a1a" : "#ccc"}`,
        color: accent&&!disabled ? "#f5f0e8" : isOn ? "#f5f0e8" : "#888",
        cursor:disabled?"not-allowed":"pointer",
        fontSize:"10px",letterSpacing:"1.5px",fontFamily:"monospace",
        transition:"all 0.15s",opacity:disabled?0.4:1,
        whiteSpace:"nowrap",
        display:"flex",alignItems:"center",gap:"5px",
      }}
      onMouseEnter={e=>{
        if(!disabled&&accent){ e.currentTarget.style.background="#c0392b"; e.currentTarget.style.borderColor="#c0392b"; }
        if(!disabled&&!accent&&!isOn) { e.currentTarget.style.color="#1a1a1a"; e.currentTarget.style.borderColor="#1a1a1a"; }
        if(!disabled&&isOn) { e.currentTarget.style.background="#c0392b"; e.currentTarget.style.borderColor="#c0392b"; }
      }}
      onMouseLeave={e=>{
        if(!disabled&&accent){ e.currentTarget.style.background="#1a1a1a"; e.currentTarget.style.borderColor="#1a1a1a"; }
        if(!disabled&&!accent&&!isOn) { e.currentTarget.style.color="#888"; e.currentTarget.style.borderColor="#ccc"; }
        if(!disabled&&isOn) { e.currentTarget.style.background="#1a1a1a"; e.currentTarget.style.borderColor="#1a1a1a"; }
      }}
    >
      {icon && icon}
      {children}
    </button>
  );
}
