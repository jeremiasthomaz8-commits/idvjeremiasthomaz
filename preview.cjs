const { createServer } = require("node:http");
const { readFile } = require("node:fs/promises");
const { extname, resolve, sep } = require("node:path");

const publicDirectory = resolve(__dirname, "dist");
const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".ttf": "font/ttf",
  ".zip": "application/zip",
  ".txt": "text/plain; charset=utf-8"
};
const port = Number(process.env.JT_GUIDE_PORT || 4176);

createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, "http://localhost");
    const file = resolve(publicDirectory, "." + decodeURIComponent(pathname === "/" ? "/index.html" : pathname));
    if (!file.startsWith(publicDirectory + sep)) {
      response.writeHead(404).end("Arquivo não encontrado.");
      return;
    }
    const body = await readFile(file);
    response.writeHead(200, {
      "Content-Type": contentTypes[extname(file)] || "application/octet-stream",
      "Cache-Control": "no-store"
    }).end(request.method === "HEAD" ? undefined : body);
  } catch (error) {
    if (error.code === "ENOENT" || error.code === "EISDIR") {
      response.writeHead(404).end("Arquivo não encontrado.");
      return;
    }
    response.writeHead(400).end("Não foi possível abrir este endereço.");
  }
}).listen(port, "127.0.0.1", () => {
  console.log("Guia de marca em http://127.0.0.1:" + port);
});
