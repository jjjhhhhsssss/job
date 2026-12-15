// POST /api/ask  { question } → { answer }
// Gemini API 키는 서버에서만 읽음 (.env.local의 GEMINI_API_KEY). 화면(index.html)에는 키가 없음.
const fs = require("fs");
const path = require("path");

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
    model: process.env.GEMINI_MODEL || file.GEMINI_MODEL || "gemini-3.5-flash-lite",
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

  let question;
  try {
    question = String((await readBody(req)).question || "").trim();
  } catch (e) {
    return send(res, 400, { error: "요청 형식이 잘못됐어요." });
  }
  if (!question) return send(res, 400, { error: "질문을 적어 주세요." });
  if (question.length > 2000) return send(res, 400, { error: "질문은 2000자까지만 돼요." });

  const { key, model } = getConfig();
  if (!key) return send(res, 500, { error: "서버에 GEMINI_API_KEY가 설정되지 않았어요." });

  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key }, // 키는 주소가 아니라 헤더로
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: question }] }] }),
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
