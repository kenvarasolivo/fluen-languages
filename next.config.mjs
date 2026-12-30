// Keep a running development preview intact when validating production builds.
export default function config(phase) {
  return {
    devIndicators: false, // Keep mobile navigation unobstructed.
    distDir: phase === "phase-development-server" ? ".next-dev" : ".next",
    async headers() {
      return [{
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      }];
    },
  };
}
