// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    plugins: [
      cloudflare(),
      {
        name: "cva-image-proxy-dev",
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            if (req.url && req.url.startsWith("/api/cva-image")) {
              try {
                const parsedUrl = new URL(req.url, "http://localhost");
                const target = parsedUrl.searchParams.get("url");
                if (target && (target.startsWith("https://www.grupocva.com/") || target.startsWith("http://www.grupocva.com/"))) {
                  const httpsTarget = target.replace("http://", "https://");
                  const upstream = await fetch(httpsTarget, {
                    headers: {
                      "User-Agent":
                        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                      Accept: "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
                    },
                  });
                  if (upstream.ok) {
                    res.setHeader("Content-Type", upstream.headers.get("content-type") || "image/jpeg");
                    res.setHeader("Cache-Control", "public, max-age=86400");
                    const arrayBuffer = await upstream.arrayBuffer();
                    res.end(Buffer.from(arrayBuffer));
                    return;
                  }
                }
              } catch (e) {
                console.error("Vite proxy error for CVA image:", e);
              }
            }
            next();
          });
        },
      },
    ],
  },
});
