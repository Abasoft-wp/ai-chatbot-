// src/App.jsx
// ─────────────────────────────────────────────────────────
// MindBridge — Mental Wellness AI Chat App
// Env vars:  .env (copy from .env.example)
// Dataset:   src/dataset.json
// Backend:   server/index.js
// ─────────────────────────────────────────────────────────

import { useState, useEffect, useRef } from "react";

// ── Dataset import ────────────────────────────────────────
import dataset from "./dataset.json";

// ── Env vars (all prefixed REACT_APP_ for CRA) ────────────
const API_URL        = process.env.REACT_APP_API_URL        || "http://localhost:5000";
const APP_NAME       = process.env.REACT_APP_NAME           || "MindBridge";
const ENABLE_CRISIS  = process.env.REACT_APP_ENABLE_CRISIS_BANNER  !== "false";
const ENABLE_MOOD    = process.env.REACT_APP_ENABLE_MOOD_TRACKER   !== "false";
const ENABLE_SPEC    = process.env.REACT_APP_ENABLE_SPECIALISTS    !== "false";

// ── Destructure dataset ───────────────────────────────────
const {
  botName,
  greetings,
  crisisKeywords,
  crisisResponse,
  moods,
  specialists,
  wellnessTips,
  quickReplies,
  fallbackResponses,
} = dataset;

// ── Helper: detect crisis ─────────────────────────────────
const hasCrisis = (text) =>
  crisisKeywords.some((kw) => text.toLowerCase().includes(kw));

