import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const types = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".ttf": "font/ttf",
};

export function serve(root, port = 0) {
  return new Promise((accept, reject) => {
    const server = createServer(async (request, response) => {
      try {
        const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
        let path = resolve(root, "." + pathname);
        if (path !== root && !path.startsWith(root + sep)) {
          response.writeHead(404).end();
          return;
        }
        if ((await stat(path)).isDirectory()) {
          if (!pathname.endsWith("/")) {
            response.writeHead(308, { Location: pathname + "/" }).end();
            return;
          }
          path = resolve(path, "index.html");
        }
        const file = await readFile(path);
        response.writeHead(200, {
          "Content-Type": types[extname(path)] ?? "application/octet-stream",
          "Content-Length": file.length,
        }).end(request.method === "HEAD" ? undefined : file);
      } catch {
        response.writeHead(404).end("Not found");
      }
    });
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => accept({
      origin: `http://127.0.0.1:${server.address().port}`,
      close: () => new Promise(done => server.close(done)),
    }));
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = fileURLToPath(new URL("../", import.meta.url)).replace(/\/$/, "");
  const server = await serve(root, Number(process.env.PORT ?? 4176));
  console.log(`Course preview: ${server.origin}/public/`);
  console.log(`Homepage mockups: ${server.origin}/.review/`);
}
