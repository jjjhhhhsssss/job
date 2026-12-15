// 지원 준비 체크리스트 AI 생성 스크립트
// 실행: node scripts/checklist.mjs  (GitHub Actions가 공고 수집 직후 실행)
// 입력: data/jobs.json  →  결과: data/checklists.json
// - ANTHROPIC_API_KEY(GitHub Secrets)가 없으면 아무것도 하지 않고 끝남 → 화면은 기본 체크리스트를 보여줌
// - 이미 만든 공고는 내용이 바뀌지 않으면 다시 만들지 않음(비용 절약)
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import Anthropic from "@anthropic-ai/sdk";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const JOBS = join(ROOT, "data", "jobs.json");
const OUT = join(ROOT, "data", "checklists.json");
const MODEL = process.env.CHECKLIST_MODEL || "claude-opus-5-5";
const MAX_PER_RUN = +(process.env.CHECKLIST_MAX || 300); // 한 번에 새로 만들 최대 개수
const CONCURRENCY = 4;

const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const KEYS = ["company", "title", "fields", "duty", "req", "must", "pref", "empType", "contract", "probation", "salary", "location", "deadline"];
const hashOf = (j) => createHash("sha1").update(JSON.stringify(KEYS.map((k) => j[k] ?? ""))).digest("hex").slice(0, 12);

const SYSTEM = `너는 한국 취업준비생을 돕는 채용 지원 코치야.
주어진 채용공고 정보만 보고, 마감 전에 지원자가 할 일을 체크리스트로 정리해.
규칙:
- 공고에 적힌 내용만 근거로 써. 적혀 있지 않은 제출 서류, 전형 절차, 자격증, 날짜를 지어내지 마.
- 정보가 비어 있으면 "공고 원문에서 ○○ 확인" 같은 확인 항목으로 써.
- 항목은 6~9개, 각 항목은 40자 이내 한국어 한 문장, 해요체.
- kind는 확인(조건·정보 확인), 서류(만들거나 챙길 서류), 준비(역량·면접·자기소개서 준비), 제출(접수 행동) 중 하나.
- 순서는 먼저 할 일부터. 마지막 항목은 마감 시각 전에 제출하는 일로.
- note에는 이 공고에서 특히 주의할 점을 한 문장(60자 이내)으로 써. 없으면 빈 문자열.`;

const SCHEMA = {
  type: "object",
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          kind: { type: "string", enum: ["확인", "서류", "준비", "제출"] },
          text: { type: "string" },
        },
        required: ["kind", "text"],
        additionalProperties: false,
      },
    },
    note: { type: "string" },
  },
  required: ["items", "note"],
  additionalProperties: false,
};

function prompt(j) {
  const line = (label, v) => `${label}: ${Array.isArray(v) ? v.join(", ") : v || "(공고에 없음)"}`;
  return [
    line("회사", j.company),
    line("공고명", j.title),
    line("모집분야", j.fields),
    line("채용 형태", [j.empType, j.contract].filter(Boolean).join(" ")),
    line("수습", j.probation),
    line("근무지", j.location),
    line("연봉", j.salary),
    line("마감(한국시간)", j.deadline),
    line("지원 사이트", (j.links || []).map((l) => l.site)),
    `담당업무:\n${j.duty || "(공고에 없음)"}`,
    `자격요건:\n${j.req || "(공고에 없음)"}`,
    `필수 조건:\n${j.must || "(공고에 없음)"}`,
    `우대사항:\n${j.pref || "(공고에 없음)"}`,
  ].join("\n");
}

const client = new Anthropic();

async function make(j) {
  const res = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 4000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default", // 안전 분류기가 거절하면 서버가 다른 모델로 다시 시도
    output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
    system: SYSTEM,
    messages: [{ role: "user", content: prompt(j) }],
  });
  if (res.stop_reason !== "end_turn") throw new Error(`stop_reason=${res.stop_reason}`);
  const text = res.content.find((b) => b.type === "text")?.text;
  const out = JSON.parse(text);
  const items = (out.items || [])
    .filter((x) => x && typeof x.text === "string" && x.text.trim())
    .slice(0, 10)
    .map((x) => ({ kind: x.kind, text: x.text.trim().slice(0, 80) }));
  if (items.length < 3) throw new Error("항목이 너무 적음");
  return { items, note: String(out.note || "").trim().slice(0, 120) };
}

export async function main() {
  if (!process.env.ANTHROPIC_API_KEY) {
    log("ANTHROPIC_API_KEY 없음 → AI 체크리스트 생성 건너뜀 (화면은 기본 체크리스트 사용)");
    return;
  }
  const data = JSON.parse(await readFile(JOBS, "utf8"));
  let prev = { items: {} };
  try { prev = JSON.parse(await readFile(OUT, "utf8")); } catch {}

  const items = {};
  const todo = [];
  for (const j of data.jobs || []) {
    const h = hashOf(j);
    const old = prev.items?.[j.id];
    if (old && old.h === h) items[j.id] = old; // 그대로 재사용, 마감 지난 공고는 자연히 빠짐
    else todo.push({ j, h });
  }
  const batch = todo.slice(0, MAX_PER_RUN);
  log(`재사용 ${Object.keys(items).length}건 · 새로 만들 것 ${todo.length}건 (이번에 ${batch.length}건, 모델 ${MODEL})`);

  let ok = 0, fail = 0, i = 0;
  async function worker() {
    while (i < batch.length) {
      const { j, h } = batch[i++];
      try {
        items[j.id] = { h, ...(await make(j)) };
        ok++;
      } catch (e) {
        fail++;
        if (e instanceof Anthropic.AuthenticationError) throw e; // 키가 틀리면 바로 멈춤
        if (e instanceof Anthropic.RateLimitError) log(`속도 제한: ${j.id}`);
        else if (e instanceof Anthropic.APIError) log(`API 오류 ${e.status}: ${j.id}`);
        else log(`실패 ${j.id}: ${e.message}`);
      }
    }
  }
  try {
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  } catch (e) {
    log(`중단: ${e.message} (지금까지 만든 것은 저장)`);
  }

  await writeFile(OUT, JSON.stringify({ generatedAt: data.collectedAt, model: MODEL, count: Object.keys(items).length, items }));
  log(`저장 완료: 새로 ${ok}건, 실패 ${fail}건, 전체 ${Object.keys(items).length}건 → data/checklists.json`);
}

const isDirect = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isDirect) main().catch((e) => { console.error(e); process.exit(0); }); // 실패해도 수집 데이터 커밋은 막지 않음
