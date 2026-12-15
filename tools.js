/* 국가기술자격 CBT 공용 부가기능: 북마크 · 형광펜 · 시험 타이머 · Gemini API 안내 · 계산기를 화면 아래 구석의 "부가기능" 탭에 모은다.
   calc.js가 이 파일을 불러온다. 각 사이트 index.html의 전역(S, Q, CUR_SITE_ID, CUR_KEY, renderQ …)을 그대로 쓴다. */
(function () {
  "use strict";

  if (window.CBTTools) return;

  const CSS = `
#calcBtn { display: none !important; }
#play { padding-bottom: 160px; }
.ct-dock {
  position: fixed; z-index: 40; right: 16px;
  bottom: calc(80px + env(safe-area-inset-bottom, 0px));
  display: flex; flex-direction: column; align-items: flex-end; gap: 8px;
  font-family: var(--font-body); pointer-events: none;
}
.ct-dock > * { pointer-events: auto; }
body.ct-left .ct-dock { right: auto; left: 16px; align-items: flex-start; }
body.ct-left .calc-panel { right: auto; left: 16px; }
.ct-dock [hidden] { display: none !important; }
.ct-fab {
  display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 8px 15px;
  border: 1px solid var(--accent); border-radius: 999px; background: var(--card); color: var(--accent);
  font-size: 14px; font-weight: 700; box-shadow: 0 6px 18px rgba(0, 0, 0, .18);
}
.ct-fab:hover, .ct-fab[aria-expanded="true"] { background: var(--accent); color: var(--card); }
.ct-tray {
  width: 236px; padding: 8px; display: grid; gap: 4px;
  background: var(--card); color: var(--ink); border: 1px solid var(--line); border-radius: 14px;
  box-shadow: 0 14px 36px rgba(0, 0, 0, .22);
}
.ct-item {
  display: grid; grid-template-columns: 24px minmax(0, 1fr) auto; align-items: center; gap: 8px;
  min-height: 44px; padding: 6px 10px; border: 0; border-radius: 9px; background: none;
  text-align: left; font-size: 14.5px; font-weight: 600; line-height: 1.35;
}
.ct-item:hover { background: var(--accent-soft); }
.ct-item small { font-size: 12px; font-weight: 700; color: var(--muted); font-variant-numeric: tabular-nums; }
.ct-item[aria-pressed="true"] small { color: var(--accent); }
.ct-side { border-top: 1px solid var(--line); border-radius: 0 0 9px 9px; font-weight: 500; font-size: 13px; color: var(--muted); }
.ct-pen {
  display: flex; align-items: center; gap: 5px; padding: 6px 8px;
  background: var(--card); border: 1px solid var(--line); border-radius: 999px; box-shadow: 0 6px 18px rgba(0, 0, 0, .18);
}
.ct-color { width: 32px; height: 32px; padding: 0; border-radius: 50%; border: 1px solid var(--line); background: var(--ct-c); }
.ct-color[aria-pressed="true"] { outline: 2.5px solid var(--ink); outline-offset: 1px; }
.ct-penbtn { min-height: 32px; padding: 2px 9px; border: 1px solid var(--line); border-radius: 999px; background: var(--card); font-size: 12.5px; font-weight: 700; white-space: nowrap; }
.ct-penbtn:hover { border-color: var(--accent); color: var(--accent); }
.ct-penbtn[aria-pressed="true"] { background: var(--ink); color: var(--card); border-color: var(--ink); }

.ct-timer {
  width: 236px; padding: 12px; display: grid; gap: 8px;
  background: var(--card); color: var(--ink); border: 1px solid var(--line); border-radius: 14px;
  box-shadow: 0 14px 36px rgba(0, 0, 0, .22);
}
.ct-th { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.ct-tbadge { font-size: 12px; font-weight: 700; color: var(--accent); background: var(--accent-soft); padding: 2px 8px; border-radius: 999px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ct-tclose { min-width: 28px; min-height: 28px; padding: 0 8px; border: 1px solid var(--line); border-radius: 999px; background: none; color: var(--muted); font-size: 12px; font-weight: 600; }
.ct-tclose:hover { border-color: var(--accent); color: var(--accent); }
.ct-tdisp { text-align: center; font-size: 32px; font-weight: 800; font-variant-numeric: tabular-nums; letter-spacing: 0.03em; line-height: 1.15; padding: 4px 0; }
.ct-tdisp.low, .ct-fab.low { color: #d9480f; border-color: #d9480f; }
.ct-tdisp.done { color: #c92a2a; }
.ct-tmsg { min-height: 16px; text-align: center; font-size: 12px; font-weight: 600; color: var(--muted); }
.ct-tmsg.done { color: #c92a2a; }
.ct-trow { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.ct-tquick { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px; }
.ct-tbtn { min-height: 36px; padding: 4px 8px; border: 1px solid var(--line); border-radius: 8px; background: var(--card); color: var(--ink); font-size: 13px; font-weight: 700; }
.ct-tbtn:hover { border-color: var(--accent); color: var(--accent); }
.ct-tbtn.pri { background: var(--accent); border-color: var(--accent); color: var(--card); }
.ct-tbtn.pri:hover { opacity: .92; color: var(--card); }
.ct-tquick .ct-tbtn { min-height: 30px; padding: 2px 4px; font-size: 11.5px; font-weight: 600; }

:root { --ct-y: rgba(255, 221, 51, .55); --ct-g: rgba(92, 214, 125, .45); --ct-p: rgba(255, 122, 182, .42); --ct-b: rgba(92, 176, 255, .42); }
mark.ct-hl { color: inherit; background: var(--ct-c); border-radius: 2px; padding: 0; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
.ct-atom { background: var(--ct-c) !important; box-shadow: 0 0 0 3px var(--ct-c); border-radius: 2px; }
.ct-y { --ct-c: var(--ct-y); } .ct-g { --ct-c: var(--ct-g); } .ct-p { --ct-c: var(--ct-p); } .ct-b { --ct-c: var(--ct-b); }
.ct-live { position: absolute; z-index: 4; pointer-events: none; background: var(--ct-c); border-radius: 2px; }
.ct-live.ct-erase { background: rgba(120, 130, 145, .4); }

body.ct-penning #qcard { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; touch-action: pan-y; }
body.ct-penning #qtext, body.ct-penning #qfig, body.ct-penning #opts li, body.ct-penning #explain .exp { cursor: text; touch-action: pan-y; }
/* 펜을 켠 동안에는 보기 위를 그어도 답이 눌리지 않게 하고, 짧게 누른 것만 답 선택으로 넘긴다 */
body.ct-penning #opts .opt { pointer-events: none; }
body.ct-penning #qcard img { -webkit-user-drag: none; }

.ct-star { margin-left: auto; }
button.chip.ct-star { min-height: 32px; }
.ct-star[aria-pressed="true"] { background: var(--accent-soft); color: var(--accent); border-color: transparent; }
.dot.ct-bm { position: relative; }
.dot.ct-bm::after { content: ""; position: absolute; top: -2px; right: -2px; width: 11px; height: 11px; border-radius: 50%; background: #f0a800; border: 2px solid var(--card); }

.ct-list { list-style: none; margin: 12px 0 0; padding: 0; display: grid; gap: 6px; }
.ct-list li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 6px; align-items: center; border: 1px solid var(--line); border-radius: 10px; background: var(--card); padding-right: 8px; }
.ct-open { min-width: 0; padding: 9px 4px 9px 12px; border: 0; background: none; text-align: left; border-radius: 10px; }
.ct-open:disabled { cursor: default; color: inherit; }
.ct-open b { display: block; font-size: 12.5px; color: var(--accent); }
.ct-open span { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: 14.5px; line-height: 1.5; }
.ct-open img { max-height: 1.6em; width: auto; vertical-align: middle; background: #fff; }
.ct-del { min-width: 40px; min-height: 40px; border: 0; border-radius: 8px; background: none; color: var(--muted); }
.ct-del:hover { background: var(--bad-soft); color: var(--bad); }

.ct-api-modal { z-index: 60; }
.ct-tabs { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin: 12px 0; }
@media (max-width: 480px) { .ct-tabs { grid-template-columns: repeat(2, 1fr); } }
.ct-tab {
  min-height: 38px; padding: 6px 6px; border: 1px solid var(--line); border-radius: 9px;
  background: var(--paper); color: var(--muted); font-size: 13px; font-weight: 700; white-space: nowrap;
}
.ct-tab:hover { border-color: var(--accent); color: var(--accent); }
.ct-tab[aria-selected="true"] { background: var(--accent); border-color: var(--accent); color: var(--card); }
.ct-api-sec { display: grid; gap: 10px; font-size: 14px; line-height: 1.65; color: var(--ink); }
.ct-api-card { background: var(--paper); border: 1px solid var(--line); border-radius: 10px; padding: 12px 14px; }
.ct-api-card.warn { border-left: 4px solid #d9480f; }
.ct-api-card h4 { margin: 0 0 6px; font-size: 14.5px; color: var(--ink); }
.ct-api-card p { margin: 4px 0; color: var(--muted); font-size: 13.5px; }
.ct-api-steps { margin: 6px 0 0; padding: 0; list-style: none; display: grid; gap: 7px; }
.ct-api-steps li { display: grid; grid-template-columns: 22px 1fr; gap: 8px; align-items: start; font-size: 13.5px; }
.ct-api-steps b.n {
  display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px;
  border-radius: 50%; background: var(--accent-soft); color: var(--accent); font-size: 12px;
}
.ct-api-list { margin: 6px 0 0; padding-left: 18px; display: grid; gap: 6px; font-size: 13.5px; color: var(--ink); }
.ct-api-keybox { display: grid; gap: 9px; }
.ct-api-inputrow { display: flex; gap: 6px; align-items: center; }
.ct-api-inputrow input, .ct-api-select {
  flex: 1; min-width: 0; font: inherit; font-size: 13.5px; padding: 8px 10px;
  border: 1px solid var(--line); border-radius: 8px; background: var(--card); color: var(--ink);
}
.ct-api-row { display: grid; grid-template-columns: auto 1fr; gap: 8px; align-items: center; font-size: 13px; color: var(--muted); }
.ct-api-btns { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.ct-api-status { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 700; padding: 3px 10px; border-radius: 999px; background: var(--paper); border: 1px solid var(--line); color: var(--muted); }
.ct-api-status.ok { background: var(--good-soft); color: var(--good); border-color: transparent; }
.ct-api-diag { margin-top: 2px; border-radius: 9px; padding: 10px 12px; font-size: 13px; line-height: 1.6; background: var(--card); border: 1px solid var(--line); display: grid; gap: 6px; }
.ct-api-diag.ok { background: var(--good-soft); color: var(--good); border-color: transparent; font-weight: 600; }
.ct-api-diag.ng { background: var(--bad-soft); color: var(--bad); border-color: transparent; }
.ct-api-diag .raw { font-family: monospace; font-size: 11.5px; opacity: .85; word-break: break-all; }
.ct-api-link {
  padding: 3px 8px; border: 1px solid var(--line); border-radius: 999px;
  background: var(--card); color: var(--accent); font-size: 12px; font-weight: 700; white-space: nowrap;
}
.ct-api-link:hover { border-color: var(--accent); background: var(--accent-soft); }

.ct-diag {
  margin: 16px 0; padding: 14px 16px; border: 1px solid var(--line); border-radius: 14px;
  background: var(--card); color: var(--ink); display: grid; gap: 12px;
}
.ct-diag-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.ct-diag-head h3 { margin: 0; font-size: 15.5px; font-weight: 800; }
.ct-diag-rule {
  font-size: 12px; font-weight: 700; color: var(--muted); background: var(--paper);
  border: 1px solid var(--line); padding: 3px 9px; border-radius: 999px;
}
.ct-diag-sum {
  background: var(--paper); border-radius: 10px; padding: 10px 12px;
  display: grid; gap: 6px; font-size: 13.5px; line-height: 1.55;
}
.ct-diag-sum p { margin: 0; }
.ct-diag-list { display: grid; gap: 8px; }
.ct-diag-row { display: grid; gap: 5px; }
.ct-diag-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; font-size: 13.5px; }
.ct-diag-name { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; min-width: 0; }
.ct-diag-stat { font-size: 13px; font-weight: 700; font-variant-numeric: tabular-nums; color: var(--ink); white-space: nowrap; }
.ct-diag-stat small { font-weight: 500; color: var(--muted); }
.ct-diag-badge { font-size: 11.5px; font-weight: 800; padding: 2px 8px; border-radius: 999px; white-space: nowrap; }
.ct-diag-bar { height: 7px; border-radius: 999px; background: var(--paper); overflow: hidden; }
.ct-diag-bar > i { display: block; height: 100%; border-radius: 999px; }
.ct-diag-badge.lv-weak { background: var(--bad-soft); color: var(--bad); }
.ct-diag-bar > i.lv-weak { background: var(--bad); }
.ct-diag-badge.lv-warn { background: rgba(217, 72, 15, .14); color: #c25e00; }
.ct-diag-bar > i.lv-warn { background: #d9480f; }
.ct-diag-badge.lv-ok { background: var(--accent-soft); color: var(--accent); }
.ct-diag-bar > i.lv-ok { background: var(--accent); }
.ct-diag-badge.lv-good { background: var(--good-soft); color: var(--good); }
.ct-diag-bar > i.lv-good { background: var(--good); }
.ct-diag-acts { display: flex; flex-wrap: wrap; gap: 8px; }
@media (prefers-color-scheme: dark) {
  html:not([data-theme="light"]) .ct-diag-badge.lv-warn { color: #ff9f43; background: rgba(255, 159, 67, .18); }
}
html[data-theme="dark"] .ct-diag-badge.lv-warn { color: #ff9f43; background: rgba(255, 159, 67, .18); }

@media (max-width: 520px) {
  .ct-dock { right: 10px; }
  body.ct-left .ct-dock { left: 10px; }
}
/* 넓은 화면에서는 본문을 가리지 않게 옆 여백에 세로로 세운다 */
@media (min-width: 1000px) and (min-height: 560px) {
  .ct-pen { flex-direction: column; border-radius: 22px; padding: 10px 8px; }
}
/* PC에서 계산기와 펜을 같이 쓸 때 겹치지 않게 계산기가 열린 동안 부가기능 탭을 반대쪽으로 보낸다 */
@media (min-width: 821px) {
  body:has(#calcPanel:not([hidden])) .ct-dock { right: auto; left: 16px; align-items: flex-start; }
  body.ct-left:has(#calcPanel:not([hidden])) .ct-dock { left: auto; right: 16px; align-items: flex-end; }
}
`;

  const $ = id => document.getElementById(id);
  const COLORS = [["y", "노랑"], ["g", "초록"], ["p", "분홍"], ["b", "파랑"]];
  const PREF = "cbt-tools-pref-v1";
  const API_KEY_LS = "gas-gemini-api-key-v1";
  const MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-2.5-flash-lite", "gemini-2.5-flash"];
  let apiTab = "guide";

  function cleanApiKey(k) {
    return String(k || "").trim().replace(/^["'\s]+|["'\s]+$/g, "").replace(/[\r\n\t]/g, "");
  }
  // Google AI Studio는 2026-05-28부터 새 키를 'AQ.'로 시작하는 인증 키(auth key)로 발급해요.
  // 예전 'AIza' 키도 받되, 프로젝트 이름·번호를 잘못 붙여넣은 경우만 걸러요.
  function looksLikeProjectId(k) {
    return /^gen-lang-client-\d+$/i.test(k) || /^projects\//i.test(k) || /^\d{6,}$/.test(k);
  }
  function isLikelyApiKey(k) {
    return !!k && !/\s/.test(k) && !looksLikeProjectId(k) && k.length >= 30;
  }
  function getApiKey() {
    let v = "";
    if (typeof lsGet === "function") v = lsGet(API_KEY_LS) || "";
    else v = readJSON(API_KEY_LS) || "";
    return cleanApiKey(v);
  }
  function setApiKey(k) {
    const val = cleanApiKey(k);
    if (val) {
      if (typeof lsSet === "function") lsSet(API_KEY_LS, val);
      else writeJSON(API_KEY_LS, val);
    } else {
      if (typeof lsDel === "function") lsDel(API_KEY_LS);
      else { try { localStorage.removeItem(API_KEY_LS); } catch (e) {} delete memory[API_KEY_LS]; }
    }
    if (typeof refreshKeyUI === "function") refreshKeyUI();
    syncTray();
    syncApiUI();
  }
  function modelList() {
    const m = pref.model || "auto";
    return m !== "auto" && MODELS.includes(m) ? [m] : MODELS.slice();
  }
  function isModelFallbackErr(status, rawMsg) {
    const low = String(rawMsg || "").toLowerCase();
    if (low.includes("api key not valid") || low.includes("api_key_invalid")) return false;
    return status === 404 || status === 429 || status === 503 ||
      /no longer available|not found|not supported|deprecated|retired|unavailable/i.test(low);
  }
  async function discoverFlashModels(key, triedSet) {
    try {
      const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", { headers: { "x-goog-api-key": key } });
      if (!res.ok) return [];
      const data = await res.json();
      const items = (data && Array.isArray(data.models) ? data.models : [])
        .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes("generateContent"))
        .map(m => String(m.name || "").replace(/^models\//, ""))
        .filter(name => /^gemini-/i.test(name) && !/embedding|imagen|veo|tts|audio|live|aqa|robotics|computer-use|image/i.test(name) && (!triedSet || !triedSet.has(name)));
      const score = name => {
        const ver = name.match(/gemini-(\d+)(?:\.(\d+))?/i);
        const major = ver ? Number(ver[1]) : 0;
        const minor = ver && ver[2] ? Number(ver[2]) : 0;
        const tier = /flash-lite/i.test(name) ? 3 : (/flash/i.test(name) ? 2 : 1);
        return major * 1000 + minor * 10 + tier;
      };
      items.sort((a, b) => score(b) - score(a));
      return items.slice(0, 2);
    } catch (e) {
      return [];
    }
  }
  function diagnoseApiError(status, rawMsg) {
    const msg = String(rawMsg || "");
    const low = msg.toLowerCase();
    if (!status && (low.includes("failed to fetch") || low.includes("networkerror") || low.includes("load failed"))) {
      return "네트워크 연결에 실패했어요. 인터넷 연결, 사내 방화벽, VPN 또는 광고차단기(AdGuard 등)가 Google API(generativelanguage.googleapis.com)를 막고 있지 않은지 확인해 주세요.";
    }
    if (low.includes("no longer available") || low.includes("deprecated") || low.includes("retired")) {
      return "선택한 구버전 모델이 신규 API 키에서 종료되었어요. [키 설정·진단]에서 사용 모델을 '자동(추천)' 또는 'gemini-3.5-flash-lite'로 바꾸고 다시 시도해 주세요.";
    }
    if (status === 401 || low.includes("api key not valid") || low.includes("api_key_invalid") || low.includes("unauthenticated") || (status === 400 && low.includes("key"))) {
      return "API 키가 틀렸거나 삭제·차단된 키예요. AI Studio(aistudio.google.com/apikey) 목록에 지금 있는 키를 앞뒤 공백 없이 다시 복사해 주세요. 2026년 5월 이전에 만든 'AIza' 키는 막혔을 수 있으니 새로 만든 'AQ.' 키를 쓰는 게 안전해요.";
    }
    if (status === 429 && (low.includes("limit: 0") || low.includes("limit:0"))) {
      return "무료 할당량이 0(limit: 0)으로 설정된 상태예요. Google AI Studio(ai.dev/usage)에서 무료 등급 활성화 여부를 확인하거나, [키 설정·진단]에서 모델을 'gemini-3.5-flash-lite'로 바꾸거나 Google Cloud 결제 프로필(신원 확인용, 무료 한도 내 미청구)을 연결해 주세요.";
    }
    if (status === 429 || low.includes("quota") || low.includes("resource_exhausted") || low.includes("rate limit")) {
      return "분당 또는 하루 무료 사용 한도를 잠시 넘겼어요. 30초~1분 뒤 다시 시도하거나, [키 설정·진단]에서 모델을 'gemini-3.5-flash-lite'로 바꿔 보세요.";
    }
    if (status === 403 || low.includes("permission_denied") || low.includes("disabled") || low.includes("referer") || low.includes("referrer")) {
      return "이 API 키에 사용 권한이 없거나 차단되어 있어요. Google Cloud Console에서 만든 키는 'Generative Language API'가 꺼져 있거나 리퍼러 제한에 걸릴 수 있으니, Google AI Studio(aistudio.google.com/apikey)에서 새 키를 발급해 주세요.";
    }
    if (status === 404 || low.includes("not found") || low.includes("not supported for generatecontent")) {
      return "선택한 모델에 접근할 수 없어요. [키 설정·진단]에서 모델을 '자동(추천)'으로 두거나 다른 모델로 바꿔 주세요.";
    }
    if (low.includes("location") || low.includes("region") || low.includes("country")) {
      return "현재 접속 국가/VPN 위치에서 Gemini API가 제한되었어요. VPN을 끄거나 Google 계정 설정을 확인해 주세요.";
    }
    return `호출 중 오류가 발생했어요(${status ? "HTTP " + status : "오류"}). '안될 때 해결' 탭의 안내를 확인해 주세요.`;
  }
  async function callGemini(apiKey, contents) {
    const key = cleanApiKey(apiKey);
    if (!key) {
      const e = new Error("먼저 Gemini API 키를 입력해 주세요.");
      e.status = 0; e.raw = ""; e.tab = "setup";
      throw e;
    }
    if (!isLikelyApiKey(key)) {
      const e = new Error("Gemini API 키는 'AQ.'(2026년 5월 이후 발급) 또는 'AIza'(이전 발급)로 시작하는 긴 문자열이에요. 프로젝트 이름(gen-lang-client-…)이나 다른 글자가 복사되지 않았는지 확인해 주세요.");
      e.status = 400; e.raw = "Invalid key format"; e.tab = "guide";
      throw e;
    }
    const autoMode = !pref.model || pref.model === "auto" || !MODELS.includes(pref.model);
    const list = modelList();
    const tried = new Set();
    let discovered = false;
    let lastStatus = 0, lastRaw = "";
    for (let i = 0; i < list.length; i++) {
      const mdl = list[i];
      tried.add(mdl);
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${mdl}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({ contents })
        });
        let data = null;
        try { data = await res.json(); } catch (je) {}
        if (!res.ok) {
          lastStatus = res.status;
          lastRaw = (data && data.error && data.error.message) ? data.error.message : `HTTP ${res.status}`;
          if (isModelFallbackErr(res.status, lastRaw)) {
            if (i + 1 < list.length) continue;
            if (autoMode && !discovered) {
              discovered = true;
              const extra = await discoverFlashModels(key, tried);
              if (extra.length) { list.push(...extra); continue; }
            }
          }
          const e = new Error(diagnoseApiError(lastStatus, lastRaw));
          e.status = lastStatus; e.raw = lastRaw; e.tab = "trouble";
          throw e;
        }
        const parts = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
        const reply = parts ? parts.map(p => p.text || "").join("\n").trim() : "";
        return { reply: reply || "답변을 불러오지 못했어요.", model: mdl };
      } catch (err) {
        if (err && err.tab) throw err;
        lastStatus = 0;
        lastRaw = err && err.message ? err.message : "Network error";
        const e = new Error(diagnoseApiError(0, lastRaw));
        e.status = 0; e.raw = lastRaw; e.tab = "trouble";
        throw e;
      }
    }
    const e = new Error(diagnoseApiError(lastStatus, lastRaw));
    e.status = lastStatus; e.raw = lastRaw; e.tab = "trouble";
    throw e;
  }

  /* ---------- 저장: 여섯 사이트가 같은 주소(origin)를 쓰므로 사이트·종목별로 키를 나눈다 ---------- */
  let memory = {};
  function readJSON(k) {
    try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : memory[k] || null; } catch (e) { return memory[k] || null; }
  }
  function writeJSON(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); delete memory[k]; }
    catch (e) { memory[k] = v; }
  }
  const storeKey = () => "cbt-tools-v1-" + CUR_SITE_ID + (typeof CUR_KEY === "string" ? "-" + CUR_KEY : "");
  function load() {
    const d = readJSON(storeKey()) || {};
    return {
      b: d.b && typeof d.b === "object" ? d.b : {},
      h: d.h && typeof d.h === "object" ? d.h : {},
      t: d.t && typeof d.t === "object" ? d.t : null
    };
  }
  /* 다른 탭에서 바꾼 내용을 덮어쓰지 않도록 매번 다시 읽고 고친다 */
  function change(fn) { const d = load(); fn(d); writeJSON(storeKey(), d); }

  const pref = Object.assign({ side: "right", color: "y", model: "auto" }, readJSON(PREF) || {});
  const savePref = () => writeJSON(PREF, pref);

  const playing = () => typeof S !== "undefined" && S && !$("play").hidden;
  const curId = () => (playing() ? S.list[S.i] : null);
  const toHtml = s => (typeof M === "function" ? M(s) : String(s == null ? "" : s));

  /* ---------- 시험 타이머 (종목별 실제 시험 시간 기준) ---------- */
  const SITE_EXAM = {
    safety: { min: 150, name: "산업안전기사" },
    hazmat: { min: 90, name: "위험물산업기사" }
  };
  let timerTickId = 0;

  function examInfo() {
    if (typeof CERT !== "undefined" && CERT && Number(CERT.mockMin) > 0) {
      return { min: Number(CERT.mockMin), name: CERT.name || "" };
    }
    return SITE_EXAM[CUR_SITE_ID] || { min: 60, name: "" };
  }
  const fmtSec = sec => {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  };
  function readTimer() {
    const defSec = examInfo().min * 60;
    const raw = load().t;
    if (!raw) return { totalSec: defSec, leftSec: defSec, running: false, endAt: 0 };
    const totalSec = Number(raw.totalSec) > 0 ? Math.round(raw.totalSec) : defSec;
    let leftSec = Number(raw.leftSec) >= 0 ? Math.round(raw.leftSec) : totalSec;
    let running = !!raw.running;
    let endAt = Number(raw.endAt) || 0;
    if (running && endAt > 0) {
      leftSec = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      if (leftSec <= 0) {
        running = false; endAt = 0;
        change(d => { d.t = { totalSec, leftSec: 0, running: false, endAt: 0 }; });
        beepTimer();
      }
    }
    return { totalSec, leftSec, running, endAt };
  }
  function saveTimer(t) {
    change(d => { d.t = { totalSec: t.totalSec, leftSec: t.leftSec, running: !!t.running, endAt: t.endAt || 0 }; });
  }
  function beepTimer() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      [0, 0.22, 0.44].forEach(off => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine"; o.frequency.value = 880;
        g.gain.setValueAtTime(0.08, ctx.currentTime + off);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + off + 0.16);
        o.connect(g); g.connect(ctx.destination);
        o.start(ctx.currentTime + off); o.stop(ctx.currentTime + off + 0.17);
      });
    } catch (e) {}
  }
  function ensureTimerInterval(running) {
    if (running && !timerTickId) {
      timerTickId = setInterval(syncTimerUI, 500);
    } else if (!running && timerTickId) {
      clearInterval(timerTickId);
      timerTickId = 0;
    }
  }
  function toggleTimerRun() {
    const t = readTimer();
    if (t.running) {
      saveTimer({ totalSec: t.totalSec, leftSec: t.leftSec, running: false, endAt: 0 });
    } else {
      const base = t.leftSec > 0 ? t.leftSec : t.totalSec;
      saveTimer({ totalSec: t.totalSec, leftSec: base, running: true, endAt: Date.now() + base * 1000 });
    }
    syncTimerUI();
  }
  function resetTimer(min) {
    const info = examInfo();
    const sec = Math.max(60, Math.min(300 * 60, Math.round((min || info.min) * 60)));
    saveTimer({ totalSec: sec, leftSec: sec, running: false, endAt: 0 });
    syncTimerUI();
  }
  function adjustTimer(deltaMin) {
    const t = readTimer();
    const nextLeft = Math.max(60, Math.min(300 * 60, t.leftSec + deltaMin * 60));
    const nextTotal = Math.max(t.totalSec, nextLeft);
    saveTimer({
      totalSec: nextTotal,
      leftSec: nextLeft,
      running: t.running,
      endAt: t.running ? Date.now() + nextLeft * 1000 : 0
    });
    syncTimerUI();
  }
  function setTimerBox(open) {
    if (!$("ctTimerBox")) return;
    $("ctTimerBox").hidden = !open;
    if (open) setTray(false);
    syncTimerUI();
  }
  function syncTimerUI() {
    if (!$("ctTimerBox")) return;
    const info = examInfo();
    const t = readTimer();
    ensureTimerInterval(t.running);

    const low = t.leftSec > 0 && t.leftSec < 600 && (t.running || t.leftSec < t.totalSec);
    const done = t.leftSec === 0;
    $("ctTLabel").textContent = `${info.name ? info.name + " · " : ""}${info.min}분`;
    $("ctTFull").textContent = `실전 ${info.min}분`;
    $("ctTDisp").textContent = fmtSec(t.leftSec);
    $("ctTDisp").classList.toggle("low", low);
    $("ctTDisp").classList.toggle("done", done);
    $("ctTStart").textContent = t.running ? "일시정지" : (done ? "다시 시작" : (t.leftSec < t.totalSec ? "계속" : "시작"));

    const msg = $("ctTMsg");
    msg.classList.toggle("done", done);
    msg.textContent = done ? "시험 시간이 종료되었어요!" : (t.running ? "측정 중…" : (t.leftSec < t.totalSec ? "일시정지됨" : `실전 기준 ${info.min}분`));

    if ($("ctTimerBtn")) {
      const active = t.running || t.leftSec < t.totalSec;
      $("ctTimerBtn").setAttribute("aria-pressed", String(!$("ctTimerBox").hidden || t.running));
      $("ctTimerBtn").querySelector("small").textContent = active ? fmtSec(t.leftSec) : `${info.min}분 · T`;
    }
    const fab = $("ctFab");
    if (fab) {
      const showClockOnFab = $("ctTimerBox").hidden && (t.running || (t.leftSec > 0 && t.leftSec < t.totalSec) || done);
      fab.classList.toggle("low", showClockOnFab && (low || done));
      fab.innerHTML = showClockOnFab
        ? `<span aria-hidden="true">⏱️</span>${fmtSec(t.leftSec)}`
        : `<span aria-hidden="true">🧰</span>부가기능`;
    }
  }

  /* ---------- 북마크 ---------- */
  const marked = id => !!load().b[id];
  const bookmarkIds = () => {
    const b = load().b;
    return Object.keys(b).filter(id => Q[id]).sort((x, y) => b[y] - b[x]);
  };
  function toggleBookmark(id) {
    if (!id) return;
    change(d => { if (d.b[id]) delete d.b[id]; else d.b[id] = Date.now(); });
    syncStar(); markGrid(); syncTray();
  }
  function syncStar() {
    const id = curId(), meta = $("qmeta");
    if (!id || !meta) return;
    let b = $("ctStar");
    if (!b) {
      b = document.createElement("button");
      b.id = "ctStar"; b.type = "button"; b.className = "chip ct-star";
      b.title = "이 문제 북마크 (단축키 B)";
      b.onclick = () => toggleBookmark(curId());
      meta.appendChild(b);
    }
    const on = marked(id);
    b.setAttribute("aria-pressed", String(on));
    b.textContent = on ? "★ 북마크됨" : "☆ 북마크";
  }
  function markGrid() {
    if (!playing()) return;
    const b = load().b;
    for (const dot of document.querySelectorAll("#grid .dot")) dot.classList.toggle("ct-bm", !!b[S.list[+dot.dataset.k]]);
  }
  function renderList() {
    const ids = bookmarkIds(), mock = playing() && S.kind === "mock";
    $("ctListTitle").textContent = `북마크 ${ids.length}문제`;
    $("ctListNote").textContent = mock
      ? "모의고사를 푸는 중에는 목록만 볼 수 있어요. 제출한 뒤에 북마크 문제로 이동하세요."
      : ids.length ? "문제를 누르면 북마크한 문제만 모아서 그 문제부터 풀어요."
      : "아직 북마크한 문제가 없어요. 문제 위쪽의 ☆ 북마크를 누르면 여기에 모여요.";
    $("ctListAll").hidden = mock || !ids.length;
    const ul = $("ctList");
    ul.innerHTML = "";
    ids.forEach((id, k) => {
      const it = Q[id], li = document.createElement("li");
      li.innerHTML = `<button class="ct-open" type="button"${mock ? " disabled" : ""}><b></b><span></span></button><button class="ct-del" type="button">✕</button>`;
      li.querySelector("b").textContent = `${it.rlabel} · ${it.n}번`;
      li.querySelector("span").innerHTML = toHtml(it.q);
      li.querySelector(".ct-open").onclick = () => playBookmarks(k);
      const del = li.querySelector(".ct-del");
      del.setAttribute("aria-label", `${it.rlabel} ${it.n}번 북마크 해제`);
      del.onclick = () => { toggleBookmark(id); renderList(); $("ctListClose").focus(); };
      ul.appendChild(li);
    });
  }
  function playBookmarks(i) {
    const ids = bookmarkIds();
    if (!ids.length) return;
    closeList();
    startSession("practice", "북마크", "북마크한 문제", ids, i);
  }
  function openList() { setTray(false); renderList(); $("ctListModal").hidden = false; $("ctListClose").focus(); }
  function closeList() { $("ctListModal").hidden = true; $("ctFab").focus({ preventScroll: true }); }

  /* ---------- 형광펜 ----------
     칠한 범위는 [부분, 시작, 끝, 색, 글자]로 저장한다. 부분은 q 문제 · f 자료 · o1~o4 보기 · e 해설.
     위치는 글자 단위로 세고 수식(math)과 그림(img)은 한 글자로 친다. 글자가 달라졌으면(문제 수정) 칠하지 않는다. */
  let pen = false, eraser = false, drag = null;

  function parts() {
    const out = [];
    if ($("qtext")) out.push({ key: "q", el: $("qtext"), hit: $("qtext") });
    if ($("qfig") && !$("qfig").hidden) out.push({ key: "f", el: $("qfig"), hit: $("qfig") });
    document.querySelectorAll("#opts .opt").forEach(b => {
      const tx = b.querySelector(".tx");
      if (tx) out.push({ key: "o" + b.dataset.c, el: tx, hit: b, opt: b });
    });
    const ex = document.querySelector("#explain:not([hidden]) .exp");
    if (ex) out.push({ key: "e", el: ex, hit: ex });
    return out;
  }
  function unitsOf(root) {
    const out = [];
    (function walk(node) {
      for (const c of node.childNodes) {
        if (c.nodeType === 3) for (let i = 0; i < c.data.length; i++) out.push({ n: c, i });
        else if (c.nodeType === 1) {
          const t = c.tagName.toLowerCase();
          if (t === "math" || t === "img") out.push({ el: c });
          else if (t !== "svg" && t !== "style") walk(c);
        }
      }
    })(root);
    return out;
  }
  const textOf = (units, a, b) => units.slice(a, b).map(u => (u.el ? "□" : u.n.data[u.i])).join("");

  function clearMarks(root) {
    for (const m of root.querySelectorAll("mark.ct-hl")) {
      const p = m.parentNode;
      m.replaceWith(...m.childNodes);
      p.normalize();
    }
    for (const a of root.querySelectorAll(".ct-atom")) a.classList.remove("ct-atom", "ct-y", "ct-g", "ct-p", "ct-b");
  }
  function paintPart(p, list) {
    clearMarks(p.el);
    const mine = list.filter(h => h[0] === p.key);
    if (!mine.length) return;
    const units = unitsOf(p.el), color = [];
    for (const [, a, b, c, t] of mine) if (textOf(units, a, b) === t) for (let i = a; i < b; i++) color[i] = c;
    /* 뒤에서부터 감싸야 앞쪽 글자 위치가 그대로 남는다 */
    for (let i = units.length - 1; i >= 0; i--) {
      const u = units[i], c = color[i];
      if (!c) continue;
      if (u.el) { u.el.classList.add("ct-atom", "ct-" + c); continue; }
      let j = i;
      while (j > 0 && units[j - 1].n === u.n && color[j - 1] === c) j--;
      if (u.i + 1 < u.n.data.length) u.n.splitText(u.i + 1);
      const mid = units[j].i ? u.n.splitText(units[j].i) : u.n;
      const m = document.createElement("mark");
      m.className = "ct-hl ct-" + c;
      mid.replaceWith(m);
      m.appendChild(mid);
      i = j;
    }
  }
  function paint() {
    const id = curId();
    if (!id) return;
    const list = load().h[id] || [];
    for (const p of parts()) paintPart(p, list);
  }
  function saveRange(id, p, a, b, c) {
    const units = unitsOf(p.el);
    change(d => {
      const next = [];
      for (const h of d.h[id] || []) {
        if (h[0] !== p.key || h[2] <= a || h[1] >= b) { next.push(h); continue; }
        if (h[1] < a) next.push([h[0], h[1], a, h[3], h[4].slice(0, a - h[1])]);
        if (h[2] > b) next.push([h[0], b, h[2], h[3], h[4].slice(b - h[1])]);
      }
      if (c) next.push([p.key, a, b, c, textOf(units, a, b)]);
      if (next.length) d.h[id] = next; else delete d.h[id];
    });
    paint();
  }
  function clearQuestion() {
    const id = curId();
    if (!id) return;
    change(d => { delete d.h[id]; });
    paint();
  }

  /* 글자마다 화면 위치를 재서 가장 가까운 글자를 찾는다. 버튼(보기) 안에서도, 모든 브라우저에서 똑같이 동작한다. */
  function measure(units) {
    const r = document.createRange(), sx = window.scrollX, sy = window.scrollY;
    return units.map(u => {
      let b;
      if (u.el) b = u.el.getBoundingClientRect();
      else { r.setStart(u.n, u.i); r.setEnd(u.n, u.i + 1); const rs = r.getClientRects(); b = rs[rs.length - 1]; }
      return b && b.width > 0 ? { l: b.left + sx, r: b.right + sx, t: b.top + sy, b: b.bottom + sy } : null;
    });
  }
  function nearest(rects, x, y) {
    let best = -1, score = Infinity;
    rects.forEach((r, i) => {
      if (!r) return;
      const dx = x < r.l ? r.l - x : x > r.r ? x - r.r : 0;
      const dy = y < r.t ? r.t - y : y > r.b ? y - r.b : 0;
      const s = dy * 1000 + dx;
      if (s < score) { score = s; best = i; }
    });
    return best;
  }
  function drawLive() {
    dropLive();
    const a = Math.min(drag.from, drag.to), b = Math.max(drag.from, drag.to), runs = [];
    for (let i = a; i <= b; i++) {
      const r = drag.rects[i], last = runs[runs.length - 1];
      if (!r) continue;
      if (last && Math.abs(last.t - r.t) < 2 && Math.abs(last.b - r.b) < 2 && r.l - last.r < 2 && r.l >= last.l) last.r = Math.max(last.r, r.r);
      else runs.push(Object.assign({}, r));
    }
    const host = document.body.getBoundingClientRect();
    const fixed = getComputedStyle(document.body).position !== "static";
    const ox = fixed ? host.left + window.scrollX : 0, oy = fixed ? host.top + window.scrollY : 0;
    for (const r of runs) {
      const d = document.createElement("div");
      d.className = "ct-live " + (eraser ? "ct-erase" : "ct-" + pref.color);
      d.style.cssText = `left:${r.l - ox}px;top:${r.t - oy}px;width:${r.r - r.l}px;height:${r.b - r.t}px`;
      document.body.appendChild(d);
    }
  }
  function dropLive() { document.querySelectorAll(".ct-live").forEach(x => x.remove()); }
  function endDrag() { drag = null; dropLive(); }

  function bindPen() {
    const card = $("qcard");
    card.addEventListener("pointerdown", e => {
      if (!pen || drag || e.button || !e.isPrimary || !playing()) return;
      if (e.target.closest("button, a")) return;
      const p = parts().find(x => {
        const r = x.hit.getBoundingClientRect();
        return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      });
      if (!p) return;
      const rects = measure(unitsOf(p.el));
      const from = nearest(rects, e.pageX, e.pageY);
      drag = { id: curId(), pid: e.pointerId, p, rects, from, to: from, x: e.clientX, y: e.clientY, moved: false };
      if (e.pointerType === "mouse") e.preventDefault();
    });
    document.addEventListener("pointermove", e => {
      if (!drag || e.pointerId !== drag.pid) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5) return;
      drag.moved = true;
      if (drag.from < 0) return;
      drag.to = nearest(drag.rects, e.pageX, e.pageY);
      drawLive();
    });
    document.addEventListener("pointerup", e => {
      if (!drag || e.pointerId !== drag.pid) return;
      const d = drag;
      endDrag();
      if (!pen || curId() !== d.id || !d.p.el.isConnected) return;
      if (d.moved) {
        if (d.from >= 0) saveRange(d.id, d.p, Math.min(d.from, d.to), Math.max(d.from, d.to) + 1, eraser ? "" : pref.color);
      } else if (eraser) {
        const h = (load().h[d.id] || []).find(x => x[0] === d.p.key && x[1] <= d.from && d.from < x[2]);
        if (h) saveRange(d.id, d.p, h[1], h[2], "");
      } else if (d.p.opt) d.p.opt.click();
    });
    document.addEventListener("pointercancel", e => { if (drag && e.pointerId === drag.pid) endDrag(); });
  }
  function setPen(on) {
    pen = !!on && !!curId();
    if (!pen) { eraser = false; endDrag(); }
    document.body.classList.toggle("ct-penning", pen);
    syncTray();
  }

  /* ---------- 부가기능 탭 ---------- */
  function buildUI() {
    const st = document.createElement("style");
    st.id = "cbt-tools-css";
    st.textContent = CSS;
    document.head.appendChild(st);

    const navIn = document.querySelector(".navbar .in");
    if (navIn) navIn.classList.remove("has-calc");

    const dock = document.createElement("div");
    dock.className = "ct-dock";
    dock.id = "ctDock";
    dock.innerHTML =
      `<div class="ct-tray" id="ctTray" role="group" aria-label="부가기능" hidden>` +
        `<button class="ct-item" id="ctBm" type="button"><span aria-hidden="true">🔖</span><span>이 문제 북마크</span><small></small></button>` +
        `<button class="ct-item" id="ctBmList" type="button"><span aria-hidden="true">📑</span><span>북마크 모아보기</span><small></small></button>` +
        `<button class="ct-item" id="ctPenBtn" type="button"><span aria-hidden="true">🖍️</span><span>형광펜</span><small></small></button>` +
        `<button class="ct-item" id="ctTimerBtn" type="button"><span aria-hidden="true">⏱️</span><span>시험 타이머</span><small></small></button>` +
        `<button class="ct-item" id="ctCalc" type="button"><span aria-hidden="true">🧮</span><span>공학용 계산기</span><small></small></button>` +
        `<button class="ct-item" id="ctApiBtn" type="button"><span aria-hidden="true">✨</span><span>Gemini API 안내</span><small></small></button>` +
        `<button class="ct-item ct-side" id="ctSide" type="button"><span aria-hidden="true">↔</span><span></span></button>` +
      `</div>` +
      `<div class="ct-timer" id="ctTimerBox" role="group" aria-label="시험 타이머" hidden>` +
        `<div class="ct-th"><span class="ct-tbadge" id="ctTLabel"></span><button class="ct-tclose" id="ctTClose" type="button">접기</button></div>` +
        `<div class="ct-tdisp" id="ctTDisp">00:00</div>` +
        `<div class="ct-tmsg" id="ctTMsg"></div>` +
        `<div class="ct-trow"><button class="ct-tbtn pri" id="ctTStart" type="button">시작</button><button class="ct-tbtn" id="ctTReset" type="button">초기화</button></div>` +
        `<div class="ct-tquick"><button class="ct-tbtn" id="ctTFull" type="button"></button><button class="ct-tbtn" id="ctT30" type="button">30분</button><button class="ct-tbtn" id="ctTMinus" type="button">-5분</button><button class="ct-tbtn" id="ctTPlus" type="button">+5분</button></div>` +
      `</div>` +
      `<div class="ct-pen" id="ctPen" role="group" aria-label="형광펜 도구" hidden>` +
        COLORS.map(([k, n]) => `<button class="ct-color ct-${k}" type="button" data-color="${k}" aria-label="${n} 형광펜" title="${n}"></button>`).join("") +
        `<button class="ct-penbtn" id="ctErase" type="button" title="그은 곳만 지우기">지우개</button>` +
        `<button class="ct-penbtn" id="ctClear" type="button" title="이 문제의 형광펜 모두 지우기">모두 지움</button>` +
        `<button class="ct-penbtn" id="ctPenOff" type="button" aria-label="형광펜 끄기">끄기</button>` +
      `</div>` +
      `<button class="ct-fab" id="ctFab" type="button" aria-expanded="false" aria-controls="ctTray"><span aria-hidden="true">🧰</span>부가기능</button>`;
    document.body.appendChild(dock);

    const modal = document.createElement("div");
    modal.className = "modal-bg";
    modal.id = "ctListModal";
    modal.hidden = true;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "ctListTitle");
    modal.innerHTML =
      `<div class="modal"><div class="modal-head"><h3 id="ctListTitle"></h3><button class="modal-close" id="ctListClose" type="button">닫기</button></div>` +
      `<p class="modal-meta" id="ctListNote"></p><button class="btn" id="ctListAll" type="button">북마크한 문제 처음부터 풀기</button><ul class="ct-list" id="ctList"></ul></div>`;
    document.body.appendChild(modal);

    const apiModal = document.createElement("div");
    apiModal.className = "modal-bg ct-api-modal";
    apiModal.id = "ctApiModal";
    apiModal.hidden = true;
    apiModal.setAttribute("role", "dialog");
    apiModal.setAttribute("aria-modal", "true");
    apiModal.setAttribute("aria-labelledby", "ctApiTitle");
    apiModal.innerHTML =
      `<div class="modal">` +
        `<div class="modal-head"><h3 id="ctApiTitle">✨ Gemini API 상세 안내</h3><button class="modal-close" id="ctApiClose" type="button">닫기</button></div>` +
        `<p class="modal-meta">무료 개인 API 키 발급부터 안 될 때 해결 방법까지 한곳에 모았어요.</p>` +
        `<div class="ct-tabs" role="tablist" aria-label="Gemini API 안내 탭">` +
          `<button class="ct-tab" id="ctApiTab-guide" type="button" role="tab" aria-selected="true" aria-controls="ctApiPane-guide">발급 방법</button>` +
          `<button class="ct-tab" id="ctApiTab-trouble" type="button" role="tab" aria-selected="false" aria-controls="ctApiPane-trouble">안될 때 해결</button>` +
          `<button class="ct-tab" id="ctApiTab-policy" type="button" role="tab" aria-selected="false" aria-controls="ctApiPane-policy">요금·보안</button>` +
          `<button class="ct-tab" id="ctApiTab-setup" type="button" role="tab" aria-selected="false" aria-controls="ctApiPane-setup">키 설정·진단</button>` +
        `</div>` +
        `<div class="ct-api-sec" id="ctApiPane-guide" role="tabpanel" aria-labelledby="ctApiTab-guide">` +
          `<div class="ct-api-card warn"><h4>중요! 반드시 Google AI Studio에서 개인 계정으로 발급하세요</h4>` +
            `<p><b>Google Cloud Console</b>에서 만든 키는 API가 꺼져 있어 바로 안 되는 경우가 많아요. 또 <b>학교·회사(@ac.kr, 사내 도메인) 계정</b>은 관리자가 막아둘 수 있으니 <b>개인 @gmail.com 계정</b>을 사용해 주세요.</p>` +
          `</div>` +
          `<div class="ct-api-card"><h4>무료 API 키 발급 5단계</h4>` +
            `<ol class="ct-api-steps">` +
              `<li><b class="n">1</b><span><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">Google AI Studio (aistudio.google.com/apikey)</a>에 <b>개인 Google 계정</b>으로 로그인해요.</span></li>` +
              `<li><b class="n">2</b><span>오른쪽 위 <b>API 키 만들기 (Create API key)</b>를 누르고, 프로젝트 선택 창이 뜨면 <b>새 프로젝트에서 만들기</b>(또는 기본 프로젝트)를 선택해요.</span></li>` +
              `<li><b class="n">3</b><span>생성된 키 목록에서 <b><code>AQ.</code>로 시작하는 긴 문자열</b>을 복사해요. (2026년 5월 이전에 만든 키는 <code>AIza...</code>로 시작해요. 프로젝트 이름·숫자 ID가 아니에요!)</span></li>` +
              `<li><b class="n">4</b><span>만약 키 제한 설정을 열었다면 <b>애플리케이션 제한</b>은 <b>없음</b>(또는 <code>https://pasaeng1592-lang.github.io/*</code> 허용)으로 두세요.</span></li>` +
              `<li><b class="n">5</b><span>오른쪽 <b>키 설정·진단</b> 탭에 붙여넣고 <b>저장 → 연결 테스트</b>를 누르면 6개 CBT 사이트 전체에 바로 연결돼요.</span></li>` +
            `</ol>` +
          `</div>` +
          `<div class="ct-api-card"><h4>키 발급이 번거롭거나 안 될 때는?</h4>` +
            `<p>API 키가 없어도 질문창 아래의 <b>프롬프트 복사</b> 버튼을 눌러 Gemini · Claude · ChatGPT 웹사이트에 그대로 붙여넣어 바로 질문할 수 있어요.</p>` +
          `</div>` +
          `<div class="ct-api-btns">` +
            `<a class="btn" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" style="text-decoration:none">AI Studio 무료 키 발급 ↗</a>` +
            `<button class="btn quiet" id="ctApiGoSetup" type="button">키 설정·진단으로 이동</button>` +
          `</div>` +
        `</div>` +
        `<div class="ct-api-sec" id="ctApiPane-trouble" role="tabpanel" aria-labelledby="ctApiTab-trouble" hidden>` +
          `<div class="ct-api-card"><h4>자주 겪는 오류 원인 &amp; 해결 방법</h4>` +
            `<ul class="ct-api-list">` +
              `<li><b>① <code>400 / API key not valid</code></b><br>키 앞뒤에 공백·따옴표가 들어갔거나, <code>AQ.</code>/<code>AIza</code> 키 대신 <b>프로젝트 이름/번호</b>를 넣었거나, 이미 삭제된 키입니다. 2026년 5월 이전에 만든 <code>AIza</code> 키는 Google이 막았을 수 있어요. AI Studio 목록에 있는 키를 다시 복사해 붙여넣어 주세요.</li>` +
              `<li><b>② <code>429 / Quota exceeded (limit: 0)</code></b><br>최근 일부 신규 프로젝트는 무료 등급이라도 기본 할당량이 <b>0</b>으로 잡힐 수 있어요. <a href="https://ai.dev/usage?tab=rate-limit" target="_blank" rel="noopener">ai.dev/usage</a>에서 할당량을 확인하거나, <b>키 설정·진단</b>에서 모델을 <code>gemini-3.5-flash-lite</code>로 바꾸거나, Google Cloud에서 결제 프로필(무료 한도 내 과금 없음·신원 확인용)을 연결하면 풀립니다.</li>` +
              `<li><b>③ <code>404 / 400 (no longer available to new users)</code></b><br>Google이 신규 API 키에서 구버전 모델(<code>gemini-2.5-flash</code> 등)을 종료해 발생하는 오류예요. <b>키 설정·진단</b>에서 사용 모델을 <code>자동(추천)</code> 또는 <code>gemini-3.5-flash-lite</code>로 두고 브라우저 강력 새로고침(<code>Ctrl+F5</code>) 후 다시 시도하면 해결돼요.</li>` +
              `<li><b>④ <code>429 / 한도 초과</code> (잠시 후 재시도)</b><br>짧은 시간에 질문을 여러 번 보내 분당 무료 한도에 걸린 경우예요. 30초~1분 뒤 다시 누르거나 경량 모델로 바꿔 보세요.</li>` +
              `<li><b>⑤ <code>403 / API 비활성화 · 리퍼러 차단</code></b><br>Google Cloud Console에서 만든 키에 <code>Generative Language API</code>가 꺼져 있거나 웹사이트 주소 제한에 걸린 경우예요. AI Studio에서 새 키를 만들어 주세요.</li>` +
              `<li><b>⑥ 학교·회사 계정 / 연령 제한</b><br>Workspace 계정은 AI Studio 접근이나 키 생성이 막혀 있을 수 있어요. 개인 <code>@gmail.com</code> 계정을 쓰세요.</li>` +
              `<li><b>⑦ <code>Failed to fetch</code> / 응답 없음</b><br>사내·학교 방화벽, VPN, 또는 브라우저 광고차단기(AdGuard 등)가 <code>generativelanguage.googleapis.com</code> 통신을 막고 있는지 확인해 주세요.</li>` +
            `</ul>` +
          `</div>` +
          `<div class="ct-api-btns">` +
            `<button class="btn" id="ctApiGoDiag" type="button">키 설정·진단에서 원인 확인하기</button>` +
          `</div>` +
        `</div>` +
        `<div class="ct-api-sec" id="ctApiPane-policy" role="tabpanel" aria-labelledby="ctApiTab-policy" hidden>` +
          `<div class="ct-api-card"><h4>요금 · 무료 한도 · 자동 폴백</h4>` +
            `<ul class="ct-api-list">` +
              `<li><b>자동 모델 폴백</b>: 기본 설정은 <code>gemini-3.5-flash-lite</code>로 먼저 질문하고, 일시 혼잡·종료(404/429/503) 시 <code>gemini-3.5-flash</code> → 계정에서 사용 가능한 최신 모델 자동 탐색 순으로 자동 전환해요.</li>` +
              `<li><b>신용카드 없이 무료 시작</b>: Google AI Studio 무료 등급(Free Tier)은 별도 유료 결제에 연결하지 않는 한 요금이 청구되지 않아요. (단, 일부 신규 계정은 Google 정책상 결제 프로필 확인이 필요할 수 있음)</li>` +
              `<li><b>무료 등급 안내</b>: 무료 등급에서 보낸 질문 내용은 Google 정책에 따라 품질 개선에 활용될 수 있어요.</li>` +
            `</ul>` +
          `</div>` +
          `<div class="ct-api-card"><h4>보안 · 개인정보 안내</h4>` +
            `<ul class="ct-api-list">` +
              `<li><b>브라우저 단독 저장</b>: 입력한 API 키는 별도 중간 서버에 보내지 않고 <b>이 기기의 브라우저(<code>localStorage</code>)</b>에만 저장돼요.</li>` +
              `<li><b>직접 통신</b>: 질문할 때만 브라우저에서 Google Gemini API 서버로 직접 요청을 보냅니다.</li>` +
              `<li><b>공용 PC 주의</b>: PC방·학교·도서관 등 공용 컴퓨터를 썼다면 사용 후 <b>키 설정·진단</b> 탭에서 <b>저장된 키 삭제</b>를 꼭 눌러주세요.</li>` +
            `</ul>` +
          `</div>` +
        `</div>` +
        `<div class="ct-api-sec" id="ctApiPane-setup" role="tabpanel" aria-labelledby="ctApiTab-setup" hidden>` +
          `<div class="ct-api-card ct-api-keybox">` +
            `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">` +
              `<h4 style="margin:0">API 키 관리 (6개 CBT 사이트 공용)</h4>` +
              `<span class="ct-api-status" id="ctApiBadge">미설정</span>` +
            `</div>` +
            `<div class="ct-api-inputrow">` +
              `<input id="ctApiInput" type="password" placeholder="AQ. 또는 AIza로 시작하는 키 붙여넣기" autocomplete="off">` +
              `<button class="btn quiet" id="ctApiEye" type="button" style="padding:7px 10px;font-size:13px">보기</button>` +
            `</div>` +
            `<div class="ct-api-row">` +
              `<label for="ctApiModel">사용 모델</label>` +
              `<select class="ct-api-select" id="ctApiModel">` +
                `<option value="auto">자동 (추천: 3.5 Flash-Lite → 3.5 Flash → 자동 탐색)</option>` +
                `<option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite (최신·신규 키 기본 추천)</option>` +
                `<option value="gemini-3.5-flash">gemini-3.5-flash (최신 표준)</option>` +
                `<option value="gemini-2.5-flash-lite">gemini-2.5-flash-lite (기존 계정 경량)</option>` +
                `<option value="gemini-2.5-flash">gemini-2.5-flash (기존 계정 호환)</option>` +
              `</select>` +
            `</div>` +
            `<div class="ct-api-btns">` +
              `<button class="btn" id="ctApiSave" type="button">저장</button>` +
              `<button class="btn quiet" id="ctApiTest" type="button">연결 테스트 (정밀 진단)</button>` +
              `<button class="btn ghost" id="ctApiDel" type="button">저장된 키 삭제</button>` +
            `</div>` +
            `<div class="ct-api-diag" id="ctApiDiag" hidden></div>` +
          `</div>` +
        `</div>` +
      `</div>`;
    document.body.appendChild(apiModal);

    const kb = $("aiKeyBar");
    if (kb && !$("ctApiHelpBtn")) {
      const hb = document.createElement("button");
      hb.id = "ctApiHelpBtn"; hb.type = "button"; hb.className = "ct-api-link";
      hb.textContent = "사용 안내";
      hb.onclick = () => openApiGuide("guide");
      kb.appendChild(hb);
    }

    $("ctFab").onclick = () => setTray($("ctTray").hidden);
    $("ctBm").onclick = () => toggleBookmark(curId());
    $("ctBmList").onclick = openList;
    $("ctPenBtn").onclick = () => { setPen(!pen); setTray(false); };
    $("ctTimerBtn").onclick = () => setTimerBox(true);
    $("ctTClose").onclick = () => setTimerBox(false);
    $("ctTStart").onclick = toggleTimerRun;
    $("ctTReset").onclick = () => resetTimer();
    $("ctTFull").onclick = () => resetTimer(examInfo().min);
    $("ctT30").onclick = () => resetTimer(30);
    $("ctTMinus").onclick = () => adjustTimer(-5);
    $("ctTPlus").onclick = () => adjustTimer(5);
    $("ctCalc").onclick = () => { setTray(false); if (window.CBTCalc) window.CBTCalc.toggle(); };
    $("ctApiBtn").onclick = () => openApiGuide("guide");
    $("ctApiClose").onclick = closeApiGuide;
    $("ctApiGoSetup").onclick = () => setApiTab("setup");
    $("ctApiGoDiag").onclick = () => setApiTab("setup");
    $("ctApiTab-guide").onclick = () => setApiTab("guide");
    $("ctApiTab-trouble").onclick = () => setApiTab("trouble");
    $("ctApiTab-policy").onclick = () => setApiTab("policy");
    $("ctApiTab-setup").onclick = () => setApiTab("setup");
    $("ctApiModel").onchange = () => { pref.model = $("ctApiModel").value; savePref(); };
    $("ctApiEye").onclick = () => {
      const inp = $("ctApiInput"), show = inp.type === "password";
      inp.type = show ? "text" : "password";
      $("ctApiEye").textContent = show ? "숨기기" : "보기";
    };
    $("ctApiSave").onclick = () => {
      const val = cleanApiKey($("ctApiInput").value);
      if (!val) { setApiDiag("저장할 API 키를 먼저 입력해 주세요.", "ng"); $("ctApiInput").focus(); return; }
      $("ctApiInput").value = val;
      setApiKey(val);
      if (!isLikelyApiKey(val)) {
        setApiDiag("키는 저장했지만 형식이 일반적이지 않아요('AQ.' 또는 'AIza'로 시작하는 키인지 확인). '연결 테스트'를 눌러 확인해 보세요.", "ng", "", true);
      } else {
        setApiDiag("API 키를 이 브라우저에 저장했어요. '연결 테스트'로 바로 작동하는지 확인할 수 있어요.", "ok");
      }
    };
    $("ctApiDel").onclick = () => {
      $("ctApiInput").value = "";
      setApiKey("");
      setApiDiag("저장된 API 키를 삭제했어요.", "");
    };
    $("ctApiTest").onclick = testApiKey;
    apiModal.addEventListener("click", e => { if (e.target === apiModal) closeApiGuide(); });
    $("ctSide").onclick = () => { pref.side = pref.side === "left" ? "right" : "left"; savePref(); syncTray(); };
    $("ctErase").onclick = () => { eraser = !eraser; syncTray(); };
    $("ctClear").onclick = clearQuestion;
    $("ctPenOff").onclick = () => setPen(false);
    $("ctPen").addEventListener("click", e => {
      const b = e.target.closest("[data-color]");
      if (b) { pref.color = b.dataset.color; eraser = false; savePref(); syncTray(); }
    });
    $("ctListClose").onclick = closeList;
    $("ctListAll").onclick = () => playBookmarks(0);
    modal.addEventListener("click", e => { if (e.target === modal) closeList(); });
    document.addEventListener("pointerdown", e => { if (!$("ctTray").hidden && !e.target.closest("#ctDock")) setTray(false); });
  }
  function setTray(open) {
    $("ctTray").hidden = !open;
    $("ctFab").setAttribute("aria-expanded", String(open));
    if (open) {
      if ($("ctTimerBox")) $("ctTimerBox").hidden = true;
      syncTray();
    } else $("ctPen").hidden = !pen;
  }
  function syncTray() {
    const id = curId(), open = !$("ctTray").hidden;
    document.body.classList.toggle("ct-left", pref.side === "left");
    const put = (btn, on, label) => { $(btn).setAttribute("aria-pressed", String(on)); $(btn).querySelector("small").textContent = label; };
    $("ctBm").hidden = $("ctPenBtn").hidden = !id;
    if (id) { const on = marked(id); put("ctBm", on, on ? "★ 켜짐" : "B"); put("ctPenBtn", pen, pen ? "켜짐" : "H"); }
    $("ctBmList").querySelector("small").textContent = String(bookmarkIds().length);
    if ($("ctApiBtn")) {
      const hasKey = !!getApiKey();
      $("ctApiBtn").setAttribute("aria-pressed", String(hasKey));
      $("ctApiBtn").querySelector("small").textContent = hasKey ? "연결됨" : "미설정";
    }
    $("ctSide").lastElementChild.textContent = pref.side === "left" ? "오른쪽 아래로 옮기기" : "왼쪽 아래로 옮기기";
    $("ctPen").hidden = !pen || open;
    $("ctErase").setAttribute("aria-pressed", String(eraser));
    for (const b of document.querySelectorAll("#ctPen [data-color]")) b.setAttribute("aria-pressed", String(!eraser && b.dataset.color === pref.color));
    syncTimerUI();
  }

  function setApiDiag(text, cls, raw, showTroubleBtn) {
    const d = $("ctApiDiag");
    if (!d) return;
    if (!text) { d.hidden = true; d.innerHTML = ""; return; }
    d.hidden = false;
    d.className = "ct-api-diag" + (cls ? " " + cls : "");
    d.innerHTML = "";
    const p = document.createElement("div");
    p.textContent = text;
    d.appendChild(p);
    if (raw) {
      const r = document.createElement("div");
      r.className = "raw";
      r.textContent = "응답 원문: " + raw;
      d.appendChild(r);
    }
    if (showTroubleBtn) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn quiet";
      b.style.cssText = "justify-self:start;padding:4px 10px;font-size:12.5px";
      b.textContent = "안될 때 해결 방법 보기";
      b.onclick = () => setApiTab("trouble");
      d.appendChild(b);
    }
  }
  function setApiTab(tab) {
    apiTab = ["guide", "trouble", "policy", "setup"].includes(tab) ? tab : "guide";
    for (const k of ["guide", "trouble", "policy", "setup"]) {
      const on = k === apiTab;
      $("ctApiTab-" + k).setAttribute("aria-selected", String(on));
      $("ctApiPane-" + k).hidden = !on;
    }
    if (apiTab === "setup") syncApiUI();
  }
  function syncApiUI() {
    if (!$("ctApiModal")) return;
    const k = getApiKey();
    const b = $("ctApiBadge");
    if (b) { b.textContent = k ? "연결됨 ✓" : "미설정"; b.classList.toggle("ok", !!k); }
    if ($("ctApiInput") && document.activeElement !== $("ctApiInput")) $("ctApiInput").value = k;
    if ($("ctApiModel")) $("ctApiModel").value = MODELS.includes(pref.model) ? pref.model : "auto";
  }
  function openApiGuide(tab) {
    setTray(false);
    setApiTab(tab || "guide");
    setApiDiag("", "");
    syncApiUI();
    $("ctApiModal").hidden = false;
    $("ctApiClose").focus();
  }
  function closeApiGuide() {
    if (!$("ctApiModal")) return;
    $("ctApiModal").hidden = true;
    if ($("aiModal") && !$("aiModal").hidden && $("ctApiHelpBtn")) $("ctApiHelpBtn").focus({ preventScroll: true });
    else $("ctFab").focus({ preventScroll: true });
  }
  async function testApiKey() {
    const typed = cleanApiKey($("ctApiInput").value);
    const key = typed || getApiKey();
    if (!key) { setApiDiag("테스트할 API 키를 입력해 주세요.", "ng"); $("ctApiInput").focus(); return; }
    $("ctApiInput").value = key;
    if (typed && typed !== getApiKey()) setApiKey(typed);
    $("ctApiTest").disabled = true;
    setApiDiag("Gemini API 연결과 모델을 정밀 진단하는 중…", "");
    try {
      const out = await callGemini(key, [{ role: "user", parts: [{ text: "연결 확인용입니다. 'OK' 한 단어만 답해 주세요." }] }]);
      setApiDiag(`연결 성공! (${out.model} 모델 정상 응답) 이제 문제풀이에서 바로 AI 질문을 사용할 수 있어요.`, "ok");
    } catch (err) {
      setApiDiag(err && err.message ? err.message : "키 또는 네트워크를 확인해 주세요.", "ng", err && err.raw ? err.raw : "", true);
    } finally {
      $("ctApiTest").disabled = false;
    }
  }

  /* ---------- 결과 과목별 강·약점 진단 ---------- */
  let lastSess = null;
  function captureSession() {
    if (typeof S !== "undefined" && S && Array.isArray(S.list) && S.list.length) {
      lastSess = { kind: S.kind || "practice", crumb: S.crumb || "", title: S.title || "", list: S.list.slice() };
    }
  }
  const escText = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  function subjGrade(pct, hasCut) {
    if (pct < 40) return { key: "weak", cls: "lv-weak", label: hasCut ? "많이 약함 · 과락위험" : "많이 약함" };
    if (pct < 60) return { key: "warn", cls: "lv-warn", label: "보완 필요" };
    if (pct < 80) return { key: "ok", cls: "lv-ok", label: "괜찮은 과목" };
    return { key: "good", cls: "lv-good", label: "강점 과목" };
  }
  function renderResultDiag() {
    const resEl = $("result");
    if (!resEl || resEl.hidden || typeof Q === "undefined" || typeof lastAns === "undefined" || !lastAns) return;
    const prev = $("ctSubjDiag");
    if (prev) prev.remove();

    const isMock = lastSess && lastSess.kind === "mock";
    const ids = lastSess
      ? (isMock ? lastSess.list.filter(id => Q[id]) : lastSess.list.filter(id => Q[id] && lastAns[id] != null))
      : Object.keys(lastAns).filter(id => Q[id]);
    if (!ids.length) return;

    const hasCut = (typeof CERT !== "undefined" && CERT) ? CERT.hasCut !== false : true;
    const bySubj = new Map();
    for (const id of ids) {
      const it = Q[id];
      const s = it.s;
      if (!bySubj.has(s)) {
        const name = (typeof SUBJ !== "undefined" && SUBJ[s] && SUBJ[s].name) ? SUBJ[s].name : `${s}과목`;
        bySubj.set(s, { s, name, total: 0, ok: 0, wrongIds: [] });
      }
      const row = bySubj.get(s);
      row.total++;
      if (lastAns[id] === it.a) row.ok++;
      else row.wrongIds.push(id);
    }

    const rows = Array.from(bySubj.values()).map(r => {
      const pct = Math.round((r.ok / r.total) * 100);
      return Object.assign(r, { pct, grade: subjGrade(pct, hasCut) });
    });
    if (rows.length < 2) return;

    /* 약한 과목부터 바로 눈에 들어오도록 정답률 오름차순으로 정렬한다 */
    rows.sort((a, b) => a.pct - b.pct || a.s - b.s);

    const weak = rows.filter(r => r.pct < 40);
    const warn = rows.filter(r => r.pct >= 40 && r.pct < 60);
    const ok = rows.filter(r => r.pct >= 60 && r.pct < 80);
    const good = rows.filter(r => r.pct >= 80);
    const strong = ok.concat(good);
    const fmt = r => `${escText(r.name)}(${r.pct}%)`;

    const lines = [];
    if (weak.length) {
      lines.push(`<p>⚠️ <b>많이 약한 과목</b>: ${weak.map(fmt).join(", ")}${hasCut ? " — 40% 미만 과락 위험이 있어 최우선 복습을 추천해요." : " — 기본 개념부터 집중 복습이 필요해요."}</p>`);
    }
    if (warn.length) {
      lines.push(`<p>📌 <b>보완 필요 과목</b>: ${warn.map(fmt).join(", ")} — 합격선(60%)까지 조금만 더 끌어올리면 좋아요.</p>`);
    }
    if (strong.length) {
      lines.push(`<p>✅ <b>괜찮은·강점 과목</b>: ${strong.map(r => r.pct >= 80 ? `${escText(r.name)}(${r.pct}% · 강점)` : fmt(r)).join(", ")}</p>`);
    }
    if (!weak.length && !warn.length) {
      lines.push(`<p>🎉 모든 과목이 합격선(60%) 이상이에요! 상대적으로 점수가 낮은 <b>${fmt(rows[0])}</b>만 한 번 더 점검하면 안정적이에요.</p>`);
    } else if (!strong.length) {
      lines.push(`<p>💪 가장 약한 <b>${fmt(rows[0])}</b>부터 아래 틀린 문제 해설을 보며 핵심 개념을 다져 보세요.</p>`);
    }

    const listHtml = rows.map(r =>
      `<div class="ct-diag-row">` +
        `<div class="ct-diag-top">` +
          `<span class="ct-diag-name">${escText(r.s)}. ${escText(r.name)} <span class="ct-diag-badge ${r.grade.cls}">${r.grade.label}</span></span>` +
          `<span class="ct-diag-stat">${r.pct}% <small>(${r.ok}/${r.total})</small></span>` +
        `</div>` +
        `<div class="ct-diag-bar"><i class="${r.grade.cls}" style="width:${r.pct}%"></i></div>` +
      `</div>`
    ).join("");

    const weakest = rows[0];
    const under60Wrong = rows.filter(r => r.pct < 60).flatMap(r => r.wrongIds);
    const canPractice = typeof startSession === "function";
    let actsHtml = "";
    if (canPractice && weakest.wrongIds.length && weakest.pct < 80) {
      actsHtml += `<button class="btn" id="ctDiagWeakBtn" type="button">가장 약한 '${escText(weakest.name)}' 오답 ${weakest.wrongIds.length}문제 바로 풀기</button>`;
    }
    if (canPractice && under60Wrong.length > weakest.wrongIds.length) {
      actsHtml += `<button class="btn quiet" id="ctDiagAllWeakBtn" type="button">60% 미만 취약 과목 오답 ${under60Wrong.length}문제 모아 풀기</button>`;
    }

    const box = document.createElement("section");
    box.className = "ct-diag";
    box.id = "ctSubjDiag";
    box.setAttribute("aria-label", "과목별 강·약점 진단");
    box.innerHTML =
      `<div class="ct-diag-head"><h3>📊 과목별 강·약점 진단</h3><span class="ct-diag-rule">${hasCut ? "과락 40% · 합격 60%" : "합격 60%"} 기준</span></div>` +
      `<div class="ct-diag-sum">${lines.join("")}</div>` +
      `<div class="ct-diag-list">${listHtml}</div>` +
      (actsHtml ? `<div class="ct-diag-acts">${actsHtml}</div>` : "");

    const rlist = resEl.querySelector(".rlist");
    if (rlist && rlist.parentNode) rlist.parentNode.insertBefore(box, rlist);
    else resEl.appendChild(box);

    const sessTitle = lastSess && lastSess.title ? lastSess.title + " · " : "";
    if ($("ctDiagWeakBtn")) {
      $("ctDiagWeakBtn").onclick = () => startSession("practice", "약점 집중", `${sessTitle}${weakest.name} 오답`, weakest.wrongIds);
    }
    if ($("ctDiagAllWeakBtn")) {
      $("ctDiagAllWeakBtn").onclick = () => startSession("practice", "약점 집중", `${sessTitle}취약 과목 오답`, under60Wrong);
    }
  }

  /* ---------- 기존 화면에 연결 ---------- */
  function after(name, fn) {
    const orig = window[name];
    if (typeof orig !== "function") return;
    window[name] = function () { const r = orig.apply(this, arguments); fn(); return r; };
  }
  function bindKeys() {
    document.addEventListener("keydown", e => {
      if (!$("ctListModal").hidden) {
        /* 목록이 떠 있는 동안 뒤쪽 문제에 단축키가 먹지 않게 한다 */
        if (e.key === "Escape") { closeList(); e.preventDefault(); }
        e.stopPropagation();
        return;
      }
      if ($("ctApiModal") && !$("ctApiModal").hidden) {
        if (e.key === "Escape") { closeApiGuide(); e.preventDefault(); }
        e.stopPropagation();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const ae = document.activeElement;
      if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return;
      if (($("aiModal") && !$("aiModal").hidden) || ($("printSheet") && !$("printSheet").hidden)) return;
      if (e.key === "Escape") {
        if (!$("ctTray").hidden) { setTray(false); $("ctFab").focus(); }
        else if ($("ctTimerBox") && !$("ctTimerBox").hidden) { setTimerBox(false); $("ctFab").focus(); }
        else if (pen && (!$("calcPanel") || $("calcPanel").hidden)) setPen(false);
        return;
      }
      if (e.code === "KeyT") { setTimerBox($("ctTimerBox").hidden); return; }
      if (!curId()) return;
      if (e.code === "KeyB") toggleBookmark(curId());
      else if (e.code === "KeyH") setPen(!pen);
    }, true);
  }

  function init() {
    if (typeof renderQ !== "function" || typeof CUR_SITE_ID === "undefined" || !$("qcard") || !$("play")) return;
    buildUI();
    bindPen();
    bindKeys();
    after("startSession", captureSession);
    after("renderQ", () => { captureSession(); endDrag(); syncStar(); paint(); syncTray(); });
    after("renderGrid", markGrid);
    after("showHome", () => { setPen(false); setTray(false); });
    after("showResult", () => { setPen(false); setTray(false); renderResultDiag(); });
    after("loadCert", () => { syncTray(); syncTimerUI(); });
    if (playing()) { captureSession(); syncStar(); paint(); }
    syncTray();
  }

  window.CBTTools = { openBookmarks: openList, toggleTimer: () => setTimerBox($("ctTimerBox") && $("ctTimerBox").hidden), openApiGuide, callGemini, diagnoseApiError, renderResultDiag };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