// ── Helper: timestamp ─────────────────────────────────────
const now = () =>
  new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const todayStr = () =>
  new Date().toLocaleDateString("en-GB", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

// ═══════════════════════════════════════════════════════════
// STYLES
// ═══════════════════════════════════════════════════════════
const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Nunito:wght@300;400;500;600;700;800&display=swap');

*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
:root{
  --sage:#7a9e7e;--sage-light:#a8c5ac;--sage-dark:#4a7a4f;
  --cream:#faf7f2;--warm-white:#fffef9;--earth:#8b6f47;--earth-light:#c4a882;
  --forest:#2d5a3d;--soft-blue:#7ba7bc;--blush:#e8b4a0;
  --crisis:#c94040;--crisis-light:#fdeaea;--purple:#7c5cbf;
  --text-dark:#2a2a2a;--text-mid:#5a5a5a;--text-light:#8a8a8a;
  --shadow:0 8px 32px rgba(74,122,79,.12);--shadow-lg:0 20px 60px rgba(74,122,79,.18);
  --radius:16px;--radius-sm:8px;
}
body{font-family:'Nunito',sans-serif;background:var(--cream);color:var(--text-dark);overflow-x:hidden;}
::-webkit-scrollbar{width:6px;}
::-webkit-scrollbar-thumb{background:var(--sage-light);border-radius:3px;}

/* ── WELCOME ─────────────────────── */
.welcome-wrap{min-height:100vh;background:linear-gradient(135deg,#1a3a24,#2d5a3d 40%,#4a7a4f 70%,#7a9e7e);display:flex;flex-direction:column;position:relative;overflow:hidden;}
.w-orb{position:absolute;border-radius:50%;filter:blur(80px);opacity:.22;pointer-events:none;}
.wo1{width:500px;height:500px;background:#a8c5ac;top:-100px;right:-100px;}
.wo2{width:300px;height:300px;background:#e8b4a0;bottom:100px;left:-80px;}
.wo3{width:200px;height:200px;background:#7ba7bc;top:50%;left:40%;}
.w-nav{display:flex;align-items:center;justify-content:space-between;padding:24px 48px;position:relative;z-index:10;}
.logo-mark{display:flex;align-items:center;gap:10px;}
.logo-icon{width:40px;height:40px;background:linear-gradient(135deg,var(--sage-light),var(--blush));border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:20px;}
.logo-text{font-family:'Playfair Display',serif;font-size:22px;font-weight:700;color:white;}
.logo-text span{color:var(--sage-light);}
.btn-ghost{padding:10px 24px;border-radius:50px;border:1.5px solid rgba(255,255,255,.4);color:white;background:transparent;font-family:'Nunito',sans-serif;font-size:14px;font-weight:600;cursor:pointer;transition:all .25s;}
.btn-ghost:hover{background:rgba(255,255,255,.12);}
.btn-primary-sm{padding:10px 24px;border-radius:50px;border:none;background:linear-gradient(135deg,var(--sage-light),#c4a882);color:var(--forest);font-family:'Nunito',sans-serif;font-size:14px;font-weight:700;cursor:pointer;transition:all .25s;}
.btn-primary-sm:hover{transform:translateY(-2px);}
.nav-actions{display:flex;gap:12px;align-items:center;}
.admin-link{color:rgba(255,255,255,.55);font-size:12px;font-weight:600;cursor:pointer;letter-spacing:.5px;text-transform:uppercase;transition:color .2s;}
.admin-link:hover{color:rgba(255,255,255,.85);}
.hero{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:60px 24px 40px;position:relative;z-index:10;}
.hero-badge{display:inline-flex;align-items:center;gap:8px;padding:6px 18px;border-radius:50px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);color:var(--sage-light);font-size:13px;font-weight:600;margin-bottom:32px;}
.hero-title{font-family:'Playfair Display',serif;font-size:clamp(42px,7vw,80px);font-weight:700;color:white;line-height:1.1;letter-spacing:-2px;margin-bottom:24px;}
.hero-title em{font-style:italic;color:var(--sage-light);}
.hero-sub{font-size:18px;color:rgba(255,255,255,.75);max-width:560px;line-height:1.7;margin-bottom:48px;}
.hero-cta{display:flex;gap:16px;flex-wrap:wrap;justify-content:center;}
.btn-cta{padding:16px 40px;border-radius:50px;border:none;background:linear-gradient(135deg,#a8c5ac,#c4a882);color:var(--forest);font-family:'Nunito',sans-serif;font-size:16px;font-weight:700;cursor:pointer;transition:all .3s;box-shadow:0 8px 32px rgba(168,197,172,.45);}
.btn-cta:hover{transform:translateY(-3px);}
.btn-cta-outline{padding:16px 40px;border-radius:50px;border:2px solid rgba(255,255,255,.5);background:transparent;color:white;font-family:'Nunito',sans-serif;font-size:16px;font-weight:600;cursor:pointer;transition:all .3s;}
.btn-cta-outline:hover{background:rgba(255,255,255,.1);}
.features-strip{display:flex;background:rgba(255,255,255,.07);border-top:1px solid rgba(255,255,255,.12);position:relative;z-index:10;}
.feat{flex:1;padding:24px 20px;border-right:1px solid rgba(255,255,255,.1);text-align:center;}
.feat:last-child{border-right:none;}
.feat-icon{font-size:26px;margin-bottom:8px;}
.feat-title{color:white;font-weight:700;font-size:14px;margin-bottom:4px;}
.feat-desc{color:rgba(255,255,255,.55);font-size:12px;line-height:1.4;}

/* ── AUTH ───────────────────────── */
.auth-wrap{min-height:100vh;display:flex;background:var(--cream);}
.auth-side{width:420px;min-height:100vh;background:linear-gradient(160deg,var(--forest),var(--sage-dark));display:flex;flex-direction:column;padding:48px 40px;position:relative;overflow:hidden;}
.side-orb{position:absolute;border-radius:50%;filter:blur(60px);opacity:.2;pointer-events:none;}
.so1{width:300px;height:300px;background:var(--sage-light);bottom:-50px;right:-80px;}
.so2{width:200px;height:200px;background:var(--blush);top:100px;left:-60px;}
.side-inner{position:relative;z-index:5;flex:1;display:flex;flex-direction:column;}
.side-quote{margin-top:auto;font-family:'Playfair Display',serif;font-size:22px;font-style:italic;color:rgba(255,255,255,.9);line-height:1.6;}
.side-attr{color:rgba(255,255,255,.5);font-size:13px;margin-top:12px;}
.auth-main{flex:1;display:flex;align-items:center;justify-content:center;padding:40px 24px;overflow-y:auto;}
.auth-card{width:100%;max-width:460px;background:white;border-radius:24px;padding:44px;box-shadow:var(--shadow-lg);border:1px solid rgba(122,158,126,.1);}
.auth-title{font-family:'Playfair Display',serif;font-size:28px;font-weight:700;color:var(--forest);margin-bottom:6px;}
.auth-sub{color:var(--text-mid);font-size:14px;margin-bottom:32px;line-height:1.5;}
.form-group{margin-bottom:18px;}
.form-label{display:block;font-size:11px;font-weight:700;color:var(--text-mid);margin-bottom:7px;letter-spacing:.3px;text-transform:uppercase;}
.form-input{width:100%;padding:13px 16px;border:2px solid #e8e8e0;border-radius:var(--radius-sm);font-family:'Nunito',sans-serif;font-size:14px;color:var(--text-dark);background:var(--warm-white);outline:none;transition:border .2s;}
.form-input:focus{border-color:var(--sage);background:white;}
.form-input::placeholder{color:#bbb;}
.form-row{display:grid;grid-template-columns:1fr 1fr;gap:14px;}
.btn-form{width:100%;padding:15px;background:linear-gradient(135deg,var(--sage-dark),var(--forest));border:none;border-radius:var(--radius-sm);color:white;font-family:'Nunito',sans-serif;font-size:15px;font-weight:700;cursor:pointer;transition:all .3s;margin-top:6px;box-shadow:0 6px 20px rgba(45,90,61,.3);}
.btn-form:hover{transform:translateY(-2px);}
.btn-form:disabled{opacity:.7;cursor:not-allowed;transform:none;}
.auth-switch{text-align:center;margin-top:20px;color:var(--text-mid);font-size:13px;}
.auth-switch a{color:var(--sage-dark);font-weight:700;cursor:pointer;}
.form-error{color:#c94040;font-size:12px;margin-top:6px;}
.form-success{color:var(--sage-dark);font-size:12px;margin-top:6px;}

/* ── APP SHELL ──────────────────── */
.app-shell{display:flex;height:100vh;background:var(--cream);}
.sidebar{width:264px;background:white;border-right:1px solid #e8e8e0;display:flex;flex-direction:column;box-shadow:4px 0 20px rgba(0,0,0,.04);flex-shrink:0;overflow-y:auto;}
.sidebar-logo{padding:20px 20px 16px;border-bottom:1px solid #f0f0e8;}
.user-card{padding:14px 18px;margin:12px 10px;background:linear-gradient(135deg,var(--forest),var(--sage-dark));border-radius:var(--radius);color:white;position:relative;}
.user-avatar{width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;margin-bottom:7px;}
.user-name{font-weight:700;font-size:13px;}
.user-meta{font-size:11px;opacity:.65;}
.notif-badge{position:absolute;top:12px;right:12px;background:var(--crisis);color:white;border-radius:50%;width:18px;height:18px;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center;}
.nav-section{padding:10px 12px 4px;font-size:10px;font-weight:800;color:var(--text-light);letter-spacing:1px;text-transform:uppercase;}
.nav-items{flex:1;padding:0 10px 8px;}
.nav-item{display:flex;align-items:center;gap:10px;padding:10px 13px;border-radius:var(--radius-sm);cursor:pointer;transition:all .2s;color:var(--text-mid);font-size:13px;font-weight:600;margin-bottom:2px;position:relative;}
.nav-item:hover{background:#f0f7f0;color:var(--forest);}
.nav-item.active{background:linear-gradient(135deg,rgba(122,158,126,.15),rgba(168,197,172,.1));color:var(--forest);}
.nav-icon{font-size:16px;width:20px;text-align:center;flex-shrink:0;}
.nav-badge{margin-left:auto;background:var(--crisis);color:white;border-radius:10px;padding:1px 6px;font-size:10px;font-weight:700;}
.crisis-nav{color:var(--crisis)!important;}
.crisis-nav:hover{background:var(--crisis-light)!important;}
.sidebar-footer{padding:12px 10px;border-top:1px solid #f0f0e8;}
.logout-btn{width:100%;padding:9px 12px;background:none;border:1.5px solid #e8e8e0;border-radius:var(--radius-sm);cursor:pointer;color:var(--text-mid);font-family:'Nunito',sans-serif;font-size:12px;font-weight:600;transition:all .2s;display:flex;align-items:center;gap:7px;}
.logout-btn:hover{border-color:#ccc;color:var(--text-dark);}
.main-content{flex:1;display:flex;flex-direction:column;overflow:hidden;}

/* ── TOAST ──────────────────────── */
.toast-container{position:fixed;top:20px;right:20px;z-index:9999;display:flex;flex-direction:column;gap:10px;}
.toast{background:white;border-radius:12px;padding:14px 18px;box-shadow:0 8px 32px rgba(0,0,0,.15);border-left:4px solid var(--sage);min-width:280px;max-width:360px;display:flex;align-items:flex-start;gap:10px;animation:slideIn .3s ease;}
.toast.crisis{border-color:var(--crisis);}
.toast-icon{font-size:18px;flex-shrink:0;}
.toast-body{flex:1;}
.toast-title{font-weight:700;font-size:13px;color:var(--text-dark);margin-bottom:2px;}
.toast-msg{font-size:12px;color:var(--text-mid);}
.toast-close{font-size:14px;cursor:pointer;color:var(--text-light);}
@keyframes slideIn{from{transform:translateX(100%);opacity:0;}to{transform:translateX(0);opacity:1;}}

/* ── PAGE ───────────────────────── */
.page-wrap{flex:1;overflow-y:auto;padding:32px 40px;}
.page-title{font-family:'Playfair Display',serif;font-size:26px;color:var(--forest);margin-bottom:5px;}
.page-sub{color:var(--text-mid);font-size:13px;margin-bottom:28px;}
.section-title{font-family:'Playfair Display',serif;font-size:18px;color:var(--forest);margin-bottom:14px;}

/* ── DASHBOARD ──────────────────── */
.dash-greeting{font-family:'Playfair Display',serif;font-size:28px;color:var(--forest);font-weight:700;}
.dash-date{color:var(--text-light);font-size:12px;margin-top:4px;margin-bottom:24px;}
.mood-quick{background:white;border-radius:var(--radius);padding:24px 28px;box-shadow:var(--shadow);margin-bottom:22px;}
.mood-quick-title{font-family:'Playfair Display',serif;font-size:16px;color:var(--forest);margin-bottom:14px;}
.mood-emojis{display:flex;gap:10px;}
.mood-btn{flex:1;display:flex;flex-direction:column;align-items:center;gap:5px;padding:14px 10px;border-radius:12px;border:2px solid #e8e8e0;background:var(--cream);cursor:pointer;transition:all .2s;}
.mood-btn:hover{border-color:var(--sage);transform:translateY(-2px);}
.mood-btn.selected{background:linear-gradient(135deg,#f0f7f0,#e8f5e8);border-color:var(--forest);}
.mood-btn-emoji{font-size:26px;}
.mood-btn-label{font-size:10px;font-weight:700;color:var(--text-mid);}
.dash-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:24px;}
.dash-card{padding:22px;border-radius:var(--radius);background:white;box-shadow:var(--shadow);cursor:pointer;transition:all .3s;position:relative;overflow:hidden;border:1.5px solid transparent;}
.dash-card:hover{transform:translateY(-4px);box-shadow:var(--shadow-lg);border-color:var(--sage-light);}
.dc-accent{position:absolute;bottom:-20px;right:-20px;width:80px;height:80px;border-radius:50%;background:var(--sage);opacity:.08;}
.dash-card-icon{font-size:30px;margin-bottom:12px;}
.dash-card-title{font-family:'Playfair Display',serif;font-size:15px;color:var(--forest);font-weight:700;margin-bottom:5px;}
.dash-card-desc{color:var(--text-mid);font-size:11px;line-height:1.5;}
.dash-tips{background:linear-gradient(135deg,var(--forest),var(--sage-dark));border-radius:var(--radius);padding:26px;color:white;}
.tips-title{font-family:'Playfair Display',serif;font-size:17px;margin-bottom:14px;}
.tips-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;}
.tip-item{background:rgba(255,255,255,.1);border-radius:8px;padding:12px 14px;font-size:12px;line-height:1.5;border:1px solid rgba(255,255,255,.1);}
.tip-item strong{display:block;margin-bottom:2px;font-size:13px;}

/* ── CHAT ───────────────────────── */
.chat-wrap{flex:1;display:flex;flex-direction:column;overflow:hidden;}
.chat-header{padding:16px 26px;border-bottom:1px solid #e8e8e0;background:white;display:flex;align-items:center;gap:12px;justify-content:space-between;}
.chat-header-left{display:flex;align-items:center;gap:12px;}
.chat-avatar{width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,var(--sage),var(--forest));display:flex;align-items:center;justify-content:center;font-size:20px;}
.chat-bot-name{font-family:'Playfair Display',serif;font-size:16px;color:var(--forest);font-weight:700;}
.chat-status{font-size:11px;color:var(--sage-dark);display:flex;align-items:center;gap:5px;}
.status-dot{width:7px;height:7px;background:#4caf76;border-radius:50%;animation:pulse 2s infinite;}
@keyframes pulse{0%,100%{opacity:1;}50%{opacity:.4;}}
.chat-messages{flex:1;overflow-y:auto;padding:20px 26px;display:flex;flex-direction:column;gap:16px;background:var(--cream);}
.msg-row{display:flex;gap:10px;max-width:80%;}
.msg-row.user{flex-direction:row-reverse;align-self:flex-end;}
.msg-row.bot{align-self:flex-start;}
.msg-av{width:32px;height:32px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:14px;}
.msg-av.b{background:linear-gradient(135deg,var(--sage),var(--forest));}
.msg-av.u{background:linear-gradient(135deg,var(--earth-light),var(--earth));color:white;font-size:10px;font-weight:700;}
.msg-bubble{padding:12px 16px;border-radius:14px;font-size:13px;line-height:1.7;}
.msg-bubble.bot{background:white;color:var(--text-dark);border-bottom-left-radius:4px;box-shadow:0 2px 8px rgba(0,0,0,.06);}
.msg-bubble.user{background:linear-gradient(135deg,var(--forest),var(--sage-dark));color:white;border-bottom-right-radius:4px;}
.msg-time{font-size:10px;color:var(--text-light);margin-top:3px;}
.typing-dots{display:flex;gap:4px;padding:2px 0;}
.typing-dots span{width:7px;height:7px;border-radius:50%;background:var(--sage-light);animation:bounce 1.2s infinite;}
.typing-dots span:nth-child(2){animation-delay:.2s;}
.typing-dots span:nth-child(3){animation-delay:.4s;}
@keyframes bounce{0%,60%,100%{transform:translateY(0);}30%{transform:translateY(-7px);}}
.quick-replies{display:flex;gap:8px;flex-wrap:wrap;padding:10px 26px 0;}
.qr-btn{padding:7px 14px;border-radius:50px;border:1.5px solid var(--sage-light);background:white;color:var(--forest);font-family:'Nunito',sans-serif;font-size:12px;font-weight:600;cursor:pointer;transition:all .2s;}
.qr-btn:hover{background:var(--sage-light);color:var(--forest);}
.chat-input-area{padding:16px 26px;background:white;border-top:1px solid #e8e8e0;display:flex;align-items:center;gap:10px;}
.chat-input{flex:1;padding:12px 18px;border:2px solid #e8e8e0;border-radius:50px;font-family:'Nunito',sans-serif;font-size:13px;outline:none;transition:border .2s;background:var(--cream);}
.chat-input:focus{border-color:var(--sage);background:white;}
.send-btn{width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,var(--sage-dark),var(--forest));border:none;cursor:pointer;color:white;font-size:17px;display:flex;align-items:center;justify-content:center;transition:all .2s;}
.send-btn:hover{transform:scale(1.08);}
.send-btn:disabled{opacity:.5;cursor:not-allowed;transform:none;}
.crisis-banner{margin:12px 26px;padding:16px 20px;background:var(--crisis-light);border:2px solid var(--crisis);border-radius:var(--radius);display:flex;align-items:flex-start;gap:12px;}
.cb-icon{font-size:24px;flex-shrink:0;}
.cb-body{flex:1;}
.cb-title{font-weight:800;color:var(--crisis);font-size:14px;margin-bottom:4px;}
.cb-text{color:#7a2020;font-size:12px;line-height:1.5;margin-bottom:10px;}
.cb-actions{display:flex;gap:8px;flex-wrap:wrap;}
.btn-crisis{padding:8px 16px;border-radius:50px;border:none;background:var(--crisis);color:white;font-family:'Nunito',sans-serif;font-weight:700;font-size:12px;cursor:pointer;}
.btn-crisis-out{padding:8px 16px;border-radius:50px;border:2px solid var(--crisis);background:transparent;color:var(--crisis);font-family:'Nunito',sans-serif;font-weight:700;font-size:12px;cursor:pointer;}

/* ── MOOD TRACKER ───────────────── */
.mood-header{background:linear-gradient(135deg,var(--forest),var(--sage-dark));border-radius:var(--radius);padding:28px;color:white;margin-bottom:24px;}
.mood-header-title{font-family:'Playfair Display',serif;font-size:22px;margin-bottom:6px;}
.mood-header-sub{font-size:13px;opacity:.8;}
.mood-log-card{background:white;border-radius:var(--radius);padding:28px;box-shadow:var(--shadow);margin-bottom:22px;}
.mood-log-title{font-family:'Playfair Display',serif;font-size:18px;color:var(--forest);margin-bottom:18px;}
.mood-scale{display:flex;gap:12px;margin-bottom:22px;flex-wrap:wrap;}
.ms-btn{flex:1;min-width:90px;display:flex;flex-direction:column;align-items:center;gap:7px;padding:18px 12px;border-radius:12px;border:2px solid #e8e8e0;background:var(--cream);cursor:pointer;transition:all .2s;}
.ms-btn:hover{border-color:var(--sage);transform:translateY(-2px);}
.ms-btn.sel{border-color:var(--forest);background:linear-gradient(135deg,#f0f7f0,#e8f5e8);}
.ms-emoji{font-size:32px;}
.ms-label{font-size:11px;font-weight:700;color:var(--text-mid);}
.mood-note{width:100%;padding:12px 16px;border:2px solid #e8e8e0;border-radius:var(--radius-sm);font-family:'Nunito',sans-serif;font-size:13px;resize:vertical;outline:none;min-height:90px;transition:border .2s;}
.mood-note:focus{border-color:var(--sage);}
.btn-save-mood{margin-top:14px;padding:12px 32px;border-radius:50px;border:none;background:linear-gradient(135deg,var(--sage-dark),var(--forest));color:white;font-family:'Nunito',sans-serif;font-size:13px;font-weight:700;cursor:pointer;transition:all .3s;box-shadow:0 4px 14px rgba(45,90,61,.3);}
.btn-save-mood:hover{transform:translateY(-2px);}
.mood-history-list{display:flex;flex-direction:column;gap:10px;}
.mood-entry{background:white;border-radius:var(--radius);padding:16px 20px;box-shadow:var(--shadow);display:flex;align-items:flex-start;gap:12px;border-left:4px solid var(--sage);}
.me-emoji{font-size:28px;flex-shrink:0;}
.me-label{font-weight:700;color:var(--forest);font-size:13px;margin-bottom:2px;}
.me-note{color:var(--text-mid);font-size:12px;line-height:1.5;}
.me-date{font-size:10px;color:var(--text-light);margin-top:3px;}
.mood-chart{background:white;border-radius:var(--radius);padding:24px;box-shadow:var(--shadow);margin-bottom:22px;}
.chart-bars{display:flex;align-items:flex-end;gap:8px;height:110px;margin-bottom:12px;}
.chart-bar-wrap{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;}
.chart-bar{width:100%;border-radius:6px 6px 0 0;transition:height .5s ease;min-height:4px;}
.chart-bar-label{font-size:9px;color:var(--text-light);text-align:center;}

/* ── SPECIALISTS ────────────────── */
.spec-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:18px;margin-bottom:28px;}
.spec-card{background:white;border-radius:var(--radius);padding:24px;box-shadow:var(--shadow);border:1.5px solid transparent;transition:all .3s;}
.spec-card:hover{border-color:var(--sage-light);transform:translateY(-3px);}
.spec-av{width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,var(--forest),var(--sage-dark));display:flex;align-items:center;justify-content:center;color:white;font-weight:700;font-size:16px;margin-bottom:14px;}
.spec-name{font-family:'Playfair Display',serif;font-size:16px;color:var(--forest);font-weight:700;margin-bottom:2px;}
.spec-title{color:var(--text-mid);font-size:12px;margin-bottom:10px;}
.spec-avail{display:flex;align-items:center;gap:6px;font-size:11px;color:var(--sage-dark);font-weight:600;margin-bottom:4px;}
.spec-email{font-size:11px;color:var(--soft-blue);margin-bottom:14px;}
.btn-book{width:100%;padding:10px;border-radius:var(--radius-sm);border:none;background:linear-gradient(135deg,var(--sage-dark),var(--forest));color:white;font-family:'Nunito',sans-serif;font-size:12px;font-weight:700;cursor:pointer;transition:all .2s;}
.btn-book:hover{opacity:.9;}

/* ── DOWNLOAD BUTTON ────────────── */
.download-bar{display:flex;justify-content:flex-end;margin-bottom:18px;}
.btn-download{display:flex;align-items:center;gap:8px;padding:10px 22px;border-radius:50px;border:none;background:linear-gradient(135deg,var(--earth-light),var(--earth));color:white;font-family:'Nunito',sans-serif;font-size:13px;font-weight:700;cursor:pointer;transition:all .3s;box-shadow:0 4px 14px rgba(139,111,71,.25);}
.btn-download:hover{transform:translateY(-2px);}

/* ── SETTINGS ───────────────────── */
.settings-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px;}
.setting-card{background:white;border-radius:var(--radius);padding:22px;box-shadow:var(--shadow);}
.setting-label{font-size:12px;font-weight:700;color:var(--text-mid);margin-bottom:4px;text-transform:uppercase;letter-spacing:.3px;}
.setting-value{font-size:13px;color:var(--text-dark);font-family:monospace;background:var(--cream);padding:8px 12px;border-radius:6px;margin-top:6px;word-break:break-all;}
.env-tag{display:inline-block;padding:2px 8px;border-radius:4px;font-size:10px;font-weight:700;background:rgba(122,158,126,.15);color:var(--sage-dark);margin-right:4px;}
`;

// ═══════════════════════════════════════════════════════════
// TOAST COMPONENT
// ═══════════════════════════════════════════════════════════
function ToastContainer({ toasts, onClose }) {
  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type || ""}`}>
          <span className="toast-icon">{t.icon || "💬"}</span>
          <div className="toast-body">
            <div className="toast-title">{t.title}</div>
            <div className="toast-msg">{t.msg}</div>
          </div>
          <span className="toast-close" onClick={() => onClose(t.id)}>✕</span>
        </div>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// WELCOME PAGE
// ═══════════════════════════════════════════════════════════
function WelcomePage({ onLogin, onSignup, onAdmin }) {
  return (
    <div className="welcome-wrap">
      <div className="w-orb wo1" />
      <div className="w-orb wo2" />
      <div className="w-orb wo3" />
      <nav className="w-nav">
        <div className="logo-mark">
          <div className="logo-icon">🌿</div>
          <div className="logo-text">{APP_NAME}<span>.</span></div>
        </div>
        <div className="nav-actions">
          <span className="admin-link" onClick={onAdmin}>Admin ↗</span>
          <button className="btn-ghost" onClick={onLogin}>Sign In</button>
          <button className="btn-primary-sm" onClick={onSignup}>Get Started</button>
        </div>
      </nav>
      <div className="hero">
        <div className="hero-badge">🎓 University Mental Wellness Platform</div>
        <h1 className="hero-title">Your Mind<br /><em>Deserves Care</em></h1>
        <p className="hero-sub">
          A safe, confidential space to talk, track your wellbeing, and connect
          with professional support — powered by AI and human compassion.
        </p>
        <div className="hero-cta">
          <button className="btn-cta" onClick={onSignup}>Start Your Journey</button>
          <button className="btn-cta-outline" onClick={onLogin}>Already a member</button>
        </div>
      </div>
      <div className="features-strip">
        {[
          { icon: "🤖", title: `Talk to ${botName}`, desc: "AI companion available 24/7" },
          { icon: "📊", title: "Mood Tracker", desc: "Understand your emotional patterns" },
          { icon: "👩‍⚕️", title: "Specialists", desc: "Book sessions with real counsellors" },
          { icon: "🔒", title: "Confidential", desc: "Your data, your privacy" },
        ].map((f) => (
          <div key={f.title} className="feat">
            <div className="feat-icon">{f.icon}</div>
            <div className="feat-title">{f.title}</div>
            <div className="feat-desc">{f.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// AUTH PAGE
// ═══════════════════════════════════════════════════════════
function AuthPage({ mode, onSuccess, onSwitch, isAdmin }) {
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "", matric: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async () => {
    setErr(""); setLoading(true);
    await new Promise((r) => setTimeout(r, 800));

    if (isAdmin) {
      if (form.email === "admin@mindbridge.edu" && form.password === "Admin@2025") {
        onSuccess({ name: "Administrator", email: form.email, role: "admin" });
      } else {
        setErr("Invalid admin credentials.");
      }
    } else if (mode === "login") {
      if (form.email && form.password) {
        onSuccess({ name: form.email.split("@")[0], email: form.email, role: "student" });
      } else {
        setErr("Please fill in all fields.");
      }
    } else {
      if (form.firstName && form.email && form.password) {
        onSuccess({ name: `${form.firstName} ${form.lastName}`, email: form.email, role: "student" });
      } else {
        setErr("Please fill in all required fields.");
      }
    }
    setLoading(false);
  };

  const quotes = [
    ["You don't have to control your thoughts. You just have to stop letting them control you.", "— Dan Millman"],
    ["The greatest glory in living lies not in never falling, but in rising every time we fall.", "— Nelson Mandela"],
    ["Mental health is not a destination, but a process.", "— Noam Shpancer"],
  ];
  const q = quotes[0];

  return (
    <div className="auth-wrap">
      <div className="auth-side">
        <div className="side-orb so1" /><div className="side-orb so2" />
        <div className="side-inner">
          <div className="logo-mark">
            <div className="logo-icon">🌿</div>
            <div className="logo-text" style={{ color: "white" }}>{APP_NAME}<span style={{ color: "var(--sage-light)" }}>.</span></div>
          </div>
          <div className="side-quote">"{q[0]}"<div className="side-attr">{q[1]}</div></div>
        </div>
      </div>
      <div className="auth-main">
        <div className="auth-card">
          <div className="auth-title">
            {isAdmin ? "Admin Portal" : mode === "login" ? "Welcome back" : "Create account"}
          </div>
          <div className="auth-sub">
            {isAdmin ? "Restricted access — authorised staff only"
              : mode === "login" ? "Sign in to your MindBridge account"
              : "Join our wellness community today"}
          </div>
          {mode === "signup" && !isAdmin && (
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input className="form-input" placeholder="Amara" value={form.firstName} onChange={set("firstName")} />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input className="form-input" placeholder="Obi" value={form.lastName} onChange={set("lastName")} />
              </div>
            </div>
          )}
          {mode === "signup" && !isAdmin && (
            <div className="form-group">
              <label className="form-label">Matric Number</label>
              <input className="form-input" placeholder="STU/2024/001" value={form.matric} onChange={set("matric")} />
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" placeholder="you@university.edu" value={form.email} onChange={set("email")} />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" placeholder="••••••••" value={form.password} onChange={set("password")} />
          </div>
          {err && <div className="form-error">⚠ {err}</div>}
          <button className="btn-form" onClick={handleSubmit} disabled={loading}>
            {loading ? "Please wait…" : isAdmin ? "Access Admin Panel" : mode === "login" ? "Sign In" : "Create Account"}
          </button>
          {!isAdmin && (
            <div className="auth-switch">
              {mode === "login" ? <>New here? <a onClick={() => onSwitch("signup")}>Create account</a></> : <>Have an account? <a onClick={() => onSwitch("login")}>Sign in</a></>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════════════
function Dashboard({ user, moodHistory, onMoodSave, onNavigate }) {
  const [quickMood, setQuickMood] = useState(null);

  const handleQuickMood = (m) => {
    setQuickMood(m.value);
    onMoodSave({ ...m, note: "", date: new Date().toLocaleString() });
  };

  return (
    <div className="page-wrap">
      <div className="dash-greeting">Good day, {user.name.split(" ")[0]} 🌿</div>
      <div className="dash-date">{todayStr()}</div>

      {ENABLE_MOOD && (
        <div className="mood-quick">
          <div className="mood-quick-title">How are you feeling right now?</div>
          <div className="mood-emojis">
            {moods.map((m) => (
              <button key={m.value} className={`mood-btn ${quickMood === m.value ? "selected" : ""}`} onClick={() => handleQuickMood(m)}>
                <span className="mood-btn-emoji">{m.emoji}</span>
                <span className="mood-btn-label">{m.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="dash-cards">
        {[
          { icon: "💬", title: `Chat with ${botName}`, desc: "Talk about what's on your mind, any time.", nav: "chat" },
          { icon: "📈", title: "Mood Tracker", desc: "Log and visualise your emotional journey.", nav: "mood" },
          { icon: "👩‍⚕️", title: "Book a Session", desc: "Connect with a professional counsellor.", nav: "specialists" },
        ].map((c) => (
          <div key={c.title} className="dash-card" onClick={() => onNavigate(c.nav)}>
            <div className="dc-accent" />
            <div className="dash-card-icon">{c.icon}</div>
            <div className="dash-card-title">{c.title}</div>
            <div className="dash-card-desc">{c.desc}</div>
          </div>
        ))}
      </div>

      <div className="dash-tips">
        <div className="tips-title">🌱 Wellness Tips</div>
        <div className="tips-grid">
          {wellnessTips.slice(0, 4).map((t) => (
            <div key={t.title} className="tip-item"><strong>{t.title}</strong>{t.body}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// CHAT PAGE
// ═══════════════════════════════════════════════════════════
function ChatPage({ user, addToast }) {
  const [messages, setMessages] = useState([
    { role: "assistant", content: greetings[0], time: now() },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [crisis, setCrisis] = useState(false);
  const [apiMessages, setApiMessages] = useState([]); // history for API
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, typing]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput("");

    // Crisis detection
    if (ENABLE_CRISIS && hasCrisis(msg)) setCrisis(true);

    // Add user message to UI
    setMessages((p) => [...p, { role: "user", content: msg, time: now() }]);

    // Build API history
    const newApiMessages = [...apiMessages, { role: "user", content: msg }];
    setApiMessages(newApiMessages);

    setTyping(true);

    try {
      const res = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newApiMessages }),
      });

      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      const reply = data.reply;

      setMessages((p) => [...p, { role: "assistant", content: reply, time: now() }]);
      setApiMessages((p) => [...p, { role: "assistant", content: reply }]);
    } catch {
      // Fallback to local response if API is unavailable
      const fallback = fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
      setMessages((p) => [...p, { role: "assistant", content: fallback + " (offline mode)", time: now() }]);
    }

    setTyping(false);
  };

  const initials = user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="chat-wrap">
      <div className="chat-header">
        <div className="chat-header-left">
          <div className="chat-avatar">🌿</div>
          <div>
            <div className="chat-bot-name">{botName}</div>
            <div className="chat-status"><span className="status-dot" /> Always here for you</div>
          </div>
        </div>
        <div style={{ fontSize: 11, color: "var(--text-light)" }}>
          API: <code style={{ fontSize: 10 }}>{API_URL}</code>
        </div>
      </div>

      {crisis && ENABLE_CRISIS && (
        <div className="crisis-banner">
          <span className="cb-icon">🆘</span>
          <div className="cb-body">
            <div className="cb-title">{crisisResponse.message}</div>
            <div className="cb-text">
              {crisisResponse.hotline} &nbsp;|&nbsp; {crisisResponse.sms} &nbsp;|&nbsp; {crisisResponse.emergency}
            </div>
            <div className="cb-actions">
              <button className="btn-crisis" onClick={() => window.open("tel:988")}>📞 Call 988</button>
              <button className="btn-crisis-out" onClick={() => setCrisis(false)}>Dismiss</button>
            </div>
          </div>
        </div>
      )}

      <div className="quick-replies">
        {quickReplies.map((qr) => (
          <button key={qr} className="qr-btn" onClick={() => sendMessage(qr)}>{qr}</button>
        ))}
      </div>

      <div className="chat-messages">
        {messages.map((m, i) => (
          <div key={i} className={`msg-row ${m.role === "user" ? "user" : "bot"}`}>
            <div className={`msg-av ${m.role === "user" ? "u" : "b"}`}>
              {m.role === "user" ? initials : "🌿"}
            </div>
            <div>
              <div className={`msg-bubble ${m.role === "user" ? "user" : "bot"}`}>{m.content}</div>
              <div className="msg-time">{m.time}</div>
            </div>
          </div>
        ))}
        {typing && (
          <div className="msg-row bot">
            <div className="msg-av b">🌿</div>
            <div className="msg-bubble bot">
              <div className="typing-dots"><span /><span /><span /></div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="chat-input-area">
        <input
          className="chat-input"
          placeholder={`Message ${botName}…`}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button className="send-btn" onClick={() => sendMessage()} disabled={typing || !input.trim()}>➤</button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// MOOD TRACKER
// ═══════════════════════════════════════════════════════════
function MoodPage({ moodHistory, onSave, addToast }) {
  const [sel, setSel] = useState(null);
  const [note, setNote] = useState("");

  const handleSave = () => {
    if (!sel) return;
    const mood = moods.find((m) => m.value === sel);
    onSave({ ...mood, note, date: new Date().toLocaleString() });
    addToast({ title: "Mood logged!", msg: `${mood.emoji} ${mood.label} saved.`, icon: "✅" });
    setSel(null); setNote("");
  };

  return (
    <div className="page-wrap">
      <div className="mood-header">
        <div className="mood-header-title">📊 Mood Tracker</div>
        <div className="mood-header-sub">Track your emotional wellbeing over time.</div>
      </div>

      {moodHistory.length > 1 && (
        <div className="mood-chart">
          <div className="section-title">Recent Trend</div>
          <div className="chart-bars">
            {moodHistory.slice(-7).map((e, i) => (
              <div key={i} className="chart-bar-wrap">
                <div className="chart-bar" style={{ height: `${(e.value / 5) * 90}px`, background: e.color }} />
                <div className="chart-bar-label">{e.emoji}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mood-log-card">
        <div className="mood-log-title">How are you feeling?</div>
        <div className="mood-scale">
          {moods.map((m) => (
            <button key={m.value} className={`ms-btn ${sel === m.value ? "sel" : ""}`} onClick={() => setSel(m.value)}>
              <span className="ms-emoji">{m.emoji}</span>
              <span className="ms-label">{m.label}</span>
            </button>
          ))}
        </div>
        <textarea className="mood-note" placeholder="Add a note about how you're feeling (optional)…" value={note} onChange={(e) => setNote(e.target.value)} />
        <button className="btn-save-mood" onClick={handleSave} disabled={!sel}>Save Entry</button>
      </div>

      {moodHistory.length > 0 && (
        <>
          <div className="section-title">History</div>
          <div className="mood-history-list">
            {[...moodHistory].reverse().map((e, i) => (
              <div key={i} className="mood-entry" style={{ borderLeftColor: e.color }}>
                <span className="me-emoji">{e.emoji}</span>
                <div>
                  <div className="me-label">{e.label}</div>
                  {e.note && <div className="me-note">{e.note}</div>}
                  <div className="me-date">{e.date}</div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SPECIALISTS PAGE
// ═══════════════════════════════════════════════════════════
function SpecialistsPage({ addToast }) {
  if (!ENABLE_SPEC) return <div className="page-wrap"><p>Specialists feature is disabled.</p></div>;

  return (
    <div className="page-wrap">
      <div className="page-title">Meet Our Specialists</div>
      <div className="page-sub">Book a confidential session with a qualified counsellor.</div>
      <div className="spec-grid">
        {specialists.map((s) => (
          <div key={s.id} className="spec-card">
            <div className="spec-av">{s.avatar}</div>
            <div className="spec-name">{s.name}</div>
            <div className="spec-title">{s.title}</div>
            <div className="spec-avail">🕐 {s.available}</div>
            <div className="spec-email">✉ {s.email}</div>
            <button className="btn-book" onClick={() => addToast({ title: "Booking sent!", msg: `Your request has been sent to ${s.name}.`, icon: "📅" })}>
              Book Session
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SETTINGS / ENV PAGE
// ═══════════════════════════════════════════════════════════
function SettingsPage({ onDownloadDataset }) {
  const envVars = [
    { key: "REACT_APP_API_URL", value: API_URL },
    { key: "REACT_APP_NAME", value: APP_NAME },
    { key: "REACT_APP_ENABLE_CRISIS_BANNER", value: String(ENABLE_CRISIS) },
    { key: "REACT_APP_ENABLE_MOOD_TRACKER", value: String(ENABLE_MOOD) },
    { key: "REACT_APP_ENABLE_SPECIALISTS", value: String(ENABLE_SPEC) },
  ];

  return (
    <div className="page-wrap">
      <div className="page-title">Settings & Configuration</div>
      <div className="page-sub">Environment variables currently loaded by this app.</div>

      <div className="download-bar">
        <button className="btn-download" onClick={onDownloadDataset}>
          ⬇ Download dataset.json
        </button>
      </div>

      <div className="section-title" style={{ marginBottom: 14 }}>Active .env Variables</div>
      <div className="settings-grid">
        {envVars.map((v) => (
          <div key={v.key} className="setting-card">
            <div className="setting-label"><span className="env-tag">ENV</span>{v.key}</div>
            <div className="setting-value">{v.value}</div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 28 }}>
        <div className="section-title">Dataset Preview</div>
        <div className="setting-card" style={{ marginTop: 14 }}>
          <div className="setting-label">src/dataset.json — loaded keys</div>
          <div className="setting-value" style={{ fontSize: 11, lineHeight: 2 }}>
            {Object.keys(dataset).map((k) => (
              <span key={k} className="env-tag">{k}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════
export default function App() {
  const [page, setPage]           = useState("welcome"); // welcome | login | signup | admin | app
  const [authMode, setAuthMode]   = useState("login");
  const [isAdmin, setIsAdmin]     = useState(false);
  const [user, setUser]           = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [moodHistory, setMoodHistory] = useState([]);
  const [toasts, setToasts]       = useState([]);

  // ── Toast helpers ───────────────────────────────────────
  const addToast = (t) => {
    const id = Date.now();
    setToasts((p) => [...p, { id, ...t }]);
    setTimeout(() => setToasts((p) => p.filter((x) => x.id !== id)), 4000);
  };
  const removeToast = (id) => setToasts((p) => p.filter((x) => x.id !== id));

  // ── Mood save ───────────────────────────────────────────
  const saveMood = (entry) => setMoodHistory((p) => [...p, entry]);

  // ── Download dataset.json ───────────────────────────────
  const downloadDataset = () => {
    const blob = new Blob([JSON.stringify(dataset, null, 2)], { type: "application/json" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = "dataset.json";
    a.click();
    URL.revokeObjectURL(url);
    addToast({ title: "Downloaded!", msg: "dataset.json saved to your device.", icon: "📦" });
  };

  // ── Auth success ────────────────────────────────────────
  const handleAuthSuccess = (userData) => {
    setUser(userData);
    setActiveTab("dashboard");
    setPage("app");
    addToast({ title: `Welcome, ${userData.name.split(" ")[0]}!`, msg: "You're signed in to MindBridge.", icon: "🌿" });
  };

  const handleLogout = () => { setUser(null); setPage("welcome"); setIsAdmin(false); };

  // ── Sidebar nav ─────────────────────────────────────────
  const navItems = [
    { id: "dashboard", icon: "🏠", label: "Dashboard" },
    { id: "chat", icon: "💬", label: `Chat with ${botName}` },
    ...(ENABLE_MOOD ? [{ id: "mood", icon: "📊", label: "Mood Tracker" }] : []),
    ...(ENABLE_SPEC ? [{ id: "specialists", icon: "👩‍⚕️", label: "Specialists" }] : []),
    { id: "settings", icon: "⚙️", label: "Settings" },
  ];

  // ── Render ──────────────────────────────────────────────
  if (page === "welcome") return (
    <>
      <style>{STYLES}</style>
      <ToastContainer toasts={toasts} onClose={removeToast} />
      <WelcomePage
        onLogin={() => { setAuthMode("login"); setIsAdmin(false); setPage("login"); }}
        onSignup={() => { setAuthMode("signup"); setIsAdmin(false); setPage("login"); }}
        onAdmin={() => { setIsAdmin(true); setPage("login"); }}
      />
    </>
  );

  if (page === "login") return (
    <>
      <style>{STYLES}</style>
      <AuthPage
        mode={authMode}
        isAdmin={isAdmin}
        onSuccess={handleAuthSuccess}
        onSwitch={(m) => setAuthMode(m)}
      />
    </>
  );

  if (page === "app" && user) return (
    <>
      <style>{STYLES}</style>
      <ToastContainer toasts={toasts} onClose={removeToast} />
      <div className="app-shell">
        {/* Sidebar */}
        <div className="sidebar">
          <div className="sidebar-logo">
            <div className="logo-mark">
              <div className="logo-icon" style={{ width: 32, height: 32, fontSize: 16 }}>🌿</div>
              <div style={{ fontFamily: "'Playfair Display',serif", fontWeight: 700, fontSize: 17, color: "var(--forest)" }}>
                {APP_NAME}<span style={{ color: "var(--sage)" }}>.</span>
              </div>
            </div>
          </div>

          <div style={{ padding: "0 10px" }}>
            <div className="user-card">
              <div className="user-avatar">{user.name.slice(0, 2).toUpperCase()}</div>
              <div className="user-name">{user.name}</div>
              <div className="user-meta">{user.role === "admin" ? "Administrator" : "Student"}</div>
              {moodHistory.length > 0 && <div className="notif-badge">{moodHistory.length}</div>}
            </div>
          </div>

          <div className="nav-items">
            <div className="nav-section">Menu</div>
            {navItems.map((n) => (
              <div key={n.id} className={`nav-item ${activeTab === n.id ? "active" : ""}`} onClick={() => setActiveTab(n.id)}>
                <span className="nav-icon">{n.icon}</span>
                {n.label}
              </div>
            ))}
          </div>

          <div className="sidebar-footer">
            <button className="logout-btn" onClick={handleLogout}>🚪 Sign Out</button>
          </div>
        </div>

        {/* Main content */}
        <div className="main-content">
          {activeTab === "dashboard"   && <Dashboard user={user} moodHistory={moodHistory} onMoodSave={saveMood} onNavigate={setActiveTab} />}
          {activeTab === "chat"        && <ChatPage user={user} addToast={addToast} />}
          {activeTab === "mood"        && <MoodPage moodHistory={moodHistory} onSave={saveMood} addToast={addToast} />}
          {activeTab === "specialists" && <SpecialistsPage addToast={addToast} />}
          {activeTab === "settings"    && <SettingsPage onDownloadDataset={downloadDataset} />}
        </div>
      </div>
    </>
  );

  return null;
}
