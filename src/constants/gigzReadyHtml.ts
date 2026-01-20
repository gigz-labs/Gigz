// Auto-generated file - do not edit directly
// Generated from assets/gigz-ready/gigz_ready.html

export const GIGZ_READY_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Gigz Ready - Prototype</title>
  <style>
    :root{
      --bg:#0b0f19;
      --card:#10182a;
      --card2:#0f1626;
      --text:#e8eefc;
      --muted:#9fb0d1;
      --good:#3ddc97;
      --bad:#ff5c5c;
      --warn:#ffcc66;
      --accent:#6ea8fe;
      --shadow: 0 12px 30px rgba(0,0,0,.35);
      --radius: 18px;
    }
    *{box-sizing:border-box}
    body{
      margin:0;
      font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji";
      background: radial-gradient(1200px 700px at 10% 10%, rgba(110,168,254,.18), transparent 55%),
                  radial-gradient(1000px 700px at 90% 20%, rgba(61,220,151,.14), transparent 55%),
                  radial-gradient(800px 600px at 40% 95%, rgba(255,204,102,.10), transparent 55%),
                  var(--bg);
      color:var(--text);
      min-height:100vh;
      display:flex;
      align-items:center;
      justify-content:center;
      padding:22px;
    }
    .app{width:min(980px, 100%);}

    .topbar{
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:12px;
      margin-bottom:14px;
    }
    .brand{
      display:flex; align-items:center; gap:10px;
    }
    .logo{
      width:36px; height:36px; border-radius:12px;
      background: linear-gradient(135deg, rgba(110,168,254,.95), rgba(61,220,151,.9));
      box-shadow: 0 10px 24px rgba(110,168,254,.22);
    }
    .titleblock .kicker{color:var(--muted); font-size:12px; letter-spacing:.2px}
    .titleblock .h1{font-size:16px; font-weight:700; margin-top:2px}
    .chiprow{display:flex; gap:8px; flex-wrap:wrap; justify-content:flex-end}
    .chip{
      background: rgba(255,255,255,.06);
      border:1px solid rgba(255,255,255,.08);
      color:var(--muted);
      padding:7px 10px;
      border-radius:999px;
      font-size:12px;
      display:flex; gap:8px; align-items:center;
      user-select:none;
    }
    .chip b{color:var(--text); font-weight:700}
    .chip .dot{width:8px; height:8px; border-radius:50%}
    .dot.good{background:var(--good)}
    .dot.bad{background:var(--bad)}
    .dot.warn{background:var(--warn)}
    .dot.accent{background:var(--accent)}

    .grid{
      display:grid;
      grid-template-columns: 1.05fr .95fr;
      gap:14px;
    }
    @media (max-width: 860px){
      .grid{grid-template-columns:1fr}
      .chiprow{justify-content:flex-start}
    }

    .card{
      background: linear-gradient(180deg, rgba(255,255,255,.06), rgba(255,255,255,.03));
      border:1px solid rgba(255,255,255,.08);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
      overflow:hidden;
    }
    .card .inner{padding:18px}
    .card h2{margin:0 0 8px; font-size:16px}
    .card p{margin:0; color:var(--muted); line-height:1.4; font-size:13px}

    .btnrow{display:flex; gap:10px; flex-wrap:wrap; margin-top:14px}
    button{
      border:0; cursor:pointer;
      background: rgba(110,168,254,.22);
      color:var(--text);
      padding:11px 12px;
      border-radius: 14px;
      font-weight:700;
      font-size:13px;
      letter-spacing:.2px;
      border:1px solid rgba(110,168,254,.30);
      transition: transform .08s ease, background .15s ease, border-color .15s ease, opacity .15s ease;
    }
    button:hover{transform: translateY(-1px)}
    button:active{transform: translateY(0px)}
    button.secondary{
      background: rgba(255,255,255,.06);
      border-color: rgba(255,255,255,.10);
      color: var(--muted);
      font-weight:700;
    }
    button.danger{
      background: rgba(255,92,92,.18);
      border-color: rgba(255,92,92,.26);
      color: #ffd6d6;
    }
    button.success{
      background: rgba(61,220,151,.18);
      border-color: rgba(61,220,151,.28);
      color: #d9ffee;
    }
    button:disabled{
      cursor:not-allowed;
      opacity:.55;
      transform:none;
    }

    .pill{
      display:inline-flex;
      align-items:center;
      gap:8px;
      padding:9px 10px;
      background: rgba(255,255,255,.05);
      border:1px solid rgba(255,255,255,.08);
      border-radius: 999px;
      color: var(--muted);
      font-size:12px;
      user-select:none;
    }
    .pill b{color:var(--text)}
    .progress{
      height:10px;
      background: rgba(255,255,255,.06);
      border:1px solid rgba(255,255,255,.08);
      border-radius: 999px;
      overflow:hidden;
      margin-top:10px;
    }
    .bar{
      height:100%;
      width:0%;
      background: linear-gradient(90deg, rgba(110,168,254,.95), rgba(61,220,151,.9));
      border-radius: 999px;
      transition: width .2s ease;
    }

    .quizHeader{
      display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;
      margin-bottom:12px;
    }
    .qcard{
      background: rgba(0,0,0,.12);
      border:1px solid rgba(255,255,255,.08);
      border-radius: var(--radius);
      padding:16px;
    }
    .qmeta{
      display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;
    }
    .badge{
      font-size:11px;
      padding:6px 8px;
      border-radius: 999px;
      border:1px solid rgba(255,255,255,.10);
      background: rgba(255,255,255,.05);
      color: var(--muted);
    }
    .badge.critical{
      border-color: rgba(255,92,92,.30);
      background: rgba(255,92,92,.12);
      color: #ffd6d6;
    }
    .badge.safety{
      border-color: rgba(255,204,102,.35);
      background: rgba(255,204,102,.12);
      color: #ffe6b3;
    }
    .badge.rules{
      border-color: rgba(110,168,254,.35);
      background: rgba(110,168,254,.12);
      color: #d8e7ff;
    }
    .badge.pro{
      border-color: rgba(61,220,151,.35);
      background: rgba(61,220,151,.10);
      color: #d9ffee;
    }
    .qtitle{
      font-size:16px;
      font-weight:800;
      margin:0 0 12px;
      line-height:1.25;
    }
    .options{display:grid; gap:10px}
    .opt{
      text-align:left;
      background: rgba(255,255,255,.05);
      border:1px solid rgba(255,255,255,.08);
      border-radius: 14px;
      padding:12px;
      color: var(--text);
      font-weight:700;
      font-size:13px;
      line-height:1.25;
    }
    .opt small{display:block; margin-top:6px; color:var(--muted); font-weight:600; font-size:12px}
    .opt.correct{border-color: rgba(61,220,151,.55); background: rgba(61,220,151,.10)}
    .opt.wrong{border-color: rgba(255,92,92,.55); background: rgba(255,92,92,.10)}
    .opt:disabled{opacity:1}
    .helper{
      margin-top:12px;
      color: var(--muted);
      font-size:12px;
      line-height:1.45;
    }
    .helper b{color:var(--text)}
    .minirow{display:flex; gap:10px; flex-wrap:wrap; margin-top:14px}

    .orderList{
      display:grid; gap:10px;
      padding:0; margin:0;
      list-style:none;
    }
    .orderItem{
      background: rgba(255,255,255,.05);
      border:1px solid rgba(255,255,255,.08);
      border-radius: 14px;
      padding:10px 12px;
      display:flex; justify-content:space-between; align-items:center; gap:12px;
      cursor:grab;
      user-select:none;
      font-weight:700;
      font-size:13px;
    }
    .orderItem:active{cursor:grabbing}
    .grab{color:var(--muted); font-weight:900}
    .orderHint{color:var(--muted); font-size:12px; margin-top:10px}

    .chatWrap{
      display:flex; flex-direction:column; gap:10px;
      margin-bottom:12px;
    }
    .bubble{
      max-width: 92%;
      padding:10px 12px;
      border-radius: 16px;
      border:1px solid rgba(255,255,255,.08);
      background: rgba(255,255,255,.05);
      color: var(--text);
      font-size:13px;
      line-height:1.35;
    }
    .bubble.customer{
      align-self:flex-start;
      border-top-left-radius: 6px;
      background: rgba(110,168,254,.10);
      border-color: rgba(110,168,254,.20);
    }
    .bubble.worker{
      align-self:flex-end;
      border-top-right-radius: 6px;
      background: rgba(61,220,151,.10);
      border-color: rgba(61,220,151,.18);
      color: #eafff6;
    }
    .bubble small{display:block; color:var(--muted); margin-top:6px}

    .sideList{display:grid; gap:10px; margin-top:10px}
    .sideItem{
      display:flex; gap:10px; align-items:flex-start;
      padding:12px;
      border-radius: 16px;
      border:1px solid rgba(255,255,255,.08);
      background: rgba(255,255,255,.05);
    }
    .sideIcon{
      width:34px; height:34px; border-radius: 14px;
      background: rgba(255,255,255,.06);
      border:1px solid rgba(255,255,255,.10);
      display:flex; align-items:center; justify-content:center;
      color: var(--muted);
      font-weight:900;
      flex: 0 0 auto;
    }
    .sideItem h3{margin:0; font-size:13px}
    .sideItem p{margin:4px 0 0; font-size:12px; color:var(--muted); line-height:1.35}

    .toast{
      background: rgba(0,0,0,.35);
      border:1px solid rgba(255,255,255,.10);
      border-radius: var(--radius);
      padding:12px;
      color: var(--muted);
      font-size:12px;
      line-height:1.4;
      margin-top:10px;
    }
    .toast b{color:var(--text)}
    .bigScore{
      font-size:34px;
      font-weight:900;
      margin: 6px 0 2px;
      letter-spacing: -.8px;
    }
    .resultTag{
      display:inline-flex; align-items:center; gap:8px;
      margin-top:10px;
      padding:8px 10px;
      border-radius: 999px;
      font-size:12px;
      border:1px solid rgba(255,255,255,.10);
      background: rgba(255,255,255,.05);
      color: var(--muted);
    }
    .resultTag.pass{border-color: rgba(61,220,151,.35); background: rgba(61,220,151,.12); color:#d9ffee}
    .resultTag.fail{border-color: rgba(255,92,92,.35); background: rgba(255,92,92,.12); color:#ffd6d6}
    a.resetLink{color: #bcd3ff; text-decoration:none}
    a.resetLink:hover{text-decoration:underline}
  
    /* Course (Duolingo-ish) */
    .courseHero{
      display:flex;
      align-items:center;
      justify-content:space-between;
      gap:14px;
      flex-wrap:wrap;
      margin-top:12px;
    }
    .heroVisual{
      width:190px;
      height:140px;
      border-radius: 20px;
      border:1px solid rgba(255,255,255,.10);
      background: rgba(255,255,255,.05);
      display:flex;
      align-items:center;
      justify-content:center;
      overflow:hidden;
    }
    .heroVisual svg{width:100%; height:100%;}
    .courseTitle{
      font-size:18px;
      font-weight:900;
      margin:0 0 6px;
      letter-spacing:-.2px;
    }
    .courseBody{
      color: var(--muted);
      font-size:13px;
      line-height:1.45;
      margin:0;
      max-width:520px;
    }
    .xpPill{
      display:inline-flex;
      align-items:center;
      gap:8px;
      padding:8px 10px;
      border-radius:999px;
      border:1px solid rgba(255,255,255,.10);
      background: rgba(255,255,255,.05);
      color: var(--muted);
      font-size:12px;
      user-select:none;
    }

  
    /* Animations & micro-interactions */
    @keyframes fadeSlideIn { from { opacity:0; transform: translateY(10px) scale(.99);} to { opacity:1; transform: translateY(0) scale(1);} }
    @keyframes pop { 0%{transform:scale(.98);} 60%{transform:scale(1.02);} 100%{transform:scale(1);} }
    @keyframes shake { 0%{transform:translateX(0);} 20%{transform:translateX(-6px);} 40%{transform:translateX(6px);} 60%{transform:translateX(-4px);} 80%{transform:translateX(4px);} 100%{transform:translateX(0);} }
    @keyframes floaty { 0%,100%{transform:translateY(0);} 50%{transform:translateY(-3px);} }
    .animWrap{ animation: fadeSlideIn .22s ease both; }
    .pop{ animation: pop .22s ease both; }
    .shake{ animation: shake .28s ease both; }
    .heroVisual{ animation: floaty 2.6s ease-in-out infinite; }

    /* Flip cards */
    .flipGrid{ display:grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap:10px; margin-top:12px; }
    @media (max-width: 520px){ .flipGrid{ grid-template-columns: 1fr; } }
    .flipCard{
      position:relative;
      border-radius:18px;
      border:1px solid rgba(255,255,255,.10);
      background: rgba(255,255,255,.05);
      padding:12px;
      min-height:72px;
      cursor:pointer;
      user-select:none;
      overflow:hidden;
      transition: transform .12s ease, border-color .12s ease, background .12s ease;
    }
    .flipCard:hover{ transform: translateY(-1px); border-color: rgba(110,168,254,.35); background: rgba(255,255,255,.06); }
    .flipCard .front{ font-weight:900; letter-spacing:-.2px; }
    .flipCard .back{ margin-top:6px; color: var(--muted); font-size:12.5px; line-height:1.35; display:none; }
    .flipCard.flipped{ border-color: rgba(61,220,151,.35); }
    .flipCard.flipped .back{ display:block; }
    .flipCard.flipped .front{ opacity:.82; }

    /* Confetti */
    @keyframes confettiFall { 
      0%{ transform: translateY(-20px) rotate(0deg); opacity:1;}
      100%{ transform: translateY(110vh) rotate(720deg); opacity:0;}
    }
    .confetti{
      position:fixed;
      top:-16px;
      width:10px;
      height:14px;
      border-radius:3px;
      background: var(--c, rgba(110,168,254,.9));
      box-shadow: 0 8px 18px rgba(0,0,0,.18);
      z-index: 9999;
      pointer-events:none;
      animation: confettiFall 1.2s ease-in both;
    }

    /* Tap mini-game */
    .tapWrap{ margin-top:12px; }
    .tapScene{
      width:100%;
      max-width:520px;
      margin:0 auto;
      border-radius:18px;
      border:1px solid rgba(255,255,255,.10);
      background: rgba(255,255,255,.05);
      overflow:hidden;
    }
    .tapHint{ color: var(--muted); font-size:12.5px; margin-top:10px; }
    .hotspot{ cursor:pointer; opacity:.65; transition: opacity .12s ease, transform .12s ease; }
    .hotspot:hover{ opacity:.95; transform: scale(1.03); }
    .hotspot.correct{ opacity:1; }
    .hotspot.wrong{ opacity:1; }

  </style>
</head>
<body>
  <div class="app">
    <div class="topbar">
      <div class="brand">
        <div class="logo"></div>
        <div class="titleblock">
          <div class="kicker">GigzLabs • Mandatory Vetting</div>
          <div class="h1">Gigz Ready — Contractor Readiness Game (Prototype)</div>
        </div>
      </div>
      <div class="chiprow" id="statusChips"></div>
    </div>

    <div class="grid">
      <div class="card">
        <div class="inner" id="main"></div>
      </div>

      <div class="card">
        <div class="inner" id="side"></div>
      </div>
    </div>
  </div>

<script>

// Helper function to post messages to React Native
function postToReactNative(type, payload) {
  if (window.ReactNativeWebView) {
    try {
      window.ReactNativeWebView.postMessage(JSON.stringify({ type, payload }));
      console.log('[GigzReady] Posted to RN:', type, payload);
    } catch (error) {
      console.error('[GigzReady] Error posting message:', error);
    }
  } else {
    console.log('[GigzReady] ReactNativeWebView not available:', type, payload);
  }
}

const LS_KEY = "gigz_ready_v1";

const state = {
  screen: "home",
  mode: null,
  module: null,
  hearts: 3,
  score: 0,
  scoreMax: 0,
  safetyScore: 0,
  safetyMax: 0,
  criticalFail: false,
  qIndex: 0,
  questions: [],
  current: null,
  timer: null,
  timeLeft: 0,
  answered: false,
  lastAnswerCorrect: null,
  lastAnswerInfo: null,
  attempt: getAttemptData(),
  courseIndex: 0,
  courseAnswered: false,
  courseLastCorrect: null,
  courseNote: null,
  courseChoice: null,
  courseQuizOptions: null,
  courseQuizCorrectIndex: null,
  courseQuizStepId: null,
  courseCardFlips: null,
  courseTapChoice: null,
  courseTapAnswered: false,
  courseOrder: null,
  courseOrderAnswered: false,
};

function nowMs(){ return Date.now(); }
function shuffle(arr){
  const a = [...arr];
  for (let i=a.length-1; i>0; i--){
    const j = Math.floor(Math.random()*(i+1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function getAttemptData(){
  try{
    const raw = localStorage.getItem(LS_KEY);
    if(!raw) return { attemptCount:0, nextAllowedAttemptAt:0, lastResult:null, lastScore:null, courseCompleted:false, courseCompletedAt:0, courseXP:0 };
    const parsed = JSON.parse(raw);
    return { attemptCount:0, nextAllowedAttemptAt:0, lastResult:null, lastScore:null, courseCompleted:false, courseCompletedAt:0, courseXP:0, ...parsed };
  }catch(e){
    return { attemptCount:0, nextAllowedAttemptAt:0, lastResult:null, lastScore:null };
  }
}
function saveAttemptData(patch){
  state.attempt = { ...state.attempt, ...patch };
  localStorage.setItem(LS_KEY, JSON.stringify(state.attempt));
  renderStatusChips();
}
function resetAll(){
  localStorage.removeItem(LS_KEY);
  state.attempt = getAttemptData();
  go("home");
}
const BANK = [
  { id:"A1", type:"mcq", moduleTag:"A", weight:5, timeLimitSec:14, isCritical:true,
    prompt:"You arrive for a moving job. The customer wants you to lift a heavy couch alone down a staircase.",
    options:[
      {t:"Try your best — time is money.", why:"Speed doesn’t beat safety. Soloing heavy items on stairs is a common injury + damage scenario."},
      {t:"Ask for a second person or safer method; refuse if it’s unsafe.", why:"Correct: You’re responsible for safe execution. Request help, adjust plan, or refuse unsafe work."},
      {t:"Drag it down to save time.", why:"Dragging increases slip/damage risk and is not a safe default."},
      {t:"Ask the customer to help, even if they seem injured.", why:"Never pressure an unfit customer to do heavy lifting."},
    ],
    correctIndex:1,
    explanation:"Safe judgment is the #1 predictor of a contractor who won’t create injuries, claims, or chaos."
  },
  { id:"A2", type:"mcq", moduleTag:"A", weight:4, timeLimitSec:12, isCritical:false,
    prompt:"You notice a wet floor near the work area.",
    options:[
      {t:"Ignore it — just be careful.", why:"Ignoring hazards is how accidents happen."},
      {t:"Warn the customer + create a safe path (wipe/mark it if appropriate).", why:"Correct: identify, communicate, and mitigate hazards."},
      {t:"Walk faster to reduce time on the wet surface.", why:"Faster increases slip risk."},
      {t:"Place boxes on it to soak it up.", why:"Boxes can fail and create a worse hazard."},
    ],
    correctIndex:1,
    explanation:"Hazard awareness and basic mitigation is baseline competency."
  },
  { id:"A3", type:"mcq", moduleTag:"A", weight:5, timeLimitSec:14, isCritical:true,
    prompt:"A customer asks you to use a tall ladder for ceiling work. You haven’t done ladder work before.",
    options:[
      {t:"Say yes and figure it out.", why:"Learning on-site at height is risky."},
      {t:"Decline and explain you’re not equipped/trained; suggest a safer alternative.", why:"Correct: know your limits and avoid high-risk unknowns."},
      {t:"Ask the customer to hold the ladder while you climb.", why:"This doesn’t fix lack of competency; still risky."},
      {t:"Do it quickly so it’s over fast.", why:"Speed increases hazard."},
    ],
    correctIndex:1,
    explanation:"Not every job is for every worker. Saying ‘no’ safely is a skill."
  },
  { id:"A4", type:"mcq", moduleTag:"A", weight:4, timeLimitSec:12, isCritical:false,
    prompt:"You’re carrying a box and feel sudden sharp pain in your lower back.",
    options:[
      {t:"Push through — the customer needs it done.", why:"Injury escalation helps nobody."},
      {t:"Stop, set the load down safely, reassess, and message the customer if the plan must change.", why:"Correct: prevent injury escalation and communicate."},
      {t:"Twist your body to ‘work around’ the pain.", why:"Twisting increases back injury risk."},
      {t:"Take a painkiller and keep going.", why:"Masking symptoms can worsen injury."},
    ],
    correctIndex:1,
    explanation:"A safe worker protects themselves and the customer’s property."
  },
  { id:"B1", type:"chat", moduleTag:"B", weight:4, timeLimitSec:16, isCritical:false,
    prompt:"Choose your best reply.",
    chat:[ {from:"customer", text:"You’re late. This is ridiculous. Are you even coming?"} ],
    options:[
      {t:"Chill. I’ll get there when I get there.", why:"Escalates conflict and signals unreliability."},
      {t:"I’m sorry — I’m 12 minutes behind due to traffic. My updated ETA is 3:18. I’ll work efficiently when I arrive.", why:"Correct: calm + accountable + clear ETA."},
      {t:"If you don’t like it, cancel then.", why:"Threatens the customer and escalates."},
      {t:"No reply. Just show up.", why:"Silence increases frustration and cancellations."},
    ],
    correctIndex:1,
    explanation:"Reliable communication prevents bad reviews and chargebacks."
  },
  { id:"B2", type:"mcq", moduleTag:"B", weight:4, timeLimitSec:12, isCritical:false,
    prompt:"A customer is angry and raising their voice. What’s the best move?",
    options:[
      {t:"Match their energy so they respect you.", why:"Escalation increases risk and complaints."},
      {t:"Stay calm, acknowledge, restate the plan, and proceed professionally.", why:"Correct: de-escalation is a contractor skill."},
      {t:"Leave immediately without notice.", why:"May be justified in unsafe situations, but not as a default."},
      {t:"Record them and post it online later.", why:"Privacy violation and likely platform ban."},
    ],
    correctIndex:1,
    explanation:"You’re judged most during stress."
  },
  { id:"B3", type:"mcq", moduleTag:"B", weight:3, timeLimitSec:10, isCritical:false,
    prompt:"The customer asks you to enter a locked room they didn’t mention earlier.",
    options:[
      {t:"Sure — you’re hired.", why:"Scope + permission matter."},
      {t:"Ask for explicit permission and confirm the scope change in-app if needed.", why:"Correct: boundaries + documented scope."},
      {t:"Pick the lock carefully.", why:"Illegal + bannable."},
      {t:"Ask a neighbor for the key.", why:"Unauthorized access."},
    ],
    correctIndex:1,
    explanation:"Consent + scope clarity reduces disputes."
  },
  { id:"C1", type:"order", moduleTag:"C", weight:4, timeLimitSec:22, isCritical:false,
    prompt:"Put the steps in the best order for most jobs.",
    items:[
      "Arrive & greet",
      "Confirm scope + key details",
      "Protect surfaces / prep area",
      "Begin work",
      "Mid-job check-in if anything changes",
      "Clean up area",
      "Confirm completion + close out"
    ],
    correctOrder:[0,1,2,3,4,5,6],
    explanation:"Good contractors reduce confusion by confirming scope first, then preventing damage."
  },
  { id:"C2", type:"mcq", moduleTag:"C", weight:4, timeLimitSec:12, isCritical:false,
    prompt:"You need to move a dresser through a tight hallway. What’s the first move?",
    options:[
      {t:"Force it through and ‘adjust’ if it scratches.", why:"Damage is avoidable with prep."},
      {t:"Measure and clear the path; use sliders/blankets if needed.", why:"Correct: plan + protection prevents damage."},
      {t:"Tilt it diagonally and sprint.", why:"Speed increases damage risk."},
      {t:"Ask the customer to guide it while you push.", why:"Customer involvement can be risky; better to prep properly."},
    ],
    correctIndex:1,
    explanation:"Prevention beats apologizing later."
  },
  { id:"C3", type:"mcq", moduleTag:"C", weight:3, timeLimitSec:12, isCritical:false,
    prompt:"The customer keeps adding ‘one more thing’ repeatedly. Best approach?",
    options:[
      {t:"Just do it all — arguing is bad.", why:"Unbounded scope causes disputes."},
      {t:"Politely confirm added scope and update time/price using the app’s process.", why:"Correct: transparent changes protect both sides."},
      {t:"Refuse everything after the first request.", why:"Too rigid; better to handle via clear scope updates."},
      {t:"Finish, then surprise them with extra charges.", why:"Creates chargebacks and bans."},
    ],
    correctIndex:1,
    explanation:"Scope control is professionalism."
  },
  { id:"D1", type:"mcq", moduleTag:"D", weight:5, timeLimitSec:12, isCritical:true,
    prompt:"The customer offers cash if you ‘skip the app fees’.",
    options:[
      {t:"Take the cash — it’s better for both of you.", why:"Off-platform payments break trust, remove protections, and are bannable."},
      {t:"Decline and keep everything in-app.", why:"Correct: protects you, the customer, and the platform."},
      {t:"Take cash, but still mark it in-app later.", why:"Still off-platform and dishonest."},
      {t:"Ask for e-transfer instead.", why:"Same issue: off-platform payment."},
    ],
    correctIndex:1,
    explanation:"This is a core integrity rule. Breaking it ruins the marketplace."
  },
  { id:"D2", type:"chat", moduleTag:"D", weight:5, timeLimitSec:16, isCritical:true,
    prompt:"Choose your best reply.",
    chat:[ {from:"customer", text:"Can you mark the job complete now? I have to leave. I’ll trust you to finish."} ],
    options:[
      {t:"Sure — I’ll mark it done and finish up.", why:"Falsifying completion causes disputes and chargebacks (critical)."},
      {t:"I can’t mark it complete until the work is done. If you need to leave, we can message in-app and finish when you’re back or adjust the plan.", why:"Correct: honest completion only."},
      {t:"Okay, but only if you tip me cash.", why:"Off-platform + unethical."},
      {t:"I’ll mark it complete and send you photos later.", why:"Still falsifying completion."},
    ],
    correctIndex:1,
    explanation:"Completion must match reality — always."
  },
  { id:"D3", type:"mcq", moduleTag:"D", weight:4, timeLimitSec:12, isCritical:true,
    prompt:"You see personal documents on a table (IDs, banking info). What do you do?",
    options:[
      {t:"Take a photo so you can ‘prove’ you were there.", why:"Privacy violation."},
      {t:"Ignore them, don’t touch, and keep your work area respectful.", why:"Correct: privacy and boundaries."},
      {t:"Move them to a ‘safe place’ without asking.", why:"Touching personal items can trigger complaints."},
      {t:"Tell your friend later — it’s funny.", why:"Privacy violation."},
    ],
    correctIndex:1,
    explanation:"Respecting privacy is non-negotiable."
  },
];

const COURSE = [
  // 01
  { id:"S0", type:"info", title:"Welcome to Gigz Ready", body:"Before you can accept jobs, you must complete this course. It teaches the standards every Gigz contractor is expected to follow — fast, safe, and professional.", visual:"welcome", xp:5 },

  // 02 (interactive cards)
  { id:"S1", type:"info", title:"How a Gigz job works", body:"Most problems come from skipping basics. Learn the Gigz flow and you’ll avoid disputes, bad reviews, and safety issues.", visual:"clipboard", xp:5,
    cards:[
      { front:"Arrive & greet", back:"Be presentable, confirm you’re at the right address, and set a professional tone." },
      { front:"Confirm scope", back:"Repeat what you’re doing (and not doing). If anything changes, document it in-app." },
      { front:"Protect first", back:"Blankets, sliders, corner guards — prevention beats apologies." },
      { front:"Finish & verify", back:"Clean up, confirm completion, then close out in-app — only when it’s truly done." },
    ]
  },

  // 03
  { id:"Q1", type:"quiz", title:"Quick Check: start-of-job", body:"You arrive and the customer says, “Just start — we’ll figure it out.” What’s best?", visual:"clipboard", xp:20,
    options:[
      "Start immediately to look efficient.",
      "Confirm scope and key details first (what, where, fragile items, stairs), then begin.",
      "Ask the customer to write instructions on paper.",
      "Ignore scope so you can’t be blamed."
    ],
    correctIndex:1,
    explanation:"Confirming scope protects you and the customer. It prevents surprise expectations and disputes."
  },

  // 04
  { id:"S2", type:"info", title:"Safe lifting fundamentals", body:"Your body is your business. Lift with legs, keep loads close, avoid twisting, and stop early if pain appears.", visual:"safety", xp:5 },

  // 05
  { id:"Q2", type:"quiz", title:"Quick Check: back pain", body:"You’re carrying a box and feel sudden sharp pain in your lower back. What do you do?", visual:"safety", xp:20,
    options:[
      "Push through — the job needs to get done.",
      "Stop, set the load down safely, reassess, and communicate if the plan must change.",
      "Twist your body to work around the pain.",
      "Take a painkiller and keep going."
    ],
    correctIndex:1,
    explanation:"A competent contractor prevents injury escalation and communicates like a pro."
  },

  // 06
  { id:"S3", type:"info", title:"Hazard scanning", body:"Every job: scan for hazards (wet floors, clutter, pets, sharp edges, loose rugs). If you see it, you own it — warn and mitigate.", visual:"shield", xp:5 },

  // 07
  { id:"Q3", type:"quiz", title:"Quick Check: wet floor", body:"You notice a wet floor near the work area. Best move?", visual:"shield", xp:20,
    options:[
      "Ignore it — just be careful.",
      "Warn the customer and create a safe path (wipe/mark it if appropriate).",
      "Walk faster to reduce time on the wet surface.",
      "Put boxes on it to soak it up."
    ],
    correctIndex:1,
    explanation:"Hazard awareness is baseline competency. Identify, communicate, and mitigate."
  },

  // 08 (interactive cards)
  { id:"S4", type:"info", title:"Tools & protection", body:"The fastest contractors are the ones who don’t cause damage. Know the basic kit and how to use it.", visual:"shield", xp:5,
    cards:[
      { front:"Blankets", back:"Wrap or pad corners, doorframes, and fragile items before moving." },
      { front:"Sliders", back:"Reduce friction. Prevent scratches on floors and reduce strain." },
      { front:"Straps", back:"Control awkward loads. Two-person lifts become safer and smoother." },
      { front:"Dolly", back:"Move heavy items safely. Don’t “hero lift” when a dolly exists." },
    ]
  },

  // 09
  { id:"Q4", type:"quiz", title:"Quick Check: tight hallway", body:"You need to move a dresser through a tight hallway. What’s the first move?", visual:"shield", xp:20,
    options:[
      "Force it through and adjust if it scratches.",
      "Measure and clear the path; use sliders/blankets if needed.",
      "Tilt it diagonally and sprint.",
      "Ask the customer to guide it while you push."
    ],
    correctIndex:1,
    explanation:"Prep prevents damage. Measure, protect, then move."
  },

  // 10
  { id:"S5", type:"info", title:"Stairs & heavy items", body:"Stairs are where injuries and claims happen. If it’s heavy, awkward, or risky — get help, use tools, or refuse unsafe work.", visual:"stairs", xp:5 },

  // 11 (critical concept)
  { id:"Q5", type:"quiz", title:"Quick Check: heavy couch on stairs", body:"Customer wants you to lift a heavy couch alone down a staircase. Best move?", visual:"stairs", xp:25,
    options:[
      "Try your best — time is money.",
      "Ask for a second person or safer method; refuse if it’s unsafe.",
      "Drag it down to save time.",
      "Ask the customer to help, even if they seem injured."
    ],
    correctIndex:1,
    explanation:"Safety judgment is the #1 predictor of a contractor who won’t create injuries, claims, or chaos."
  },

  // 12
  { id:"S6", type:"info", title:"Professional communication", body:"Customers remember tone more than facts. If you’re late: apologize, give a clear ETA, and keep it calm.", visual:"chat", xp:5 },

  // 13
  { id:"Q6", type:"quiz", title:"Quick Check: late message", body:"Customer texts: “You’re late. Are you even coming?” Pick the best reply.", visual:"chat", xp:20,
    options:[
      "Chill. I’ll get there when I get there.",
      "I’m sorry — I’m 12 minutes behind due to traffic. Updated ETA 3:18. I’ll work efficiently when I arrive.",
      "If you don’t like it, cancel then.",
      "No reply. Just show up."
    ],
    correctIndex:1,
    explanation:"Accountability + ETA prevents cancellations and bad reviews."
  },

  // 14
  { id:"S7", type:"info", title:"De-escalation under stress", body:"When a customer is upset: stay calm, acknowledge, restate the plan, and don’t argue. Your job is to lower heat, not win a fight.", visual:"chat", xp:5 },

  // 15
  { id:"Q7", type:"quiz", title:"Quick Check: angry customer", body:"A customer is yelling. Best move?", visual:"chat", xp:20,
    options:[
      "Match their energy so they respect you.",
      "Stay calm, acknowledge, restate the plan, and proceed professionally.",
      "Leave immediately without notice.",
      "Record them and post it online later."
    ],
    correctIndex:1,
    explanation:"De-escalation is a contractor skill. Calm wins."
  },

  // 16
  { id:"S8", type:"info", title:"Scope changes", body:"If the customer adds work, don’t guess. Confirm the change, set expectations, and document it through the in-app process.", visual:"clipboard", xp:5 },

  // 17
  { id:"Q8", type:"quiz", title:"Quick Check: scope creep", body:"Customer keeps adding “one more thing.” Best approach?", visual:"clipboard", xp:20,
    options:[
      "Just do it all — arguing is bad.",
      "Politely confirm added scope and update time/price using the app process.",
      "Refuse everything after the first request.",
      "Finish, then surprise them with extra charges."
    ],
    correctIndex:1,
    explanation:"Transparent scope control prevents disputes and chargebacks."
  },

  // 18 (interactive cards)
  { id:"S9", type:"info", title:"Integrity: keep everything in-app", body:"Gigz only works if the rules are consistent. Off-app payment, lying about completion, or cutting corners breaks trust and gets you removed.", visual:"rules", xp:5,
    cards:[
      { front:"Payments", back:"All payments stay in-app. No cash, e-transfer, or “side deals.”" },
      { front:"Completion", back:"Only mark complete when the work is complete — always." },
      { front:"Privacy", back:"Don’t photograph, touch, or joke about personal items." },
      { front:"Honesty", back:"If something changes, document it. Don’t hide it." },
    ]
  },

  // 19 (critical)
  { id:"Q9", type:"quiz", title:"Quick Check: cash offer", body:"Customer offers cash to “skip the app fees.” Best response?", visual:"cash", xp:25,
    options:[
      "Take the cash — it’s better for both of you.",
      "Decline and keep everything in-app.",
      "Take cash, but still mark it in-app later.",
      "Ask for e-transfer instead."
    ],
    correctIndex:1,
    explanation:"Off-platform payment removes protections and is bannable."
  },

  // 20
  { id:"S10", type:"info", title:"Truthful completion", body:"Marking complete early creates disputes. If the customer needs to leave, message in-app and adjust the plan — don’t falsify.", visual:"rules", xp:5 },

  // 21 (critical)
  { id:"Q10", type:"quiz", title:"Quick Check: mark complete early", body:"Customer says: “Mark complete now, I have to leave. I trust you to finish.” Best reply?", visual:"rules", xp:25,
    options:[
      "Sure — I’ll mark it done and finish up.",
      "I can’t mark complete until work is done. If you need to leave, we can message in-app and adjust the plan.",
      "Okay, but only if you tip me cash.",
      "I’ll mark it complete and send photos later."
    ],
    correctIndex:1,
    explanation:"Completion must match reality — always."
  },

  // 22
  { id:"S11", type:"info", title:"Privacy & respect", body:"You’re working in someone’s home or business. Keep it respectful: no snooping, no photos, no gossip, and no touching personal items.", visual:"shield", xp:5 },

  // 23 (critical)
  { id:"Q11", type:"quiz", title:"Quick Check: personal documents", body:"You see IDs/banking documents on a table. What do you do?", visual:"shield", xp:25,
    options:[
      "Take a photo so you can prove you were there.",
      "Ignore them, don’t touch, and keep your work area respectful.",
      "Move them to a safer place without asking.",
      "Tell your friend later — it’s funny."
    ],
    correctIndex:1,
    explanation:"Privacy is non-negotiable."
  },

  // 24
  { id:"S12", type:"info", title:"Consent & boundaries", body:"Don’t enter rooms, open drawers, or access areas outside the agreed job without explicit permission. Ask. Document when needed.", visual:"clipboard", xp:5 },

  // 25
  { id:"Q12", type:"quiz", title:"Quick Check: locked room", body:"Customer asks you to enter a locked room they didn’t mention earlier. Best move?", visual:"clipboard", xp:20,
    options:[
      "Sure — you’re hired.",
      "Ask for explicit permission and confirm the scope change in-app if needed.",
      "Pick the lock carefully.",
      "Ask a neighbor for the key."
    ],
    correctIndex:1,
    explanation:"Consent + scope clarity reduces disputes."
  },

  // 26 (interactive cards)
  { id:"S13", type:"info", title:"Damage protocol", body:"Accidents happen. What matters is how you handle them. Stop, document, tell the customer calmly, and report through the app.", visual:"shield", xp:5,
    cards:[
      { front:"Stop", back:"Don’t keep working like nothing happened. Prevent further damage." },
      { front:"Document", back:"Take clear photos of the damage and surrounding area (only the relevant area)." },
      { front:"Communicate", back:"Tell the customer calmly: what happened + what you’re doing next." },
      { front:"Report", back:"Use the app process so there’s a record and support can help." },
    ]
  },

  // 27
  { id:"Q13", type:"quiz", title:"Quick Check: scratch on wall", body:"You accidentally scratch a wall while moving furniture. Best action?", visual:"shield", xp:20,
    options:[
      "Say nothing and hope they don’t notice.",
      "Stop, take a photo, inform the customer, and report it in-app.",
      "Blame the customer’s hallway being too narrow.",
      "Offer cash to fix it later."
    ],
    correctIndex:1,
    explanation:"Honesty + documentation protects everyone."
  },

  // 28 (order mini-game)
  { id:"S14", type:"order", title:"Mini-Game: job flow", body:"Put the steps in the best order for most jobs.", visual:"clipboard", xp:25,
    items:[
      "Arrive & greet",
      "Confirm scope + key details",
      "Protect surfaces / prep area",
      "Begin work",
      "Mid-job check-in if anything changes",
      "Clean up area",
      "Confirm completion + close out"
    ],
    correctOrder:[0,1,2,3,4,5,6],
    explanation:"Pros confirm scope first, then prevent damage, then close out cleanly."
  },

  // 29 (tap mini-game)
  { id:"T1", type:"tap", title:"Mini-Game: tap the hazard", body:"Tap the biggest hazard in this scene.", visual:"shield", xp:25,
    tapScene:"hazard1",
    hotspots:[
      { id:"spill", label:"Wet spill", cx:70, cy:112, r:16, correct:true },
      { id:"box", label:"Box", cx:170, cy:110, r:14, correct:false },
      { id:"rug", label:"Loose rug", cx:128, cy:92, r:14, correct:false },
    ],
    explanation:"If you see it, you own it: warn, mitigate, or change the plan."
  },

  // 30
  { id:"S15", type:"info", title:"Course complete", body:"Nice work. You’ve finished the Ready Course. You can now attempt the Certification Run (timed + hearts).", visual:"trophy", xp:10 },
];


function isCourseComplete(){
  return !!state.attempt.courseCompleted;
}
function awardXP(xp){
  const next = (state.attempt.courseXP || 0) + (xp || 0);
  saveAttemptData({ courseXP: next });
}

function burstConfetti(count=18){
  const colors = [
    "rgba(110,168,254,.95)",
    "rgba(61,220,151,.95)",
    "rgba(255,204,102,.95)",
    "rgba(232,238,252,.92)",
    "rgba(255,92,92,.90)"
  ];
  for(let i=0;i<count;i++){
    const d = document.createElement("div");
    d.className = "confetti";
    d.style.left = Math.random()*100 + "vw";
    d.style.setProperty("--c", colors[Math.floor(Math.random()*colors.length)]);
    d.style.animationDelay = (Math.random()*0.12) + "s";
    document.body.appendChild(d);
    setTimeout(()=> d.remove(), 1400);
  }
}

function popId(id){
  const el = document.getElementById(id);
  if(!el) return;
  el.classList.remove("pop");
  void el.offsetWidth; // reflow
  el.classList.add("pop");
}



function buildExamQuestions(){
  const A = BANK.filter(q=>q.moduleTag==="A");
  const B = BANK.filter(q=>q.moduleTag==="B");
  const C = BANK.filter(q=>q.moduleTag==="C");
  const D = BANK.filter(q=>q.moduleTag==="D");
  const pick = (arr, n)=> shuffle(arr).slice(0, Math.min(n, arr.length));
  const picked = [...pick(A, 4), ...pick(D, 3), ...pick(B, 3), ...pick(C, 3)];
  const rest = shuffle(BANK.filter(q=>!picked.some(p=>p.id===q.id)));
  while(picked.length < 13 && rest.length) picked.push(rest.shift());
  return shuffle(picked);
}
function buildPracticeQuestions(module){
  const pool = BANK.filter(q=>q.moduleTag===module);
  return shuffle(pool).slice(0, Math.min(5, pool.length));
}
function moduleName(tag){
  return ({A:"Safety & Risk", B:"Professionalism", C:"Problem Solving", D:"Rules & Integrity"})[tag] || "Module";
}
function moduleBadge(tag){
  if(tag==="A") return \`<span class="badge safety">Safety</span>\`;
  if(tag==="D") return \`<span class="badge rules">Rules</span>\`;
  if(tag==="B") return \`<span class="badge pro">Professionalism</span>\`;
  return \`<span class="badge">Readiness</span>\`;
}
function formatTime(ms){
  if(ms<=0) return "00:00";
  const s = Math.ceil(ms/1000);
  const m = Math.floor(s/60);
  const r = s%60;
  return \`\${String(m).padStart(2,"0")}:\${String(r).padStart(2,"0")}\`;
}
function canAttemptExam(){
  return nowMs() >= (state.attempt.nextAllowedAttemptAt || 0);
}
function go(screen){
  state.screen = screen;
  state.answered = false;
  state.lastAnswerCorrect = null;
  state.lastAnswerInfo = null;
  stopTimer();
  render();
  renderStatusChips();
}
function startPractice(module){
  state.mode = "practice";
  state.module = module;
  state.questions = buildPracticeQuestions(module);
  resetRunState();
  state.hearts = Infinity;
  go("practice");
  loadQuestion();
}
function startExam(){
  if(!isCourseComplete()){
    startCourse();
    return;
  }
  state.mode = "exam";
  state.module = null;
  state.questions = buildExamQuestions();
  resetRunState();
  state.hearts = 3;
  go("exam");
  loadQuestion();
}
function resetRunState(){
  state.score = 0;
  state.scoreMax = 0;
  state.safetyScore = 0;
  state.safetyMax = 0;
  state.criticalFail = false;
  state.qIndex = 0;
  state.current = null;
}

function prepQuestion(raw){
  // Clone to avoid mutating the BANK / original structures.
  const q = JSON.parse(JSON.stringify(raw));
  // Randomize answer position so the correct choice is not always the same letter.
  if(q.options && Number.isInteger(q.correctIndex)){
    const indexed = q.options.map((opt, i)=>({opt, i}));
    const shuffled = shuffle(indexed);
    q.options = shuffled.map(x=>x.opt);
    q.correctIndex = shuffled.findIndex(x=>x.i === raw.correctIndex);
  }
  // Reset any per-render cached shuffle for ordering questions.
  delete q._shuffled;
  return q;
}

function loadQuestion(){
  stopTimer();
  state.answered = false;
  state.lastAnswerCorrect = null;
  state.lastAnswerInfo = null;

  if(state.qIndex >= state.questions.length){
    finishRun();
    return;
  }
  state.current = prepQuestion(state.questions[state.qIndex]);
  const w = state.current.weight || 1;
  state.scoreMax += w;
  if(state.current.moduleTag==="A"){ state.safetyMax += w; }

  state.timeLeft = (state.current.timeLimitSec || 12) * 3;
  startTimer();
  render();
}
function startTimer(){
  stopTimer();
  const tick = () => {
    if(state.answered) return;
    state.timeLeft -= 1;
    if(state.timeLeft <= 0){
      state.timeLeft = 0;
      autoFailTimeout();
      return;
    }
    updateTimerChip();
    state.timer = setTimeout(tick, 1000);
  };
  updateTimerChip();
  state.timer = setTimeout(tick, 1000);
}
function stopTimer(){
  if(state.timer){
    clearTimeout(state.timer);
    state.timer = null;
  }
}
function updateTimerChip(){
  const el = document.getElementById("timerChip");
  if(el){
    const cls = state.timeLeft<=5 ? "bad" : state.timeLeft<=8 ? "warn":"accent";
    el.innerHTML = \`<span class="dot \${cls}"></span><b>\${state.timeLeft}s</b> left\`;
  }
}
function autoFailTimeout(){
  if(state.answered) return;
  state.answered = true;
  stopTimer();

  const q = state.current;
  const isCritical = !!q.isCritical;

  state.lastAnswerCorrect = false;
  state.lastAnswerInfo = { timedOut:true, isCritical };

  if(state.mode==="exam"){
    if(isCritical) state.criticalFail = true;
    state.hearts -= 1;
    if(state.hearts <= 0){
      finishRun();
      return;
    }
    render();
    setTimeout(()=>{ state.qIndex += 1; loadQuestion(); }, 900);
  }else{
    render();
  }
}
function answerMCQ(choiceIndex){
  if(state.answered) return;
  state.answered = true;
  stopTimer();

  const q = state.current;
  const correct = (choiceIndex === q.correctIndex);
  const w = q.weight || 1;
  const isCritical = !!q.isCritical;

  if(correct){
    state.score += w;
    if(q.moduleTag==="A") state.safetyScore += w;
  }else{
    if(state.mode==="exam"){
      state.hearts -= 1;
      if(isCritical) state.criticalFail = true;
    }
  }

  state.lastAnswerCorrect = correct;
  state.lastAnswerInfo = { choiceIndex, correctIndex:q.correctIndex, isCritical };

  render();

  if(state.mode==="exam"){
    const delay = correct ? 550 : 850;
    setTimeout(()=>{
      if(state.hearts <= 0){ finishRun(); return; }
      state.qIndex += 1;
      loadQuestion();
    }, delay);
  }
}
function answerOrder(userOrder){
  if(state.answered) return;
  state.answered = true;
  stopTimer();

  const q = state.current;
  const w = q.weight || 1;

  const correct = arraysEqual(userOrder, q.correctOrder);

  if(correct){
    state.score += w;
    if(q.moduleTag==="A") state.safetyScore += w;
  }else{
    if(state.mode==="exam"){
      state.hearts -= 1;
      if(q.isCritical) state.criticalFail = true;
    }
  }
  state.lastAnswerCorrect = correct;
  state.lastAnswerInfo = { userOrder, correctOrder:q.correctOrder, isCritical:!!q.isCritical };

  render();

  if(state.mode==="exam"){
    setTimeout(()=>{
      if(state.hearts <= 0){ finishRun(); return; }
      state.qIndex += 1;
      loadQuestion();
    }, correct ? 600 : 950);
  }
}
function arraysEqual(a,b){
  if(!a || !b || a.length!==b.length) return false;
  for(let i=0;i<a.length;i++) if(a[i]!==b[i]) return false;
  return true;
}
function finishRun(){
  stopTimer();
  const overallPct = state.scoreMax ? (state.score / state.scoreMax) * 100 : 0;
  const safetyPct = state.safetyMax ? (state.safetyScore / state.safetyMax) * 100 : 0;
  const passed = (overallPct >= 80) && (safetyPct >= 90 || state.safetyMax===0) && !state.criticalFail;

  if(state.mode==="exam"){
    const nextAttempt = passed ? 0 : (24*60*60*1000);
    const newAttemptCount = passed ? state.attempt.attemptCount : (state.attempt.attemptCount + 1);
    const nextAllowed = passed ? 0 : (nowMs() + nextAttempt);
    const timestamp = nowMs();
    const result = passed ? "passed" : "failed";
    const overallScore = Math.round(overallPct);
    const safetyScore = Math.round(safetyPct);

    saveAttemptData({
      lastResult: result,
      lastScore: { overallPct: overallScore, safetyPct: safetyScore, criticalFail: state.criticalFail },
      attemptCount: newAttemptCount,
      nextAllowedAttemptAt: nextAllowed
    });

    // Post to React Native
    postToReactNative('EXAM_RESULT', {
      result,
      overallScore,
      safetyScore,
      integrityScore: overallScore, // Using overall as integrity for now
      attempts: newAttemptCount,
      timestamp,
      passed
    });
  }

  state.result = { overallPct, safetyPct, passed };
  go("result");
}
function renderStatusChips(){
  const el = document.getElementById("statusChips");
  if(!el) return;
  const last = state.attempt.lastResult;
  const lastScore = state.attempt.lastScore;
  const nextAt = state.attempt.nextAllowedAttemptAt || 0;
  const locked = nextAt && nowMs() < nextAt;

  const chips = [];
  chips.push(\`<div class="chip"><span class="dot accent"></span><b>Prototype</b></div>\`);
  chips.push(\`<div class="chip"><span class="dot \${isCourseComplete() ? 'good':'warn'}"></span><b>Course</b> • \${isCourseComplete() ? 'Done' : 'Required'}</div>\`);
  if(last){
    chips.push(\`<div class="chip"><span class="dot \${last==="passed" ? "good":"bad"}"></span><b>\${last.toUpperCase()}</b>\${lastScore ? \` • \${lastScore.overallPct}%\` : ""}</div>\`);
  }else{
    chips.push(\`<div class="chip"><span class="dot warn"></span><b>Not Certified</b></div>\`);
  }
  if(locked){
    chips.push(\`<div class="chip"><span class="dot bad"></span><b>Cooldown</b> • \${formatTime(nextAt - nowMs())}</div>\`);
  }else{
    chips.push(\`<div class="chip"><span class="dot good"></span><b>Exam Available</b></div>\`);
  }
  chips.push(\`<div class="chip"><span class="dot \${state.attempt.attemptCount>=3 ? "bad":"warn"}"></span><b>Attempts</b> • \${state.attempt.attemptCount}/3</div>\`);
  el.innerHTML = chips.join("");
}
function render(){
  const main = document.getElementById("main");
  const side = document.getElementById("side");
  if(!main || !side) return;

  side.innerHTML = renderSidebar();

  if(state.screen==="home"){
    main.innerHTML = renderHome();
    bindHome();
  }else if(state.screen==="practicePick"){
    main.innerHTML = renderPracticePick();
    bindPracticePick();
  }else if(state.screen==="course"){
    main.innerHTML = renderCourse();
    bindCourse();
  }else if(state.screen==="practice"){
    main.innerHTML = renderQuizScreen("practice");
    bindQuiz();
  }else if(state.screen==="examIntro"){
    main.innerHTML = renderExamIntro();
    bindExamIntro();
  }else if(state.screen==="exam"){
    main.innerHTML = renderQuizScreen("exam");
    bindQuiz();
  }else if(state.screen==="result"){
    main.innerHTML = renderResult();
    bindResult();
  }
}
function renderSidebar(){
  const last = state.attempt.lastResult;
  const lastScore = state.attempt.lastScore;
  const locked = (state.attempt.nextAllowedAttemptAt || 0) > nowMs();

  return \`
    <h2>What this tests</h2>
    <p>This prototype mirrors the “Gigz Ready” gate: fast, timed scenarios that predict whether someone can work independently without creating safety, customer, or platform issues.</p>

    <div class="sideList">
      <div class="sideItem">
        <div class="sideIcon">A</div>
        <div>
          <h3>Safety & Risk Judgment</h3>
          <p>Hazard awareness, boundaries, refusing unsafe work. Highest weighting.</p>
        </div>
      </div>
      <div class="sideItem">
        <div class="sideIcon">B</div>
        <div>
          <h3>Professionalism</h3>
          <p>Communication, de-escalation, respect, punctual updates.</p>
        </div>
      </div>
      <div class="sideItem">
        <div class="sideIcon">C</div>
        <div>
          <h3>Problem Solving</h3>
          <p>Confirm scope, prevent damage, handle scope creep cleanly.</p>
        </div>
      </div>
      <div class="sideItem">
        <div class="sideIcon">D</div>
        <div>
          <h3>Rules & Integrity</h3>
          <p>No off-app payment, no falsifying, privacy boundaries (critical fails).</p>
        </div>
      </div>
    </div>

    <div class="toast">
      <b>Pass Rules (Exam):</b><br>
      • Overall ≥ 80%<br>
      • Safety ≥ 90%<br>
      • No critical fail triggers<br>
      • 3 hearts (mistakes) max
      \${lastScore ? \`<br><br><b>Last Exam:</b> \${last?.toUpperCase()} • Overall \${lastScore.overallPct}% • Safety \${lastScore.safetyPct}% \${lastScore.criticalFail ? "• Critical Fail" : ""}\` : ""}
      \${locked ? \`<br><br><b>Cooldown active:</b> Exam unlocks when timer hits 00:00.\` : ""}
      <br><br><a class="resetLink" href="#" id="resetLink">Reset local data</a>
    </div>
  \`;
}

function renderHome(){
  const last = state.attempt.lastResult;
  const locked = (state.attempt.nextAllowedAttemptAt || 0) > nowMs();
  const attempts = state.attempt.attemptCount || 0;
  const certified = last === "passed";
  const courseDone = isCourseComplete();
  const xp = state.attempt.courseXP || 0;

  const title = certified ? "Certified ✅" : "Gigz Ready — Required";
  const desc = certified
    ? "You’ve passed the readiness gate in this prototype. In-app, this would unlock “Accept Jobs”."
    : courseDone
      ? "Course complete. Practice if you want, then take the Certification Run (timed + hearts)."
      : "Start the Ready Course first. It teaches the standards every Gigz contractor must know before the Certification Run.";

  const examDisabled = !courseDone || locked || attempts >= 3;
  const examReason = !courseDone
    ? "Ready Course is required before the exam."
    : attempts >= 3
      ? "You’ve hit the 3-attempt cap (prototype). In production: manual review or mandatory practice reset."
      : locked
        ? "Cooldown active (24h after a failed exam)."
        : "";

  return \`
    <h2>GigzLabs Card</h2>
    <p>This is how it would appear as a tappable card inside the GigzLabs screen.</p>

    <div class="qcard" style="margin-top:14px">
      <div style="display:flex; justify-content:space-between; gap:12px; flex-wrap:wrap; align-items:center">
        <div style="min-width:260px; flex:1">
          <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center">
            <div class="pill"><span class="dot \${certified ? "good":"warn"}"></span><b>\${title}</b></div>
            <div class="pill"><span class="dot \${courseDone ? "good":"warn"}"></span><b>Ready Course</b> • \${courseDone ? "Done" : "Required"}</div>
            <div class="xpPill"><span class="dot accent"></span><b>XP</b> • \${xp}</div>
          </div>

          <div style="height:10px"></div>
          <p>\${desc}</p>
          <div class="progress"><div class="bar" style="width:\${certified ? 100 : (courseDone ? 55 : 18)}%"></div></div>
        </div>

        <div class="btnrow">
          <button id="btnCourse" class="success">\${courseDone ? "Review Course" : "Start Ready Course"}</button>
          <button id="btnPractice" class="secondary">Practice Path</button>
          <button id="btnExam" \${examDisabled ? "disabled":""}>Certification Run</button>
        </div>
      </div>

      \${examReason ? \`<div class="helper" style="margin-top:12px"><b>Note:</b> \${examReason}</div>\` : ""}
    </div>

    <div class="btnrow">
      <button id="btnExamIntro" class="secondary">How the Exam Works</button>
      <button id="btnReset" class="danger">Reset Prototype</button>
    </div>
  \`;
}


function bindHome(){
  document.getElementById("btnCourse")?.addEventListener("click", ()=> startCourse());
  document.getElementById("btnPractice")?.addEventListener("click", ()=> go("practicePick"));
  document.getElementById("btnExam")?.addEventListener("click", ()=> {
    if(!isCourseComplete()){
      startCourse();
      return;
    }
    if(!canAttemptExam()) return;
    if((state.attempt.attemptCount||0) >= 3) return;
    startExam();
  });
  document.getElementById("btnExamIntro")?.addEventListener("click", ()=> go("examIntro"));
  document.getElementById("btnReset")?.addEventListener("click", resetAll);
  document.getElementById("resetLink")?.addEventListener("click", (e)=>{ e.preventDefault(); resetAll(); });
}

function renderPracticePick(){
  return \`
    <h2>Practice Path</h2>
    <p>Pick a module. You’ll get instant feedback + explanations. Practice does <b>not</b> use hearts or cooldowns.</p>

    <div class="sideList" style="margin-top:12px">
      <div class="sideItem">
        <div class="sideIcon">A</div>
        <div style="flex:1">
          <h3>Safety & Risk Judgment</h3>
          <p>Hazards, refusing unsafe work, protecting people + property.</p>
          <div class="btnrow"><button id="pA" class="success">Start Safety Practice</button></div>
        </div>
      </div>

      <div class="sideItem">
        <div class="sideIcon">B</div>
        <div style="flex:1">
          <h3>Professionalism</h3>
          <p>Communication, calm under pressure, respect + boundaries.</p>
          <div class="btnrow"><button id="pB" class="success">Start Professional Practice</button></div>
        </div>
      </div>

      <div class="sideItem">
        <div class="sideIcon">C</div>
        <div style="flex:1">
          <h3>Problem Solving</h3>
          <p>Scope confirmation, damage prevention, handling changes.</p>
          <div class="btnrow"><button id="pC" class="success">Start Problem-Solving Practice</button></div>
        </div>
      </div>

      <div class="sideItem">
        <div class="sideIcon">D</div>
        <div style="flex:1">
          <h3>Rules & Integrity</h3>
          <p>Off-app payments, honesty, privacy, completion rules.</p>
          <div class="btnrow"><button id="pD" class="success">Start Rules Practice</button></div>
        </div>
      </div>
    </div>

    <div class="btnrow" style="margin-top:14px">
      <button id="backHome" class="secondary">Back</button>
      <button id="goExamIntro">Exam Rules</button>
    </div>
  \`;
}
function bindPracticePick(){
  document.getElementById("pA")?.addEventListener("click", ()=> startPractice("A"));
  document.getElementById("pB")?.addEventListener("click", ()=> startPractice("B"));
  document.getElementById("pC")?.addEventListener("click", ()=> startPractice("C"));
  document.getElementById("pD")?.addEventListener("click", ()=> startPractice("D"));
  document.getElementById("backHome")?.addEventListener("click", ()=> go("home"));
  document.getElementById("goExamIntro")?.addEventListener("click", ()=> go("examIntro"));
  document.getElementById("resetLink")?.addEventListener("click", (e)=>{ e.preventDefault(); resetAll(); });
}

function renderExamIntro(){
  const courseDone = isCourseComplete();
  const locked = !canAttemptExam();
  const attempts = state.attempt.attemptCount || 0;
  const disabled = !courseDone || locked || attempts >= 3;

  const reason = !courseDone
    ? "You must complete the Ready Course before taking the Certification Run."
    : attempts >= 3
      ? "Attempt cap reached (3/3). In production: manual review or mandatory practice reset."
      : locked
        ? \`Cooldown active. Exam unlocks in \${formatTime(state.attempt.nextAllowedAttemptAt - nowMs())}.\`
        : "Ready when you are.";

  return \`
    <h2>Certification Run (Exam Mode)</h2>
    <p>This is the gate that would unlock <b>Accept Jobs</b>.</p>

    <div class="qcard" style="margin-top:14px">
      <div class="qmeta">
        <span class="badge">~13 Questions</span>
        <span class="badge">Timed</span>
        <span class="badge">3 Hearts</span>
        <span class="badge critical">Critical Fail Rules</span>
      </div>

      <p><b>Pass Rules:</b><br>
        • Overall ≥ 80%<br>
        • Safety ≥ 90%<br>
        • No critical fail triggers<br>
        • Run ends if hearts hit 0
      </p>

      <div class="helper" style="margin-top:12px"><b>Status:</b> \${reason}</div>

      <div class="btnrow" style="margin-top:14px">
        <button id="startExam" \${disabled ? "disabled":""}>Start Certification Run</button>
        <button id="startCourse" class="success">\${courseDone ? "Review Ready Course" : "Start Ready Course"}</button>
        <button id="practiceFirst" class="secondary">Do Practice First</button>
        <button id="backHome" class="secondary">Back</button>
      </div>
    </div>
  \`;
}


function bindExamIntro(){
  document.getElementById("startExam")?.addEventListener("click", ()=>{
    if(!isCourseComplete()){
      startCourse();
      return;
    }
    if(!canAttemptExam()) return;
    if((state.attempt.attemptCount||0) >= 3) return;
    startExam();
  });
  document.getElementById("startCourse")?.addEventListener("click", ()=> startCourse());
  document.getElementById("practiceFirst")?.addEventListener("click", ()=> go("practicePick"));
  document.getElementById("backHome")?.addEventListener("click", ()=> go("home"));
  document.getElementById("resetLink")?.addEventListener("click", (e)=>{ e.preventDefault(); resetAll(); });
}



function courseVisual(name){
  const common = 'viewBox="0 0 220 160" xmlns="http://www.w3.org/2000/svg"';
  if(name==="welcome"){
    return \`<svg \${common}>
      <rect x="14" y="18" width="192" height="124" rx="18" fill="rgba(110,168,254,.18)" stroke="rgba(110,168,254,.35)"/>
      <circle cx="70" cy="70" r="22" fill="rgba(61,220,151,.28)"/>
      <circle cx="150" cy="62" r="14" fill="rgba(255,204,102,.30)"/>
      <path d="M52 115c18-20 40-30 66-30s48 10 66 30" fill="none" stroke="rgba(255,255,255,.65)" stroke-width="6" stroke-linecap="round"/>
      <text x="110" y="105" text-anchor="middle" fill="rgba(232,238,252,.9)" font-size="18" font-weight="800">READY</text>
    </svg>\`;
  }
  if(name==="safety" || name==="stairs"){
    return \`<svg \${common}>
      <rect x="18" y="22" width="184" height="116" rx="18" fill="rgba(255,204,102,.10)" stroke="rgba(255,204,102,.35)"/>
      <path d="M55 120h30V95h30V70h30V45h30" fill="none" stroke="rgba(232,238,252,.85)" stroke-width="10" stroke-linejoin="round"/>
      <circle cx="60" cy="55" r="14" fill="rgba(255,92,92,.30)"/>
      <path d="M60 42v26" stroke="rgba(255,92,92,.85)" stroke-width="6" stroke-linecap="round"/>
    </svg>\`;
  }
  if(name==="chat"){
    return \`<svg \${common}>
      <rect x="18" y="22" width="184" height="116" rx="18" fill="rgba(110,168,254,.12)" stroke="rgba(110,168,254,.35)"/>
      <rect x="36" y="44" width="120" height="26" rx="13" fill="rgba(110,168,254,.18)"/>
      <rect x="66" y="78" width="120" height="26" rx="13" fill="rgba(61,220,151,.16)"/>
      <path d="M70 108l-14 18" stroke="rgba(110,168,254,.55)" stroke-width="6" stroke-linecap="round"/>
      <path d="M150 108l14 18" stroke="rgba(61,220,151,.55)" stroke-width="6" stroke-linecap="round"/>
    </svg>\`;
  }
  if(name==="shield"){
    return \`<svg \${common}>
      <rect x="18" y="22" width="184" height="116" rx="18" fill="rgba(61,220,151,.10)" stroke="rgba(61,220,151,.30)"/>
      <path d="M110 44c22 12 44 10 44 10v38c0 34-28 52-44 60-16-8-44-26-44-60V54s22 2 44-10z"
        fill="rgba(61,220,151,.18)" stroke="rgba(232,238,252,.75)" stroke-width="6" />
      <path d="M92 94l12 14 26-30" fill="none" stroke="rgba(232,238,252,.85)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>\`;
  }
  if(name==="clipboard"){
    return \`<svg \${common}>
      <rect x="18" y="22" width="184" height="116" rx="18" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.16)"/>
      <rect x="74" y="34" width="72" height="22" rx="10" fill="rgba(110,168,254,.16)" stroke="rgba(110,168,254,.30)"/>
      <rect x="58" y="64" width="104" height="10" rx="5" fill="rgba(232,238,252,.55)"/>
      <rect x="58" y="84" width="84" height="10" rx="5" fill="rgba(232,238,252,.40)"/>
      <rect x="58" y="104" width="94" height="10" rx="5" fill="rgba(232,238,252,.35)"/>
    </svg>\`;
  }
  if(name==="rules"){
    return \`<svg \${common}>
      <rect x="18" y="22" width="184" height="116" rx="18" fill="rgba(110,168,254,.10)" stroke="rgba(110,168,254,.30)"/>
      <path d="M70 46h80v12H70zM70 70h80v12H70zM70 94h80v12H70z" fill="rgba(232,238,252,.65)"/>
      <circle cx="56" cy="52" r="8" fill="rgba(61,220,151,.55)"/>
      <circle cx="56" cy="76" r="8" fill="rgba(61,220,151,.55)"/>
      <circle cx="56" cy="100" r="8" fill="rgba(61,220,151,.55)"/>
    </svg>\`;
  }
  if(name==="cash"){
    return \`<svg \${common}>
      <rect x="18" y="22" width="184" height="116" rx="18" fill="rgba(255,92,92,.10)" stroke="rgba(255,92,92,.28)"/>
      <rect x="52" y="54" width="116" height="60" rx="12" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.18)"/>
      <circle cx="110" cy="84" r="18" fill="rgba(255,204,102,.22)" stroke="rgba(255,204,102,.45)" stroke-width="4"/>
      <path d="M110 72v24" stroke="rgba(255,204,102,.85)" stroke-width="6" stroke-linecap="round"/>
      <path d="M98 84h24" stroke="rgba(255,204,102,.85)" stroke-width="6" stroke-linecap="round"/>
    </svg>\`;
  }
  if(name==="trophy"){
    return \`<svg \${common}>
      <rect x="18" y="22" width="184" height="116" rx="18" fill="rgba(61,220,151,.10)" stroke="rgba(61,220,151,.30)"/>
      <path d="M80 48h60v16c0 18-12 30-30 30S80 82 80 64V48z" fill="rgba(255,204,102,.22)" stroke="rgba(255,204,102,.55)" stroke-width="6"/>
      <path d="M70 54h-12c0 20 10 34 28 38" fill="none" stroke="rgba(232,238,252,.75)" stroke-width="6" stroke-linecap="round"/>
      <path d="M150 54h12c0 20-10 34-28 38" fill="none" stroke="rgba(232,238,252,.75)" stroke-width="6" stroke-linecap="round"/>
      <rect x="94" y="96" width="32" height="10" rx="5" fill="rgba(232,238,252,.55)"/>
      <rect x="84" y="110" width="52" height="12" rx="6" fill="rgba(232,238,252,.40)"/>
    </svg>\`;
  }
  return \`<svg \${common}><rect x="18" y="22" width="184" height="116" rx="18" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.12)"/></svg>\`;
}

function prepareCourseStep(){
  const step = COURSE[state.courseIndex];

  // Reset per-step UI state
  state.courseAnswered = false;
  state.courseLastCorrect = null;
  state.courseNote = null;
  state.courseChoice = null;

  state.courseTapChoice = null;
  state.courseTapAnswered = false;

  state.courseOrderAnswered = false;
  state.courseOrder = null;

  // Interactive lesson cards (must tap all to continue on those steps)
  state.courseCardFlips = (step && step.cards) ? Array(step.cards.length).fill(false) : null;

  // Quiz: shuffle options so the correct letter is never predictable
  if(step && step.type==="quiz"){
    const indexed = step.options.map((t,i)=>({t,i}));
    const shuffled = shuffle(indexed);
    state.courseQuizOptions = shuffled.map(x=>x.t);
    state.courseQuizCorrectIndex = shuffled.findIndex(x=>x.i === step.correctIndex);
    state.courseQuizStepId = step.id;
  }else{
    state.courseQuizOptions = null;
    state.courseQuizCorrectIndex = null;
    state.courseQuizStepId = null;
  }

  // Order mini-game: start from a shuffled order (player must drag into correct order)
  if(step && step.type==="order"){
    state.courseOrder = shuffle(step.items.map((_,i)=>i));
  }

  // Tap mini-game: nothing to precompute beyond resets
}

function startCourse(){
  state.courseIndex = 0;
  state.courseAnswered = false;
  state.courseLastCorrect = null;
  state.courseNote = null;
  state.courseChoice = null;
  prepareCourseStep();
  go("course");
}

function completeCourse(){
  const xp = 30;
  const courseCompletedAt = nowMs();
  const courseXP = (state.attempt.courseXP||0) + xp;
  saveAttemptData({ courseCompleted:true, courseCompletedAt, courseXP });

  // Post to React Native
  postToReactNative('COURSE_COMPLETE', {
    courseXP,
    courseCompletedAt
  });

  go("examIntro");
}


function renderTapScene(step){
  // Simple built-in SVG scenes (no external images).
  if(step.tapScene==="hazard1"){
    const hs = step.hotspots || [];
    const choice = state.courseTapChoice;
    const answered = state.courseTapAnswered;
    return \`
      <div class="tapWrap">
        <div class="tapScene">
          <svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto">
            <defs>
              <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="rgba(110,168,254,.18)"/>
                <stop offset="1" stop-color="rgba(61,220,151,.10)"/>
              </linearGradient>
            </defs>

            <!-- Room -->
            <rect x="0" y="0" width="220" height="140" fill="url(#g1)"/>
            <rect x="0" y="92" width="220" height="48" fill="rgba(255,255,255,.06)"/>

            <!-- Rug -->
            <rect x="110" y="72" width="44" height="30" rx="6" fill="rgba(255,204,102,.14)" stroke="rgba(255,204,102,.35)"/>
            <!-- Box -->
            <rect x="156" y="82" width="38" height="30" rx="6" fill="rgba(232,238,252,.08)" stroke="rgba(232,238,252,.22)"/>
            <path d="M156 92h38" stroke="rgba(232,238,252,.22)"/>
            <!-- Spill -->
            <path d="M46 112c10-16 22-20 34-10s18 22 10 32-30 16-44 2-10-16 0-24z" fill="rgba(110,168,254,.16)" stroke="rgba(232,238,252,.22)"/>

            <!-- Hotspots -->
            \${hs.map(h=>{
              const isChosen = choice===h.id;
              const cls = answered
                ? (h.correct ? "hotspot correct" : (isChosen ? "hotspot wrong" : "hotspot"))
                : "hotspot";
              const stroke = answered
                ? (h.correct ? "rgba(61,220,151,.95)" : (isChosen ? "rgba(255,92,92,.95)" : "rgba(232,238,252,.35)"))
                : "rgba(232,238,252,.45)";
              const fill = answered
                ? (h.correct ? "rgba(61,220,151,.18)" : (isChosen ? "rgba(255,92,92,.14)" : "rgba(255,255,255,.02)"))
                : "rgba(255,255,255,.02)";
              return \`<circle class="\${cls}" data-hotspot="\${h.id}" cx="\${h.cx}" cy="\${h.cy}" r="\${h.r}" fill="\${fill}" stroke="\${stroke}" stroke-width="3" />\`;
            }).join("")}
          </svg>
        </div>
        <div class="tapHint"><b>Tip:</b> tap the hazard you would fix first.</div>
      </div>
    \`;
  }
  return \`<div class="tapWrap"><div class="qcard">Tap scene not found.</div></div>\`;
}

function renderCourse(){
  const step = COURSE[state.courseIndex];
  if(!step){
    return \`<div class="animWrap"><h2>Course error</h2><p>Missing course step.</p><div class="btnrow"><button class="secondary" id="backHome">Back</button></div></div>\`;
  }

  // Ensure quiz shuffle is prepared for this step
  if(step.type==="quiz" && state.courseQuizStepId !== step.id){
    prepareCourseStep();
  }

  const total = COURSE.length;
  const idx = state.courseIndex + 1;
  const prog = Math.round(((idx-1)/total)*100);
  const xp = state.attempt.courseXP || 0;

  const effectiveOptions = step.type==="quiz" ? (state.courseQuizOptions || step.options) : null;
  const effectiveCorrect = step.type==="quiz"
    ? (Number.isInteger(state.courseQuizCorrectIndex) ? state.courseQuizCorrectIndex : step.correctIndex)
    : null;

  const cardsDone = step.cards
    ? (Array.isArray(state.courseCardFlips) && state.courseCardFlips.length === step.cards.length && state.courseCardFlips.every(Boolean))
    : true;

  const canNext = (
    (step.type === "info" && cardsDone) ||
    (step.type === "quiz" && state.courseLastCorrect === true) ||
    (step.type === "order" && state.courseLastCorrect === true) ||
    (step.type === "tap" && state.courseLastCorrect === true)
  );

  // Blocks
  const cardsBlock = step.cards ? \`
    <div class="qcard" style="margin-top:14px">
      <div class="qmeta">
        <span class="badge">Tap-to-learn</span>
        <span class="badge">Required</span>
      </div>
      <div class="helper"><b>Complete:</b> Tap all cards to reveal (\${(state.courseCardFlips||[]).filter(Boolean).length}/\${step.cards.length}).</div>
      <div class="flipGrid">
        \${step.cards.map((c, i)=>{
          const flipped = (state.courseCardFlips && state.courseCardFlips[i]) ? "flipped" : "";
          return \`<div class="flipCard \${flipped}" data-flip="\${i}">
            <div class="front">\${escapeHtml(c.front)}</div>
            <div class="back">\${escapeHtml(c.back)}</div>
          </div>\`;
        }).join("")}
      </div>
    </div>
  \` : "";

  const infoBlock = step.type==="info" ? \`
    <div class="qcard" style="margin-top:14px">
      <div class="qmeta">
        <span class="badge">Lesson</span>
        <span class="badge">Required</span>
      </div>
      <p class="courseBody">\${escapeHtml(step.body)}</p>
      \${cardsBlock}
    </div>
  \` : "";

  const quizBlock = step.type==="quiz" ? \`
    <div class="qcard \${state.courseNote==='shake' ? 'shake':''}" style="margin-top:14px" id="coursePanel">
      <div class="qmeta">
        <span class="badge">Quick Check</span>
        <span class="badge">Required</span>
      </div>
      <div class="qtitle">\${escapeHtml(step.body)}</div>
      <div class="options">
        \${effectiveOptions.map((t, i)=>{
          let cls = "opt";
          const disabled = state.courseAnswered ? "disabled" : "";
          if(state.courseAnswered){
            if(i === effectiveCorrect) cls += " correct";
            else if(state.courseChoice === i) cls += " wrong";
          }
          return \`<button class="\${cls}" \${disabled} data-course-choice="\${i}">\${escapeHtml(t)}</button>\`;
        }).join("")}
      </div>
      \${
        state.courseAnswered
          ? \`<div class="toast" style="margin-top:12px">
              <b>\${state.courseLastCorrect ? "Correct ✅" : "Try again ❌"}</b><br>
              \${escapeHtml(step.explanation || "")}
              \${!state.courseLastCorrect ? \`<div class="btnrow" style="margin-top:10px"><button id="courseRetry" class="secondary">Try again</button></div>\` : ""}
            </div>\`
          : \`<div class="helper"><b>Rule:</b> Answer correctly to continue.</div>\`
      }
    </div>
  \` : "";

  const orderBlock = step.type==="order" ? \`
    <div class="qcard \${state.courseNote==='shake' ? 'shake':''}" style="margin-top:14px" id="coursePanel">
      <div class="qmeta">
        <span class="badge">Mini-Game</span>
        <span class="badge">Reorder items</span>
        <span class="badge">Required</span>
      </div>
      <div class="qtitle">\${escapeHtml(step.body)}</div>
      <div class="helper">Use the buttons to reorder items, then submit.</div>
      <ul id="courseOrderList" class="orderList">
        \${(state.courseOrder || step.items.map((_,i)=>i)).map((itemIdx, position)=>{
          const text = step.items[itemIdx];
          const disabled = state.courseOrderAnswered;
          const isFirst = position === 0;
          const isLast = position === (state.courseOrder || step.items).length - 1;
          return \`<li class="orderItem" data-idx="\${itemIdx}" data-position="\${position}">
            <span class="orderNum">\${position + 1}</span>
            <span class="orderText">\${escapeHtml(text)}</span>
            <div class="orderBtns">
              <button class="orderBtn" onclick="moveCourseOrderItem(\${position}, -1)" \${disabled || isFirst ? 'disabled' : ''}>↑</button>
              <button class="orderBtn" onclick="moveCourseOrderItem(\${position}, 1)" \${disabled || isLast ? 'disabled' : ''}>↓</button>
            </div>
          </li>\`;
        }).join("")}
      </ul>
      \${
        state.courseOrderAnswered
          ? \`<div class="toast" style="margin-top:12px">
              <b>\${state.courseLastCorrect ? "Correct ✅" : "Try again ❌"}</b><br>
              \${escapeHtml(step.explanation || "")}
              \${!state.courseLastCorrect ? \`<div class="btnrow" style="margin-top:10px"><button id="courseRetryOrder" class="secondary">Try again</button></div>\` : ""}
            </div>\`
          : \`<div class="btnrow" style="margin-top:12px"><button id="courseSubmitOrder">Submit Order</button></div>\`
      }
    </div>
  \` : "";

  const tapBlock = step.type==="tap" ? \`
    <div class="qcard \${state.courseNote==='shake' ? 'shake':''}" style="margin-top:14px" id="coursePanel">
      <div class="qmeta">
        <span class="badge">Mini-Game</span>
        <span class="badge">Tap</span>
        <span class="badge">Required</span>
      </div>
      <div class="qtitle">\${escapeHtml(step.body)}</div>
      \${renderTapScene(step)}
      \${
        state.courseTapAnswered
          ? \`<div class="toast" style="margin-top:12px">
              <b>\${state.courseLastCorrect ? "Correct ✅" : "Try again ❌"}</b><br>
              \${escapeHtml(step.explanation || "")}
              \${!state.courseLastCorrect ? \`<div class="btnrow" style="margin-top:10px"><button id="courseRetryTap" class="secondary">Try again</button></div>\` : ""}
            </div>\`
          : \`<div class="helper"><b>Rule:</b> Tap the hazard you should handle first.</div>\`
      }
    </div>
  \` : "";

  const mainBlock = (step.type==="info" ? infoBlock : (step.type==="quiz" ? quizBlock : (step.type==="order" ? orderBlock : tapBlock)));

  return \`
    <div class="animWrap">
      <div class="quizHeader">
        <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center">
          <div class="chip"><span class="dot \${isCourseComplete() ? "good":"warn"}"></span><b>Course</b> • \${idx}/\${total}</div>
          <div class="xpPill" id="xpPill"><span class="dot accent"></span><b>XP</b> • \${xp}</div>
        </div>
        <div style="min-width:220px; flex:1; max-width:320px">
          <div class="progress"><div class="bar" style="width:\${prog}%"></div></div>
        </div>
      </div>

      <h2 class="courseTitle">\${escapeHtml(step.title)}</h2>

      <div class="courseHero">
        <div class="heroVisual">\${courseVisual(step.visual)}</div>
        <p class="courseBody">\${escapeHtml(step.type==="info"
          ? "Quick lesson. Tap through and learn the Gigz standard."
          : step.type==="quiz"
            ? "Quick check. Pick the best answer."
            : step.type==="order"
              ? "Mini-game. Drag the steps into the best order."
              : "Mini-game. Tap the hazard.")}</p>
      </div>

      \${mainBlock}

      <div class="btnrow" style="margin-top:14px">
        <button id="courseBack" class="secondary" \${state.courseIndex===0 ? "disabled":""}>Back</button>
        \${
          state.courseIndex < COURSE.length-1
            ? \`<button id="courseNext" \${canNext ? "" : "disabled"}>Continue</button>\`
            : \`<button id="courseFinish" class="success" \${canNext ? "" : "disabled"}>Finish Course</button>\`
        }
        <button id="courseQuit" class="secondary">Quit</button>
      </div>

      <div class="helper" style="margin-top:12px">
        <b>Note:</b> This course is forgiving. The exam is not.
      </div>
    </div>
  \`;
}

function bindCourse(){
  const step = COURSE[state.courseIndex];
  if(!step){
    document.getElementById("backHome")?.addEventListener("click", ()=> go("home"));
    return;
  }

  // Tap-to-learn cards
  document.querySelectorAll("[data-flip]").forEach(el=>{
    el.addEventListener("click", ()=>{
      const i = Number(el.getAttribute("data-flip"));
      if(!Array.isArray(state.courseCardFlips)) return;
      state.courseCardFlips[i] = true;
      // micro celebration when the last card is flipped
      if(state.courseCardFlips.every(Boolean)){
        burstConfetti(10);
        popId("xpPill");
      }
      render();
    });
  });

  // Quiz choices
  if(step.type==="quiz"){
    if(step.type==="quiz" && state.courseQuizStepId !== step.id){
      prepareCourseStep();
    }
    const effectiveCorrect = Number.isInteger(state.courseQuizCorrectIndex) ? state.courseQuizCorrectIndex : step.correctIndex;

    document.querySelectorAll("button[data-course-choice]").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        if(state.courseAnswered) return;
        const choice = Number(btn.getAttribute("data-course-choice"));
        state.courseChoice = choice;
        state.courseAnswered = true;

        const correct = (choice === effectiveCorrect);
        state.courseLastCorrect = correct;

        if(correct){
          awardXP(step.xp || 0);
          burstConfetti(18);
          popId("xpPill");
          state.courseNote = null;
        }else{
          state.courseNote = "shake";
        }
        render();
      });
    });

    document.getElementById("courseRetry")?.addEventListener("click", ()=>{
      state.courseAnswered = false;
      state.courseLastCorrect = null;
      state.courseNote = null;
      state.courseChoice = null;
      render();
    });
  }

  // Order mini-game binding
  if(step.type==="order"){
    const listEl = document.getElementById("courseOrderList");
    if(listEl) enableDragReorder(listEl);

    document.getElementById("courseSubmitOrder")?.addEventListener("click", ()=>{
      if(state.courseOrderAnswered) return;
      const order = Array.from(document.querySelectorAll("#courseOrderList .orderItem")).map(li=>Number(li.getAttribute("data-idx")));
      state.courseOrder = order;
      state.courseOrderAnswered = true;

      const correct = JSON.stringify(order) === JSON.stringify(step.correctOrder);
      state.courseLastCorrect = correct;

      if(correct){
        awardXP(step.xp || 0);
        burstConfetti(22);
        popId("xpPill");
        state.courseNote = null;
      }else{
        state.courseNote = "shake";
      }
      render();
    });

    document.getElementById("courseRetryOrder")?.addEventListener("click", ()=>{
      state.courseOrderAnswered = false;
      state.courseLastCorrect = null;
      state.courseNote = null;
      // reshuffle
      state.courseOrder = shuffle(step.items.map((_,i)=>i));
      render();
    });
  }

  // Tap mini-game binding
  if(step.type==="tap"){
    document.querySelectorAll("[data-hotspot]").forEach(el=>{
      el.addEventListener("click", ()=>{
        if(state.courseTapAnswered) return;
        const id = el.getAttribute("data-hotspot");
        state.courseTapChoice = id;
        state.courseTapAnswered = true;

        const h = (step.hotspots || []).find(x=>x.id===id);
        const correct = !!(h && h.correct);
        state.courseLastCorrect = correct;

        if(correct){
          awardXP(step.xp || 0);
          burstConfetti(22);
          popId("xpPill");
          state.courseNote = null;
        }else{
          state.courseNote = "shake";
        }
        render();
      });
    });

    document.getElementById("courseRetryTap")?.addEventListener("click", ()=>{
      state.courseTapAnswered = false;
      state.courseTapChoice = null;
      state.courseLastCorrect = null;
      state.courseNote = null;
      render();
    });
  }

  // Nav buttons
  document.getElementById("courseBack")?.addEventListener("click", ()=>{
    if(state.courseIndex<=0) return;
    state.courseIndex -= 1;
    prepareCourseStep();
    render();
  });

  document.getElementById("courseNext")?.addEventListener("click", ()=>{
    const s = COURSE[state.courseIndex];
    // gate checks:
    const cardsDone = s.cards ? (Array.isArray(state.courseCardFlips) && state.courseCardFlips.every(Boolean)) : true;
    const ok = (
      (s.type==="info" && cardsDone) ||
      (s.type==="quiz" && state.courseLastCorrect === true) ||
      (s.type==="order" && state.courseLastCorrect === true) ||
      (s.type==="tap" && state.courseLastCorrect === true)
    );
    if(!ok) return;

    // For info lessons, award XP on continue (quizzes award on correct)
    if(s.type==="info") awardXP(s.xp || 0);

    state.courseIndex += 1;
    prepareCourseStep();
    render();
  });

  document.getElementById("courseFinish")?.addEventListener("click", ()=>{
    const s = COURSE[state.courseIndex];
    const cardsDone = s.cards ? (Array.isArray(state.courseCardFlips) && state.courseCardFlips.every(Boolean)) : true;
    const ok = (
      (s.type==="info" && cardsDone) ||
      (s.type==="quiz" && state.courseLastCorrect === true) ||
      (s.type==="order" && state.courseLastCorrect === true) ||
      (s.type==="tap" && state.courseLastCorrect === true)
    );
    if(!ok) return;

    if(s.type==="info") awardXP(s.xp || 0);
    burstConfetti(28);
    completeCourse();
  });

  document.getElementById("courseQuit")?.addEventListener("click", ()=> go("home"));
  document.getElementById("resetLink")?.addEventListener("click", (e)=>{ e.preventDefault(); resetAll(); });
}


function renderQuizScreen(mode){
  const q = state.current;
  // Guard: when starting Practice/Exam we render once before loadQuestion() sets state.current.
  // Without this, clicking "Start Practice" can throw and make the UI feel unresponsive.
  if(!q){
    return \`
      <h2>Starting…</h2>
      <p>Loading your first scenario.</p>
      <div class="qcard" style="margin-top:14px">
        <div class="qmeta">
          <span class="badge">Please wait</span>
          <span class="badge">Preparing questions</span>
        </div>
        <div class="progress"><div class="bar" style="width:18%"></div></div>
        <div class="helper" style="margin-top:12px"><b>If this stalls:</b> refresh the page or click “Reset Prototype” on the home screen.</div>
      </div>
    \`;
  }
  const idx = state.qIndex + 1;
  const total = state.questions.length;
  const hearts = (mode==="exam")
    ? \`<div class="chip"><span class="dot \${state.hearts>=2?"good":"bad"}"></span><b>\${"♥".repeat(state.hearts)}\${"♡".repeat(3-state.hearts)}</b></div>\`
    : \`<div class="chip"><span class="dot good"></span><b>Practice</b></div>\`;
  const timer = \`<div class="chip" id="timerChip"><span class="dot accent"></span><b>\${state.timeLeft}s</b> left</div>\`;
  const progPct = Math.round(((idx-1)/total)*100);

  return \`
    <div class="quizHeader">
      <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center">
        \${hearts}
        \${timer}
        <div class="chip"><span class="dot warn"></span><b>Q\${idx}</b> / \${total}</div>
        <div class="chip"><span class="dot \${state.criticalFail ? "bad":"good"}"></span><b>\${state.criticalFail ? "Critical Flag" : "Clean Run"}</b></div>
      </div>
      <div style="min-width:220px; flex:1; max-width:320px">
        <div class="progress"><div class="bar" style="width:\${progPct}%"></div></div>
      </div>
    </div>

    <div class="qcard">
      <div class="qmeta">
        \${moduleBadge(q.moduleTag)}
        \${q.isCritical ? \`<span class="badge critical">Critical</span>\` : ""}
        <span class="badge">Weight \${q.weight || 1}</span>
        <span class="badge">\${mode==="exam" ? "Exam Mode" : "Practice Mode"}</span>
      </div>

      \${renderQuestionBody(q)}
      \${renderFeedbackBlock(q, mode)}
      <div class="minirow">
        <button id="btnQuit" class="secondary">Quit</button>
        \${mode==="practice" ? \`<button id="btnNext" \${state.answered ? "" : "disabled"}>Next</button>\` : ""}
      </div>

      <div class="helper" style="margin-top:12px">
        <b>Module:</b> \${moduleName(q.moduleTag)} •
        <b>Goal:</b> Answer fast and correctly — like real job decisions.
      </div>
    </div>
  \`;
}
function renderQuestionBody(q){
  if(q.type==="chat"){
    return \`
      <div class="chatWrap">
        \${q.chat.map(m => \`<div class="bubble \${m.from==="customer"?"customer":"worker"}">\${escapeHtml(m.text)}<small>\${m.from==="customer"?"Customer":"Worker"}</small></div>\`).join("")}
      </div>
      <div class="qtitle">\${escapeHtml(q.prompt)}</div>
      \${renderOptions(q)}
    \`;
  }
  if(q.type==="order"){
    if(!q._shuffled){
      q._shuffled = shuffle(q.items.map((t, idx)=>({t, idx})));
    }
    return \`
      <div class="qtitle">\${escapeHtml(q.prompt)}</div>
      <ul class="orderList" id="orderList">
        \${q._shuffled.map((it, position)=>{
          const isFirst = position === 0;
          const isLast = position === q._shuffled.length - 1;
          return \`
          <li class="orderItem" data-idx="\${it.idx}" data-position="\${position}">
            <span class="orderNum">\${position + 1}</span>
            <span class="orderText">\${escapeHtml(it.t)}</span>
            <div class="orderBtns">
              <button class="orderBtn" onclick="moveExamOrderItem(\${position}, -1)" \${state.answered || isFirst ? 'disabled' : ''}>↑</button>
              <button class="orderBtn" onclick="moveExamOrderItem(\${position}, 1)" \${state.answered || isLast ? 'disabled' : ''}>↓</button>
            </div>
          </li>\`;
        }).join("")}
      </ul>
      <div class="orderHint">Use buttons to reorder, then press <b>Submit Order</b>.</div>
      <div class="minirow">
        <button id="btnSubmitOrder" \${state.answered ? "disabled":""}>Submit Order</button>
      </div>
    \`;
  }
  return \`
    <div class="qtitle">\${escapeHtml(q.prompt)}</div>
    \${renderOptions(q)}
  \`;
}
function renderOptions(q){
  const disabled = state.answered ? "disabled" : "";
  return \`
    <div class="options">
      \${q.options.map((o, i)=>{
        let cls = "opt";
        if(state.answered){
          if(i === q.correctIndex) cls += " correct";
          else if(state.lastAnswerInfo && state.lastAnswerInfo.choiceIndex === i && state.lastAnswerCorrect===false) cls += " wrong";
        }
        return \`<button class="\${cls}" \${disabled} data-choice="\${i}">
          \${escapeHtml(o.t)}
          <small>\${escapeHtml(o.why)}</small>
        </button>\`;
      }).join("")}
    </div>
  \`;
}
function renderFeedbackBlock(q, mode){
  if(!state.answered){
    return \`<div class="helper"><b>Tip:</b> In Exam Mode, wrong answers cost hearts. Some questions are <b>Critical</b> (instant fail flag).</div>\`;
  }
  if(mode==="practice"){
    const ok = state.lastAnswerCorrect;
    const timedOut = state.lastAnswerInfo?.timedOut;
    const hdr = timedOut ? "Time’s up ⏳" : (ok ? "Correct ✅" : "Not quite ❌");
    const crit = q.isCritical ? \`<span class="badge critical" style="margin-left:8px">Critical</span>\` : "";
    const exp = q.explanation ? \`<div class="helper" style="margin-top:10px"><b>Why it matters:</b> \${escapeHtml(q.explanation)}</div>\` : "";
    return \`
      <div class="toast" style="margin-top:12px">
        <b>\${hdr}</b> \${crit}<br>
        \${ok ? "Nice. This is the kind of decision that prevents damage, conflict, and bans." : "You’d want the correct instinct here before taking real jobs."}
        \${exp}
      </div>
    \`;
  }
  if(mode==="exam"){
    const ok = state.lastAnswerCorrect;
    const timedOut = state.lastAnswerInfo?.timedOut;
    const hdr = timedOut ? "Time’s up ⏳" : (ok ? "✅" : "❌");
    const heartLine = !ok ? \`<br><b>Hearts:</b> \${state.hearts}/3\` : "";
    const critLine = (!ok && q.isCritical) ? \`<br><b>Critical Flag Triggered</b>\` : "";
    return \`<div class="toast" style="margin-top:12px"><b>\${hdr}</b>\${heartLine}\${critLine}</div>\`;
  }
  return "";
}
function bindQuiz(){
  document.querySelectorAll("button.opt").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const i = Number(btn.getAttribute("data-choice"));
      answerMCQ(i);
    });
  });

  const list = document.getElementById("orderList");
  if(list){
    enableDragReorder(list);
    document.getElementById("btnSubmitOrder")?.addEventListener("click", ()=>{
      const items = Array.from(list.querySelectorAll(".orderItem"));
      const userOrder = items.map(li => Number(li.getAttribute("data-idx")));
      answerOrder(userOrder);
    });
  }

  document.getElementById("btnQuit")?.addEventListener("click", ()=> go("home"));

  if(state.mode==="practice"){
    document.getElementById("btnNext")?.addEventListener("click", ()=>{
      if(!state.answered) return;
      state.qIndex += 1;
      loadQuestion();
    });
  }

  document.getElementById("resetLink")?.addEventListener("click", (e)=>{ e.preventDefault(); resetAll(); });

  updateTimerChip();
}
// Move item up or down in course order game
function moveCourseOrderItem(fromPos, direction) {
  const toPos = fromPos + direction;
  const order = state.courseOrder || steps.find(s => s.screen === state.screen && s.type === 'order')?.items.map((_, i) => i) || [];

  if (toPos < 0 || toPos >= order.length) return;

  // Swap items
  const temp = order[fromPos];
  order[fromPos] = order[toPos];
  order[toPos] = temp;

  state.courseOrder = order;
  render();
}

// Move item up or down in exam order game
function moveExamOrderItem(fromPos, direction) {
  const toPos = fromPos + direction;
  const q = quizQuestions[state.quizIdx];

  if (!q._shuffled || toPos < 0 || toPos >= q._shuffled.length) return;

  // Swap items
  const temp = q._shuffled[fromPos];
  q._shuffled[fromPos] = q._shuffled[toPos];
  q._shuffled[toPos] = temp;

  render();
}

function enableDragReorder(listEl){
  // Drag-to-reorder replaced with Move Up/Down buttons for mobile friendliness
  // This function is now a no-op but kept for compatibility
}
function renderResult(){
  const r = state.result || { overallPct:0, safetyPct:0, passed:false };
  const overall = Math.round(r.overallPct);
  const safety = Math.round(r.safetyPct);
  const tag = r.passed
    ? \`<div class="resultTag pass"><span class="dot good"></span><b>PASS</b> • Certified</div>\`
    : \`<div class="resultTag fail"><span class="dot bad"></span><b>FAIL</b> • Not Certified</div>\`;

  const whyFail = [];
  if(!r.passed){
    if(overall < 80) whyFail.push("Overall score below 80%");
    if(safety < 90) whyFail.push("Safety score below 90%");
    if(state.criticalFail) whyFail.push("Critical fail rule triggered");
    if(state.hearts <= 0) whyFail.push("Hearts reached 0");
  }

  const locked = (state.attempt.nextAllowedAttemptAt || 0) > nowMs();
  const cooldownText = locked ? \`Cooldown: exam unlocks in \${formatTime(state.attempt.nextAllowedAttemptAt - nowMs())}.\` : "Exam is available now.";

  return \`
    <h2>Results</h2>
    <p>This is how the platform would decide whether the worker can accept jobs.</p>

    <div class="qcard" style="margin-top:14px">
      \${tag}
      <div class="bigScore">\${overall}%</div>
      <p><b>Safety:</b> \${safety}% • <b>Critical Flag:</b> \${state.criticalFail ? "Yes" : "No"}</p>
      \${!r.passed ? \`<div class="toast"><b>Why you failed:</b><br>\${whyFail.map(x=>"• "+escapeHtml(x)).join("<br>")}</div>\` : ""}
      <div class="helper" style="margin-top:12px"><b>Status:</b> \${cooldownText}</div>

      <div class="btnrow" style="margin-top:14px">
        <button id="backHome" class="secondary">Back to GigzLabs</button>
        <button id="practiceAgain" class="success">Practice Path</button>
        <button id="retryExam" \${(!canAttemptExam() || (state.attempt.attemptCount||0)>=3) ? "disabled":""}>Retry Exam</button>
      </div>
    </div>
  \`;
}
function bindResult(){
  document.getElementById("backHome")?.addEventListener("click", ()=> go("home"));
  document.getElementById("practiceAgain")?.addEventListener("click", ()=> go("practicePick"));
  document.getElementById("retryExam")?.addEventListener("click", ()=>{
    if(!canAttemptExam()) return;
    if((state.attempt.attemptCount||0) >= 3) return;
    startExam();
  });
  document.getElementById("resetLink")?.addEventListener("click", (e)=>{ e.preventDefault(); resetAll(); });
}
function escapeHtml(str){
  return String(str)
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}

renderStatusChips();
render();

document.addEventListener("click", (e)=>{
  if(e.target && e.target.id === "resetLink"){
    e.preventDefault();
    resetAll();
  }
});
</script>
</body>
</html>
`;
