import { defineConfig, build as viteBuild, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";
import { pathToFileURL } from "url";
import { staticBlogPosts } from "./src/data/blogPosts";

// Routes to statically pre-render at build time so bots and AI crawlers
// (GPTBot, ChatGPT-User, PerplexityBot, ClaudeBot, Google-Extended, etc.)
// receive fully-populated HTML without executing JavaScript.
const PRERENDER_ROUTES = [
  "/",
  "/courses",
  "/rpl",
  "/rplad",
  "/courses/bundles",
  "/courses/short-courses",
  "/courses/voc",
  "/courses/full-day",
  "/courses/excavator",
  "/courses/excavator-training-perth",
  "/courses/wheel-loader",
  "/courses/moxy",
  "/courses/moxy-training-perth",
  "/courses/roller",
  "/courses/watercart",
  "/courses/integrated-tool-carrier",
  "/book",
  "/blog",
  "/about",
  "/contact",
  "/privatecall",
  "/ctf-funding",
  "/termsandconditions",
  "/privacypolicy",
  "/recruitment",
  "/affiliate",
  "/ambassador",
  "/ambassador/thank-you",
  "/returning-student",
  "/free-returns",
  "/free-return-policy",
  "/refresher-training",
  "/rigid-haul-truck-application",
  "/rigid-haul-truck-booking",
  "/rigid-haul-truck-schedule",
  "/competition",
  "/starter-bundle-booking",
  "/starter-bundle-booking/thank-you",
  "/starter-bundle-training",
  "/starter-bundle-training/thank-you",
  "/faq",
  "/migration",
  // Published blog posts, so crawlers get each post's own title and canonical.
  ...staticBlogPosts.filter((post) => post.published).map((post) => `/blog/${post.slug}`),
];

function prerenderPlugin(): Plugin {
  let outDir = "dist";
  let ran = false;
  return {
    name: "cailin-prerender",
    apply: "build",
    configResolved(cfg) {
      outDir = cfg.build.outDir;
    },
    async closeBundle() {
      if (ran || process.env.SSR_BUILD === "1") return;
      ran = true;

      const ssrOutDir = path.resolve(".ssr-build");

      // Build the SSR bundle
      process.env.SSR_BUILD = "1";
      try {
        await viteBuild({
          configFile: false,
          logLevel: "warn",
          plugins: [react()],
          resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
          build: {
            ssr: path.resolve(__dirname, "src/entry-server.tsx"),
            outDir: ssrOutDir,
            emptyOutDir: true,
            ssrEmitAssets: false,
            rollupOptions: {
              input: path.resolve(__dirname, "src/entry-server.tsx"),
              output: { format: "esm", entryFileNames: "entry-server.mjs" },
            },
          },
        });

        const entryPath = path.join(ssrOutDir, "entry-server.mjs");
        const entryUrl = pathToFileURL(entryPath).href;

        // SSR shims for browser globals referenced at module init time
        // (e.g. supabase client reads `localStorage` on construction).
        const memStore = () => {
          const map = new Map<string, string>();
          return {
            getItem: (k: string) => (map.has(k) ? map.get(k)! : null),
            setItem: (k: string, v: string) => void map.set(k, String(v)),
            removeItem: (k: string) => void map.delete(k),
            clear: () => map.clear(),
            key: (i: number) => Array.from(map.keys())[i] ?? null,
            get length() { return map.size; },
          };
        };
        const g = globalThis as Record<string, unknown>;
        if (!g.localStorage) g.localStorage = memStore();
        if (!g.sessionStorage) g.sessionStorage = memStore();
        if (!g.location)
          g.location = {
            hostname: "localhost",
            host: "localhost",
            href: "http://localhost/",
            origin: "http://localhost",
            protocol: "http:",
            pathname: "/",
            search: "",
            hash: "",
            ancestorOrigins: [] as unknown as string[],
          };
        if (!g.window) g.window = g;
        if (!g.document) g.document = { addEventListener() {}, removeEventListener() {}, cookie: "", referrer: "" };

        const mod: { render: (url: string) => { html: string; head: string } } =
          await import(entryUrl);

        const templatePath = path.join(outDir, "index.html");
        const template = fs.readFileSync(templatePath, "utf-8");

        for (const route of PRERENDER_ROUTES) {
          try {
            const { html, head } = mod.render(route);
            let page = template.replace(
              '<div id="root"></div>',
              `<div id="root">${html}</div>`
            );
            if (head) {
              // Strip template's default <title> and og/twitter/description metas
              // so per-route Helmet tags win for crawlers that use the first match.
              page = page
                .replace(/\n?\s*<title>[^<]*<\/title>/i, "")
                .replace(/\n?\s*<meta\s+name=["']description["'][^>]*>/gi, "")
                .replace(/\n?\s*<meta\s+property=["']og:(title|description|url|type|image)["'][^>]*>/gi, "")
                .replace(/\n?\s*<meta\s+name=["']twitter:(title|description|image|card)["'][^>]*>/gi, "")
                .replace(/\n?\s*<link\s+rel=["']canonical["'][^>]*>/gi, "");
              page = page.replace("</head>", `${head}\n</head>`);
            }
            const relPath =
              route === "/"
                ? "index.html"
                : path.join(route.replace(/^\//, ""), "index.html");
            const outPath = path.join(outDir, relPath);
            fs.mkdirSync(path.dirname(outPath), { recursive: true });
            fs.writeFileSync(outPath, page);
            console.log(`[prerender] ${route} -> ${relPath}`);
          } catch (err) {
            console.warn(`[prerender] failed ${route}:`, (err as Error).message);
          }
        }

        // Cleanup SSR build artifacts
        fs.rmSync(ssrOutDir, { recursive: true, force: true });
      } finally {
        delete process.env.SSR_BUILD;
      }

      // Imported SSR modules (supabase client, etc.) can leave timers/handles
      // open that prevent Node from exiting after the build completes.
      // Force-exit so CI/deploy doesn't hang until the outer timeout kills it.
      setImmediate(() => process.exit(0));
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), prerenderPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  ssr: {
    noExternal: ["react-helmet-async"],
  },
});
