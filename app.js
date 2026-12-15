// 마감임박 채용 모아보기 - 화면 로직
(() => {
  const PAGE_SIZE = 20;
  const DAYS = 7;
  const FIELD_ORDER = ["연구·R&D", "품질관리(QA·QC)", "생산·제조", "바이오·제약", "화학·소재", "식품", "환경·안전", "농업·축산", "사무·관리"];
  const REGION_ORDER = ["서울", "경기", "인천", "대전", "세종", "충북", "충남", "광주·전남", "전북", "대구", "경북", "부산", "울산", "경남", "강원", "제주", "해외", "전국·기타"];
  const SOURCES = ["잡다", "자소설닷컴", "사람인", "잡코리아", "고용24", "잡알리오", "나라일터", "클린아이 잡플러스"];
  const EMP_ORDER = ["정규직", "계약직", "무기계약직", "기간제", "인턴", "파견직", "위촉직", "프리랜서", "시간제", "아르바이트", "일용직", "미표기"];
  // 채용 형태 문자열 → 필터용 목록 ("무기계약직"을 "계약직"으로 잘못 세지 않게 먼저 처리)
  function empTypes(s) {
    if (!s) return ["미표기"];
    const out = [];
    let rest = s;
    if (/무기계약/.test(rest)) { out.push("무기계약직"); rest = rest.replace(/무기계약직?/g, ""); }
    for (const t of EMP_ORDER) if (t !== "무기계약직" && t !== "미표기" && rest.includes(t)) out.push(t);
    return out.length ? out : ["미표기"];
  }

  const $ = (id) => document.getElementById(id);
  const state = { q: "", fields: new Set(), regions: new Set(), emps: new Set(), page: 1 };
  let data = { jobs: [] };
  let base = []; // 접속일 기준 마감 7일 이내 공고

  // 한국 시간 기준 현재 시각 "YYYY-MM-DDTHH:mm"
  function nowKST() {
    return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 16);
  }
  // 방문·검색 횟수 기록 (무료 카운터 Abacus에 숫자만 보냄, 결과는 admin.html에서 확인)
  const COUNTER = "https://abacus.jasoncameron.dev";
  const COUNTER_NS = "deadline-jobs-k7q2m9";
  const today = () => nowKST().slice(0, 10).replace(/-/g, "");
  function hit(key) {
    fetch(`${COUNTER}/hit/${COUNTER_NS}/${key}`, { cache: "no-store", keepalive: true }).catch(() => {});
  }
  function track(kind) {
    hit(`${kind}-total`);
    hit(`${kind}-${today()}`);
  }
  function trackVisit() {
    // 같은 탭에서 새로고침한 것은 다시 세지 않음
    try {
      if (sessionStorage.getItem("counted")) return;
      sessionStorage.setItem("counted", "1");
    } catch (e) { /* 저장소를 못 쓰면 그냥 셈 */ }
    track("visit");
    step("visit");
  }

  // 퍼널: 방문 → 행동(검색·필터·페이지 넘김·더보기) → 신청(지원 사이트 클릭)
  // 단계마다 한 탭(세션)에서 한 번만 세고, 어느 채널에서 왔는지(꼬리표)도 같이 셈
  // 꼬리표: utm_source · utm_medium · utm_campaign (예전 링크의 ?ch= · ?from= 은 utm_source로 읽음)
  const TAG_PARAMS = ["utm_source", "utm_medium", "utm_campaign", "ch", "from"];
  const slug = (s) => String(s || "").trim().toLowerCase().replace(/[^a-z0-9_-]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40);
  let tagCache = null;
  function tags() {
    if (tagCache) return tagCache;
    try { const t = JSON.parse(sessionStorage.getItem("tags")); if (t && t.s) return (tagCache = t); } catch (e) {}
    const C = window.FUNNEL_CHANNELS || { list: [], aliases: {} };
    const params = new URLSearchParams(location.search);
    const raw = slug(params.get("utm_source") || params.get("ch") || params.get("from"));
    const src = (C.aliases || {})[raw] || raw;
    const t = {
      s: !raw ? "none" : C.list.some((x) => x.id === src) ? src : "other", // 꼬리표 없음 · 목록에 없는 값
      m: slug(params.get("utm_medium")) || "none",
      c: slug(params.get("utm_campaign")) || "none",
    };
    try { sessionStorage.setItem("tags", JSON.stringify(t)); } catch (e) {}
    // 주소창에서 꼬리표를 지워서, 방문자가 주소를 복사해 퍼뜨려도 원래 채널로 잘못 세지 않게 함
    if (TAG_PARAMS.some((k) => params.has(k))) {
      TAG_PARAMS.forEach((k) => params.delete(k));
      const qs = params.toString();
      try { history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash); } catch (e) {}
    }
    return (tagCache = t);
  }
  function step(kind) {
    try {
      if (sessionStorage.getItem("f-" + kind)) return;
      sessionStorage.setItem("f-" + kind, "1");
    } catch (e) {}
    const t = tags();
    hit(`f-${kind}-${t.s}`);
    if (kind === "visit") {
      hit(`fm-visit-${t.m}`); // 매체(utm_medium)별 방문
      hit(`fc-visit-${t.c}`); // 캠페인(utm_campaign)별 방문
    } else {
      hit(`${kind}-${today()}`); // 날짜별 방문은 위 visit-날짜 키로 이미 셈
    }
  }
  function addDays(dateStr, n) {
    const d = new Date(dateStr + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function dday(deadline, now) {
    const a = Date.parse(deadline.slice(0, 10) + "T00:00:00Z");
    const b = Date.parse(now.slice(0, 10) + "T00:00:00Z");
    return Math.round((a - b) / 86400e3);
  }
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const NA = '<span class="na">공고 원문 참조</span>';

  function textCell(t, extraHtml = "") {
    if (!t && !extraHtml) return NA;
    const body = t ? `<div class="txt clamp">${esc(t)}</div>` : "";
    return body + extraHtml;
  }

  function fmtDeadline(dl) {
    const [d, t] = dl.split("T");
    const [y, m, day] = d.split("-");
    const w = "일월화수목금토"[new Date(d + "T00:00:00Z").getUTCDay()];
    return `${+m}/${+day}(${w}) ${t === "23:59" ? "23:59" : t}`;
  }

  function row(j, now) {
    const dd = dday(j.deadline, now);
    const ddCls = dd <= 0 ? "d0" : dd <= 2 ? "d2" : "";
    const ddTxt = dd <= 0 ? "오늘 마감" : `D-${dd}`;
    const emp = j.empType ? esc(j.empType) + (j.contract ? ` (${esc(j.contract)})` : "") : '<span class="na">원문 참조</span>';
    const prob = j.probation ? `<span class="prob">${esc(j.probation)}</span>` : "";
    const must = j.must ? `<div class="subbox"><span class="sublabel">필수 조건</span><div class="txt">${esc(j.must)}</div></div>` : "";
    const links = (j.links || []).map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.site)}</a>`).join("");
    return `<tr>
      <td><div class="co">${esc(j.company)}</div><div class="ttl">${esc(j.title)}</div></td>
      <td>${(j.fields || []).map((f) => `<span class="tag">${esc(f)}</span>`).join("")}</td>
      <td>${textCell(j.duty)}</td>
      <td>${textCell(j.req, must)}</td>
      <td>${textCell(j.pref)}</td>
      <td>${emp}${prob}</td>
      <td>${j.location ? esc(j.location) : esc((j.regions || []).join(", "))}</td>
      <td>${j.salary ? esc(j.salary) : '<span class="na">원문 참조</span>'}</td>
      <td><div class="dl">${fmtDeadline(j.deadline)}</div><span class="dday ${ddCls}">${ddTxt}</span></td>
      <td class="links">${links}</td>
      <td><button type="button" class="ckbtn" data-id="${esc(j.id)}">체크리스트</button></td>
    </tr>`;
  }

  // ───── 지원 준비 체크리스트 ─────
  // AI 체크리스트(data/checklists.json, Actions가 매일 생성)가 있으면 그걸, 없으면 공고 정보로 만든 기본 항목을 보여줌
  // 체크 상태는 이 브라우저에만 저장(localStorage)
  let aiLists = null; // 처음 열 때 한 번만 불러옴
  async function loadAI() {
    if (aiLists) return aiLists;
    try {
      const r = await fetch(`data/checklists.json?d=${nowKST().slice(0, 10)}`, { cache: "no-cache" });
      aiLists = r.ok ? (await r.json()).items || {} : {};
    } catch (e) { aiLists = {}; }
    return aiLists;
  }
  const PUBLIC_RE = /공단|공사|재단|진흥원|연구원|연구소|국립|공공|기관|NCS|시청|구청|도청|군청|교육청|대학교|병원/;
  const PUBLIC_SITES = ["잡알리오", "나라일터", "클린아이 잡플러스"];
  function basicList(j) {
    const L = [];
    L.push({ kind: "확인", text: "공고 원문에서 제출 서류와 접수 방법을 확인해요" });
    const must = (j.must || "").split("\n").map((s) => s.replace(/^[-·•\s]+/, "").trim()).filter(Boolean).slice(0, 3);
    for (const m of must) L.push({ kind: "확인", text: `필수 조건 충족 여부: ${m}` });
    if (!must.length && !j.req) L.push({ kind: "확인", text: "공고 원문에서 자격요건을 확인해요" });
    if (j.contract || /계약|기간제|파견|인턴/.test(j.empType || "")) L.push({ kind: "확인", text: `채용 형태·기간을 확인해요 (${[j.empType, j.contract].filter(Boolean).join(" ")})` });
    if (!j.salary) L.push({ kind: "확인", text: "연봉·근무 조건을 원문에서 확인해요" });
    L.push({ kind: "서류", text: "이력서를 최신 내용으로 고쳐요" });
    L.push({ kind: "서류", text: `${j.company} 맞춤 자기소개서를 써요` });
    const isPublic = PUBLIC_RE.test(j.company + " " + j.title) || (j.links || []).some((l) => PUBLIC_SITES.includes(l.site));
    if (isPublic) {
      L.push({ kind: "준비", text: "NCS 직업기초능력·직무기술서를 확인해요" });
      L.push({ kind: "서류", text: "블라인드 채용이면 사진·학교명 기재 금지를 확인해요" });
    }
    if (j.duty) L.push({ kind: "준비", text: "담당업무와 연결되는 경험을 2~3개 정리해요" });
    const soon = dday(j.deadline, nowKST()) <= 1;
    L.push({ kind: "제출", text: `${fmtDeadline(j.deadline)} 마감 전에 제출해요` + (soon ? " (마감 임박, 서둘러요)" : " (하루 전 제출 권장)") });
    return L;
  }
  const ckKey = (id) => "ck:" + id;
  function ckLoad(id) { try { return JSON.parse(localStorage.getItem(ckKey(id))) || {}; } catch (e) { return {}; } }
  function ckSave(id, v) { try { localStorage.setItem(ckKey(id), JSON.stringify(v)); } catch (e) {} }
  function leftText(deadline) {
    const ms = Date.parse(deadline + ":00+09:00") - Date.now();
    if (ms <= 0) return "마감됐어요";
    const h = Math.floor(ms / 3600e3);
    return h >= 24 ? `마감까지 ${Math.floor(h / 24)}일 ${h % 24}시간` : `마감까지 ${h}시간 ${Math.floor((ms % 3600e3) / 60e3)}분`;
  }
  let curJob = null, curItems = [];
  async function openChecklist(id) {
    const j = base.find((x) => x.id === id);
    if (!j) return;
    step("explore");
    curJob = j;
    const dlg = $("ckDialog");
    $("ckTitle").textContent = j.company;
    $("ckSub").textContent = j.title;
    $("ckLeft").textContent = `${fmtDeadline(j.deadline)} · ${leftText(j.deadline)}`;
    $("ckList").innerHTML = '<li class="ckload">불러오는 중…</li>';
    if (!dlg.open) dlg.showModal();
    const ai = (await loadAI())[id];
    if (curJob !== j) return; // 그 사이 다른 공고를 열었으면 무시
    curItems = ai ? ai.items : basicList(j);
    $("ckBadge").textContent = ai ? "AI 생성" : "기본";
    $("ckBadge").className = "ckbadge" + (ai ? " ai" : "");
    $("ckNote").textContent = ai
      ? (ai.note ? "주의: " + ai.note + " · " : "") + "AI가 공고 내용으로 만든 목록이라 원문과 다를 수 있어요."
      : "공고 정보로 만든 기본 목록이에요.";
    const done = ckLoad(id);
    $("ckList").innerHTML = curItems
      .map((x, i) => `<li><label><input type="checkbox" data-i="${i}" ${done[i] ? "checked" : ""} /><span class="kind k-${esc(x.kind)}">${esc(x.kind)}</span><span class="t">${esc(x.text)}</span></label></li>`)
      .join("");
    const link = (j.links || [])[0];
    $("ckOrig").hidden = !link;
    if (link) { $("ckOrig").href = link.url; $("ckOrig").textContent = `${link.site}에서 원문 보기`; }
    ckProgress();
  }
  function ckProgress() {
    const done = ckLoad(curJob.id);
    const n = curItems.filter((_, i) => done[i]).length;
    $("ckProg").textContent = `${n} / ${curItems.length} 완료`;
  }
  const icsUtc = (ms) => new Date(ms).toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z"; // → "YYYYMMDDTHHMMSSZ"
  function icsText(s) { return String(s).replace(/[\\;,]/g, (c) => "\\" + c).replace(/\n/g, "\\n"); }
  function downloadIcs() {
    const j = curJob;
    const dl = Date.parse(j.deadline + ":00+09:00"); // 마감(한국시간)
    const end = icsUtc(dl);
    const start = icsUtc(dl - 3600e3); // 마감 1시간 전부터 일정으로 표시
    const body = curItems.map((x) => `- ${x.text}`).join("\n") + ((j.links || [])[0] ? `\n원문: ${j.links[0].url}` : "");
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//deadline-jobs//KO", "BEGIN:VEVENT",
      `UID:${icsText(j.id)}@deadline-jobs`, `DTSTAMP:${icsUtc(Date.now())}`,
      `DTSTART:${start}`, `DTEND:${end}`,
      `SUMMARY:${icsText("[지원 마감] " + j.company)}`, `DESCRIPTION:${icsText(body)}`,
      "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", `DESCRIPTION:${icsText(j.company + " 지원 마감 하루 전")}`, "END:VALARM",
      "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "지원마감.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  async function copyList() {
    const j = curJob;
    const text = `[${j.company}] ${j.title}\n마감 ${fmtDeadline(j.deadline)}\n` + curItems.map((x) => `☐ ${x.text}`).join("\n");
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {}
    if (!ok) { // 클립보드 권한이 없을 때 예전 방식으로 복사
      const ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
      $("ckDialog").appendChild(ta); ta.select();
      try { ok = document.execCommand("copy"); } catch (e) {}
      ta.remove();
    }
    $("ckCopy").textContent = ok ? "복사했어요" : "복사 실패";
    setTimeout(() => ($("ckCopy").textContent = "목록 복사"), 1500);
  }
  function bindChecklist() {
    $("rows").addEventListener("click", (e) => {
      const b = e.target.closest(".ckbtn");
      if (b) openChecklist(b.dataset.id);
    });
    $("ckList").addEventListener("change", (e) => {
      const c = e.target.closest("input[type=checkbox]");
      if (!c || !curJob) return;
      const done = ckLoad(curJob.id);
      done[c.dataset.i] = c.checked;
      ckSave(curJob.id, done);
      ckProgress();
    });
    $("ckClose").addEventListener("click", () => $("ckDialog").close());
    $("ckDialog").addEventListener("click", (e) => { if (e.target === $("ckDialog")) $("ckDialog").close(); });
    $("ckIcs").addEventListener("click", downloadIcs);
    $("ckCopy").addEventListener("click", copyList);
  }

  function filtered() {
    const q = state.q.trim().toLowerCase();
    return base.filter((j) => {
      if (state.fields.size && !(j.fields || []).some((f) => state.fields.has(f))) return false;
      if (state.regions.size && !(j.regions || []).some((r) => state.regions.has(r))) return false;
      if (state.emps.size && !j.emps.some((t) => state.emps.has(t))) return false;
      if (q) {
        const hay = [j.company, j.title, j.duty, j.req, j.pref, j.location, (j.fields || []).join(" ")].join(" ").toLowerCase();
        if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
      }
      return true;
    });
  }

  function chips(el, order, key, counts) {
    el.innerHTML = order
      .filter((name) => counts[name])
      .map((name) => `<button type="button" class="chip" data-v="${esc(name)}" aria-pressed="${state[key].has(name)}">${esc(name)}<span class="n">${counts[name]}</span></button>`)
      .join("");
  }
  function countBy(list, prop) {
    const c = {};
    for (const j of list) for (const v of new Set(j[prop] || [])) c[v] = (c[v] || 0) + 1;
    return c;
  }

  function render() {
    const now = nowKST();
    const list = filtered();
    const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (state.page > pages) state.page = pages;
    const slice = list.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);

    $("rows").innerHTML = slice.map((j) => row(j, now)).join("");
    $("empty").hidden = list.length > 0;
    $("count").innerHTML = `마감 ${DAYS}일 이내 공고 <strong>${list.length.toLocaleString()}</strong>건`;

    chips($("fieldChips"), FIELD_ORDER, "fields", countBy(base, "fields"));
    chips($("regionChips"), REGION_ORDER, "regions", countBy(base, "regions"));
    chips($("empChips"), EMP_ORDER, "emps", countBy(base, "emps"));
    pager(pages);

    // 더보기 버튼: 잘린 칸만
    document.querySelectorAll("#rows .clamp").forEach((el) => {
      if (el.scrollHeight > el.clientHeight + 2) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "more";
        b.textContent = "더보기";
        b.onclick = () => {
          step("explore");
          const open = el.classList.toggle("clamp");
          b.textContent = open ? "더보기" : "접기";
        };
        el.after(b);
      }
    });
  }

  function pager(pages) {
    const p = state.page;
    const start = Math.max(1, Math.min(p - 4, pages - 9));
    const end = Math.min(pages, start + 9);
    let html = `<button data-p="${p - 1}" ${p === 1 ? "disabled" : ""} aria-label="이전 페이지">‹</button>`;
    for (let i = start; i <= end; i++) html += `<button data-p="${i}" ${i === p ? 'aria-current="page"' : ""}>${i}</button>`;
    html += `<button data-p="${p + 1}" ${p === pages ? "disabled" : ""} aria-label="다음 페이지">›</button>`;
    $("pager").innerHTML = html;
  }

  function bind() {
    $("searchForm").addEventListener("submit", (e) => {
      e.preventDefault();
      state.q = $("q").value;
      state.page = 1;
      if (state.q.trim()) { track("search"); step("explore"); }
      render();
    });
    $("reset").addEventListener("click", () => {
      state.q = "";
      $("q").value = "";
      state.fields.clear();
      state.regions.clear();
      state.emps.clear();
      state.page = 1;
      render();
    });
    const toggle = (key) => (e) => {
      const b = e.target.closest(".chip");
      if (!b) return;
      const v = b.dataset.v;
      state[key].has(v) ? state[key].delete(v) : state[key].add(v);
      step("explore");
      state.page = 1;
      render();
    };
    $("fieldChips").addEventListener("click", toggle("fields"));
    $("regionChips").addEventListener("click", toggle("regions"));
    $("empChips").addEventListener("click", toggle("emps"));
    $("pager").addEventListener("click", (e) => {
      const b = e.target.closest("button[data-p]");
      if (!b || b.disabled) return;
      state.page = +b.dataset.p;
      step("explore");
      render();
      document.querySelector(".bar").scrollIntoView({ behavior: "smooth" });
    });
    // 지원 사이트 링크를 누르면 퍼널 마지막 단계(클릭)로 셈
    $("rows").addEventListener("click", (e) => {
      if (e.target.closest("td.links a")) step("click");
    });
  }

  async function load() {
    bind();
    bindChecklist();
    tags(); // 첫 화면에서 꼬리표를 읽어 두고 주소창을 정리
    trackVisit();
    try {
      const res = await fetch(`data/jobs.json?d=${nowKST().slice(0, 10)}`, { cache: "no-cache" });
      data = await res.json();
    } catch (e) {
      $("meta").textContent = "공고 데이터를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.";
      return;
    }
    const now = nowKST();
    const limit = addDays(now.slice(0, 10), DAYS);
    base = (data.jobs || [])
      .filter((j) => j.deadline >= now && j.deadline.slice(0, 10) <= limit)
      .map((j) => ({ ...j, emps: empTypes(j.empType) }))
      .sort((a, b) => a.deadline.localeCompare(b.deadline));

    const [d, t] = (data.collectedAt || "").split("T");
    const stale = d && d < now.slice(0, 10);
    $("meta").textContent = `공고 수집: ${d} ${t || ""} (한국시간) · 오늘 ${now.slice(0, 10)} 기준 마감 ${DAYS}일 이내` + (stale ? " · 오늘 수집 전이라 이전 데이터를 보여주고 있어요" : "");
    const st = data.status || {};
    $("sources").textContent =
      "수집 사이트: " +
      SOURCES.map((s) => `${s} ${st[s] ? st[s].count + "건" + (st[s].ok ? "" : "(이전 데이터)") : "-"}`).join(" · ") +
      " | 링크드인은 공고에 마감일이 없고, 잡플래닛은 자동 수집을 막고 있어 제외했어요.";
    render();
  }

  load();
})();
