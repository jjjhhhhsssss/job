// 내 PC에서 돌려보는 용 서버 (Vercel 없이)
// 실행: 이 폴더에서  node serve.js  →  브라우저로 http://localhost:3000
// 화면은 index.html, 질문은 api/ask.js 가 처리. 키는 이 폴더의 .env.local 에서 읽음.
const http = require("http");
const fs = require("fs");
const path = require("path");

process.chdir(__dirname); // ask.js가 이 폴더의 .env.local을 찾도록
const ask = require("./api/ask.js");
const PORT = 3000;

http
  .createServer((req, res) => {
    const url = req.url.split("?")[0];
    if (url === "/api/ask") return ask(req, res);
    if (req.method === "GET" && (url === "/" || url === "/index.html")) {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      return fs.createReadStream(path.join(__dirname, "index.html")).pipe(res);
    }
    res.statusCode = 404;
    res.end("Not found");
  })
  .listen(PORT, "127.0.0.1", () => console.log(`http://localhost:${PORT} 에서 열려 있어요 (끄려면 Ctrl+C)`));
