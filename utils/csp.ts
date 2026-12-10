// utils/csp.ts
// Utility functions for CSP nonce handling

declare global {
  interface Window {
    __CSP_NONCE__?: string
  }
}

/**
 * Gets the current nonce from:
 *   1) window.__CSP_NONCE__ (set by our render-nonce plugin)
 *   2) any existing <script nonce="…">
 *   3) a <meta name="csp-nonce" content="…">
 */
export function getCurrentNonce(): string | null {
  // 1) Look first at the global
  if (typeof window !== 'undefined' && window.__CSP_NONCE__) {
    return window.__CSP_NONCE__
  }

  // 2) Then any stamped <script nonce="…">
  const stamped = document.querySelector<HTMLScriptElement>('script[nonce]')
  if (stamped?.nonce) {
    return stamped.nonce
  }

  // 3) Finally a <meta name="csp-nonce" content="…">
  const meta = document.querySelector<HTMLMetaElement>('meta[name="csp-nonce"]')
  if (meta?.content) {
    return meta.content
  }

  return null
}

/**
 * Creates a <script> element with proper nonce for CSP compliance.
 */
export function createScriptElement(
  src: string,
  options: {
    async?: boolean
    defer?: boolean
    onload?: () => void
    onerror?: (error: any) => void
  } = {}
): HTMLScriptElement {
  const script = document.createElement('script')
  script.src = src

  if (options.async)   script.async   = true
  if (options.defer)   script.defer   = true
  if (options.onload)  script.onload  = options.onload
  if (options.onerror) script.onerror = options.onerror

  const nonce = getCurrentNonce()
  if (nonce) {
    // set both property and attribute
    script.nonce = nonce
    script.setAttribute('nonce', nonce)
  }

  return script
}
