// POST /api/ask  { question, material } → { answer }
// Gemini API 키는 서버에서만 읽음 (.env.local의 GEMINI_API_KEY). 화면(index.html)에는 키가 없음.
const fs = require("fs");
const path = require("path");

// 지시문 (ai/my-feature.md 의 4가지). 모든 질문에 항상 함께 보냄.
const SYSTEM = `역할: 너는 사용자가 고른 채용공고에 대해 궁금한 것을 물어보면 도와주는 도우미다.
넘겨 줄 자료: 사용자가 [자료]로 준 기업분석 및 직무분석만 근거로 답한다.
답의 형식: 모든 문장을 "~습니다."로 끝낸다.
하지 말 것: 자료에 없는 사실은 말하지 않는다. 자료로 알 수 없거나 모르는 것은 "자료에 없어서 알 수 없습니다."처럼 모른다고 말한다.`;

// vercel dev 는 .env.local 을 process.env 에 자동으로 넣어 줌.
// 그래도 비어 있으면 프로젝트 폴더의 .env.local 을 직접 읽음.
function readEnvLocal() {
  try {
    const text = fs.readFileSync(path.join(process.cwd(), ".env.local"), "utf8");
    const env = {};
    for (const line of text.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
    return env;
  } catch (e) {
    return {};
  }
}

function getConfig() {
  const file = process.env.GEMINI_API_KEY ? {} : readEnvLocal();
  return {
    key: process.env.GEMINI_API_KEY || file.GEMINI_API_KEY,
    model: process.env.GEMINI_MODEL || file.GEMINI_MODEL || "gemini-3.8-flash",
  };
}

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body; // Vercel이 이미 파싱한 경우
  if (typeof req.body === "string") return JSON.parse(req.body || "{}");
  let raw = "";
  for await (const chunk of req) raw += chunk;
  return JSON.parse(raw || "{}");
}

function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(obj));
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "POST로만 물어볼 수 있어요." });

  let question, material;
  try {
    const body = await readBody(req);
    question = String(body.question || "").trim();
    material = String(body.material || "").trim();
  } catch (e) {
    return send(res, 400, { error: "요청 형식이 잘못됐어요." });
  }
  if (!question) return send(res, 400, { error: "질문을 적어 주세요." });
  if (question.length > 2000) return send(res, 400, { error: "질문은 2000자까지만 돼요." });
  if (material.length > 8000) return send(res, 400, { error: "자료는 8000자까지만 돼요." });
  const userText = `[자료]\n${material || "(자료 없음)"}\n\n[질문]\n${question}`;

  const { key, model } = getConfig();
  if (!key) return send(res, 500, { error: "서버에 GEMINI_API_KEY가 설정되지 않았어요." });

  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key }, // 키는 주소가 아니라 헤더로
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM }] },
          contents: [{ role: "user", parts: [{ text: userText }] }],
        }),
      },
    );
    const data = await r.json().catch(() => ({}));
    if (!r.ok) {
      // Gemini 오류 내용은 서버 로그에만 남기고, 화면에는 짧은 안내만 보냄
      console.error("Gemini 오류", r.status, data.error && data.error.message);
      const msg = r.status === 429 ? "요청이 너무 많아요. 잠시 후 다시 해 주세요." : "Gemini가 답하지 못했어요.";
      return send(res, 502, { error: msg });
    }
    const parts = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
    const answer = parts.map((p) => p.text || "").join("").trim();
    if (!answer) return send(res, 502, { error: "답이 비어 있어요. 질문을 바꿔서 다시 해 주세요." });
    return send(res, 200, { answer });
  } catch (e) {
    console.error("Gemini 호출 실패", e && e.message);
    return send(res, 502, { error: "Gemini에 연결하지 못했어요." });
  }
};
