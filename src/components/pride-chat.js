/**
 * PRIDE Assistant Chatbot Web Component (<pride-chat>)
 *
 * Provides a floating chat trigger button and popup window housing the PRIDE
 * Assistant iframe. Supports lazy loading, origin verification, responsive mobile
 * layout, and automatic relevant source documents dispatch.
 */
import { CHAT_CSS } from '../styles/chat.css.js'

const CHAT_ICON_SVG = `
  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4c0-1.1.9-2 2-2h8a2 2 0 0 1 2 2v5z"></path>
    <path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"></path>
  </svg>
`

const CLOSE_ICON_SVG = `
  <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"></line>
    <line x1="6" y1="6" x2="18" y2="18"></line>
  </svg>
`

const DEFAULT_BASE_URL = 'https://www.ebi.ac.uk/pride'

function normalizeHttpUrl(rawUrl, fallback) {
  if (!rawUrl || typeof rawUrl !== 'string') return fallback
  try {
    const parsed = new URL(rawUrl, DEFAULT_BASE_URL)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href.replace(/\/+$/, '')
    }
  } catch {
    // Fall through to fallback
  }
  return fallback
}

export class PrideChat extends HTMLElement {
  static get observedAttributes() {
    return ['type', 'base-url', 'src', 'open']
  }

  constructor() {
    super()
    this.attachShadow({ mode: 'open' })
    this._isOpen = false
    this._iframeEl = null
    this._onMessage = this._onMessage.bind(this)
    this._onIframeLoad = this._onIframeLoad.bind(this)
    this._onIframeError = this._onIframeError.bind(this)
  }

  get type() {
    return this.getAttribute('type') || 'assistant'
  }

  set type(val) {
    if (val) this.setAttribute('type', val)
    else this.removeAttribute('type')
  }

  get baseUrl() {
    return normalizeHttpUrl(this.getAttribute('base-url'), DEFAULT_BASE_URL)
  }

  set baseUrl(val) {
    if (val) this.setAttribute('base-url', val)
    else this.removeAttribute('base-url')
  }

  get src() {
    const fallback = `${this.baseUrl}/chatbot/popup?type=${encodeURIComponent(this.type)}`
    if (this.hasAttribute('src')) {
      return normalizeHttpUrl(this.getAttribute('src'), fallback)
    }
    return fallback
  }

  set src(val) {
    if (val) this.setAttribute('src', val)
    else this.removeAttribute('src')
  }

  get isOpen() {
    return this._isOpen
  }

  set isOpen(val) {
    const next = Boolean(val)
    if (this._isOpen === next) return
    this._isOpen = next
    this._updateState()
  }

  toggle() {
    this.isOpen = !this.isOpen
  }

  open() {
    this.isOpen = true
  }

  close() {
    this.isOpen = false
  }

  connectedCallback() {
    this.render()
    if (this.hasAttribute('open')) {
      this._isOpen = true
      this._updateState()
    }
    window.addEventListener('message', this._onMessage)
  }

