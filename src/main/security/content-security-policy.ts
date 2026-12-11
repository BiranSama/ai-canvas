const LEADING_DIRECTIVES = [
  "default-src 'self'"
] as const

const TRAILING_DIRECTIVES = [
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:"
] as const

const CLOSING_DIRECTIVES = [
  "object-src 'none'",
  "base-uri 'none'",
  "frame-ancestors 'none'"
] as const

/**
 * Vite injects an inline React Refresh preamble and talks to its dev server
 * over a WebSocket only while a renderer dev URL is active. Production bundles
 * remain on a self-only script policy, plus compiling WebAssembly, which the
 * object selection's model runs on, and open no connection of their own: the
 * request filter in `hardenSession` sees only http and https, so a WebSocket
 * is held back here.
 */
export function rendererContentSecurityPolicy(rendererUrl: string | undefined): string {
  const scriptSource = rendererUrl ? "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'" : "script-src 'self' 'wasm-unsafe-eval'"
  const connectSource = rendererUrl ? "connect-src 'self' ws: wss:" : "connect-src 'self'"
  return [...LEADING_DIRECTIVES, scriptSource, ...TRAILING_DIRECTIVES, connectSource, ...CLOSING_DIRECTIVES].join('; ')
}
