import { describe, expect, it } from 'vitest'
import { rendererContentSecurityPolicy } from '../../src/main/security/content-security-policy'

describe('renderer content security policy', () => {
  it('allows only the Vite development preamble to use inline scripts', () => {
    const policy = rendererContentSecurityPolicy('http://localhost:5173/')
    expect(policy).toContain("script-src 'self' 'unsafe-inline'")
    expect(policy).toContain("connect-src 'self' ws: wss:")
    expect(policy).toContain("frame-ancestors 'none'")
  })

  it('keeps production scripts self-only for missing or empty renderer URLs', () => {
    for (const rendererUrl of [undefined, '']) {
      const policy = rendererContentSecurityPolicy(rendererUrl)
      expect(policy).toContain("script-src 'self'")
      expect(policy).not.toContain("script-src 'self' 'unsafe-inline'")
      expect(policy).toContain("object-src 'none'")
    }
  })

  it('opens WebSockets only for the Vite development server', () => {
    for (const rendererUrl of [undefined, '']) {
      const policy = rendererContentSecurityPolicy(rendererUrl)
      expect(policy).toContain("connect-src 'self'")
      expect(policy).not.toMatch(/\bwss?:/)
    }
  })

  it('lets WebAssembly compile for the object selection model, and nothing else evaluate', () => {
    const policy = rendererContentSecurityPolicy(undefined)
    expect(policy).toContain("'wasm-unsafe-eval'")
    expect(policy).not.toMatch(/'unsafe-eval'/)
  })
})