  disconnectedCallback() {
    window.removeEventListener('message', this._onMessage)
    if (this._iframeEl) {
      this._iframeEl.removeEventListener('load', this._onIframeLoad)
      this._iframeEl.removeEventListener('error', this._onIframeError)
    }
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) return
    if (name === 'open') {
      this.isOpen = this.hasAttribute('open') && this.getAttribute('open') !== 'false'
    } else if (name === 'type' || name === 'src' || name === 'base-url') {
      if (this._iframeEl) {
        this._beginIframeLoad()
        this._iframeEl.src = this.src
      }
    }
  }

  _getLoaderEl() {
    return this.shadowRoot?.querySelector('.chat-iframe-loader')
  }

  _beginIframeLoad() {
    const loader = this._getLoaderEl()
    const error = this.shadowRoot?.querySelector('.chat-iframe-error')
    if (error) {
      error.hidden = true
    }
    if (loader) {
      loader.hidden = false
      loader.setAttribute('aria-busy', 'true')
    }
    if (this._iframeEl) {
      this._iframeEl.classList.remove('is-ready')
      this._iframeEl.classList.add('is-loading')
    }
  }

  _onIframeLoad() {
    const loader = this._getLoaderEl()
    if (loader) {
      loader.hidden = true
      loader.setAttribute('aria-busy', 'false')
    }
    if (this._iframeEl) {
      this._iframeEl.classList.remove('is-loading')
      this._iframeEl.classList.add('is-ready')
    }
  }

  _onIframeError() {
    const loader = this._getLoaderEl()
    const error = this.shadowRoot?.querySelector('.chat-iframe-error')
    if (loader) {
      loader.hidden = true
      loader.setAttribute('aria-busy', 'false')
    }
    if (error) {
      error.hidden = false
    }
    if (this._iframeEl) {
      this._iframeEl.classList.remove('is-loading', 'is-ready')
    }
  }

  _retryIframeLoad() {
    if (!this._iframeEl) return
    this._beginIframeLoad()
    const current = this._iframeEl.src
    this._iframeEl.src = ''
    this._iframeEl.src = current || this.src
  }

  _ensureIframe() {
    if (this._iframeEl) return
    const chatBody = this.shadowRoot.querySelector('.popup-chat-body')
    if (!chatBody) return

    this._beginIframeLoad()

    const iframe = document.createElement('iframe')
    iframe.className = 'chat-iframe is-loading'
    iframe.src = this.src
    iframe.setAttribute('title', 'PRIDE Assistant Chatbot')
    iframe.setAttribute('allow', 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture')
    iframe.addEventListener('load', this._onIframeLoad)
    iframe.addEventListener('error', this._onIframeError)
    chatBody.appendChild(iframe)
    this._iframeEl = iframe
  }

  _updateState() {
    const root = this.shadowRoot
    if (!root) return
    const chatPopup = root.querySelector('.popup-chat')
    const btn = root.querySelector('.popup-container')
    const chatIcon = root.querySelector('.icon-chat')
    const closeIcon = root.querySelector('.icon-close')
    if (!chatPopup || !btn) return

    if (this._isOpen) {
      this._ensureIframe()
      chatPopup.classList.add('is-open')
      btn.classList.add('is-open')
      btn.setAttribute('aria-expanded', 'true')
      btn.setAttribute('title', 'Close PRIDE Assistant')
      if (chatIcon) chatIcon.style.display = 'none'
      if (closeIcon) closeIcon.style.display = 'flex'
      this.dispatchEvent(new CustomEvent('pride-chat-open', { bubbles: true, composed: true }))
    } else {
      chatPopup.classList.remove('is-open')
      btn.classList.remove('is-open')
      btn.setAttribute('aria-expanded', 'false')
      btn.setAttribute('title', 'Open PRIDE Assistant')
      if (chatIcon) chatIcon.style.display = 'flex'
      if (closeIcon) closeIcon.style.display = 'none'
      this.dispatchEvent(new CustomEvent('pride-chat-close', { bubbles: true, composed: true }))
    }
  }

  _sanitizeHtml(html) {
    if (typeof document === 'undefined') return ''
    const template = document.createElement('template')
    template.innerHTML = html
    const blockedTags = new Set(['script', 'iframe', 'object', 'embed', 'style', 'link', 'meta', 'base'])
    const walker = document.createTreeWalker(template.content, NodeFilter.SHOW_ELEMENT)
    const toRemove = []
    let node = walker.nextNode()
    while (node) {
      if (blockedTags.has(node.tagName.toLowerCase())) {
        toRemove.push(node)
      } else {
        for (const attr of Array.from(node.attributes)) {
          const name = attr.name.toLowerCase()
          const val = attr.value.trim().toLowerCase()
          if (name.startsWith('on') || ((name === 'href' || name === 'src' || name === 'xlink:href') && (val.startsWith('javascript:') || val.startsWith('data:text/html')))) {
            node.removeAttribute(attr.name)
          }
        }
      }
      node = walker.nextNode()
    }
    for (const el of toRemove) {
      el.remove()
    }
    return template.innerHTML
  }

  _onMessage(e) {
    if (!this._iframeEl) return
    let allowedOrigin = ''
    try {
      allowedOrigin = new URL(this.src).origin
    } catch {
      allowedOrigin = ''
    }
    if (e.origin !== allowedOrigin || e.source !== this._iframeEl.contentWindow) return
    if (!e.data || typeof e.data !== 'object' || e.data.type !== 'relevant' || typeof e.data.content !== 'string') return
    try {
      localStorage.setItem('content', this._sanitizeHtml(e.data.content))
    } catch (err) {
      console.warn('PRIDE Chat: Could not store relevant document content', err)
    }
    const relevantUrl = `${this.baseUrl}/relevant`
    window.open(relevantUrl, '_blank', 'noopener')
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>${CHAT_CSS}</style>
      <div class="pride-chat-host">
        <button type="button" class="popup-container ${this._isOpen ? 'is-open' : ''}" aria-label="Toggle PRIDE Assistant" title="${this._isOpen ? 'Close PRIDE Assistant' : 'Open PRIDE Assistant'}" aria-expanded="${this._isOpen}">
          <span class="icon-chat" style="display: ${this._isOpen ? 'none' : 'flex'};">
            ${CHAT_ICON_SVG}
          </span>
          <span class="icon-close" style="display: ${this._isOpen ? 'flex' : 'none'};">
            ${CLOSE_ICON_SVG}
          </span>
        </button>
        <div class="popup-chat ${this._isOpen ? 'is-open' : ''}" role="dialog" aria-label="PRIDE Assistant">
          <div class="popup-chat-toolbar">
            <div class="popup-chat-toolbar-icon" aria-hidden="true">
              ${CHAT_ICON_SVG}
            </div>
            <div class="popup-chat-toolbar-text">
              <span class="popup-chat-title">PRIDE Assistant</span>
              <span class="popup-chat-subtitle">Documentation &amp; archive help</span>
            </div>
            <span class="popup-chat-badge">Beta</span>
          </div>
          <div class="popup-chat-body">
            <div class="chat-iframe-loader" aria-live="polite" aria-busy="false">
              <div class="chat-iframe-spinner" aria-hidden="true"></div>
              <span class="chat-iframe-loader-text">Loading assistant…</span>
            </div>
            <div class="chat-iframe-error" hidden>
              <p class="chat-iframe-error-text">Couldn't load the assistant.</p>
              <button type="button" class="chat-iframe-retry">Try again</button>
            </div>
          </div>
        </div>
      </div>
    `

    const btn = this.shadowRoot.querySelector('.popup-container')
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.preventDefault()
        this.toggle()
      })
    }

    const retryBtn = this.shadowRoot.querySelector('.chat-iframe-retry')
    if (retryBtn) {
      retryBtn.addEventListener('click', (e) => {
        e.preventDefault()
        this._retryIframeLoad()
      })
    }

    const loader = this._getLoaderEl()
    if (loader) {
      loader.hidden = true
    }

    if (this._isOpen) {
      this._ensureIframe()
    }
  }
}
