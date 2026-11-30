const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "127.0.0.1";
const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".mp3": "audio/mpeg",
  ".svg": "image/svg+xml"
};

const servidor = http.createServer(async (req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Método não permitido.");
    return;
  }

  let nomeArquivo;
  try {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    nomeArquivo = decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname);
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Caminho inválido.");
    return;
  }

  const caminho = path.resolve(ROOT, `.${nomeArquivo}`);
  const relativo = path.relative(ROOT, caminho);
  const tipo = MIME_TYPES[path.extname(caminho)];
  if (relativo.startsWith("..") || path.isAbsolute(relativo) || !tipo) {
    res.writeHead(404);
    res.end();
    return;
  }

  try {
    const conteudo = await fs.promises.readFile(caminho);
    res.writeHead(200, {
      "Content-Type": tipo,
      "X-Content-Type-Options": "nosniff"
    });
    res.end(req.method === "HEAD" ? undefined : conteudo);
  } catch (erro) {
    if (erro.code === "ENOENT" || erro.code === "EISDIR") {
      res.writeHead(404);
      res.end();
      return;
    }
    console.error("Erro ao servir arquivo:", erro.message);
    res.writeHead(500);
    res.end();
  }
});

servidor.listen(PORT, HOST, () => {
  console.log(`Aplicação disponível em http://localhost:${PORT}`);
  console.log("Os alunos e resultados ficam no armazenamento local do navegador.");
});
