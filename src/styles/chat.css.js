/**
 * Styles for PRIDE Assistant floating chat widget and popup window
 */
export const CHAT_CSS = `
:host {
  all: initial;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.pride-chat-host {
  position: relative;
}

/* Floating action button */
.popup-container {
  position: fixed;
  right: 24px;
  bottom: 72px;
  width: 56px;
  height: 56px;
  border-radius: 16px;
  background: linear-gradient(145deg, #6ec9c7 0%, #48a8a6 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow:
    0 4px 14px rgba(72, 168, 166, 0.45),
    0 2px 6px rgba(15, 23, 42, 0.12);
  cursor: pointer;
  border: none;
  outline: none;
  padding: 0;
  z-index: 10000;
  transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.22s ease, border-radius 0.22s ease;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.popup-container:hover {
  transform: translateY(-3px);
  box-shadow:
    0 10px 28px rgba(72, 168, 166, 0.5),
    0 4px 12px rgba(15, 23, 42, 0.14);
}

.popup-container.is-open {
  border-radius: 50%;
  background: linear-gradient(145deg, #64748b 0%, #475569 100%);
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.25);
}

.popup-container:active {
  transform: scale(0.96);
}

.popup-container:focus-visible {
  outline: 3px solid #205493;
  outline-offset: 3px;
}

.icon-chat,
.icon-close {
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.popup-container.is-open .icon-close {
  transform: rotate(0deg);
}

/* Chat panel */
.popup-chat {
  position: fixed;
  right: 24px;
  bottom: 140px;
  width: 400px;
  height: min(640px, calc(100vh - 160px));
  max-width: calc(100vw - 32px);
  background: #f8fafc;
  border-radius: 20px;
  overflow: hidden;
  box-shadow:
    0 24px 48px rgba(15, 23, 42, 0.18),
    0 0 0 1px rgba(15, 23, 42, 0.06);
  z-index: 10001;
  display: flex;
  flex-direction: column;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translateY(16px) scale(0.97);
  transition:
    opacity 0.28s cubic-bezier(0.4, 0, 0.2, 1),
    transform 0.28s cubic-bezier(0.4, 0, 0.2, 1),
    visibility 0.28s;
}

.popup-chat.is-open {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: translateY(0) scale(1);
}

.popup-chat-toolbar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  background: linear-gradient(135deg, #5bc0be 0%, #3d9e9c 100%);
  color: #fff;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
}

.popup-chat-toolbar-icon {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.popup-chat-toolbar-icon svg {
  width: 18px;
  height: 18px;
  stroke: #fff;
}

.popup-chat-toolbar-text {
  flex: 1;
  min-width: 0;
  text-align: left;
}

.popup-chat-title {
  display: block;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1.25;
}

.popup-chat-subtitle {
  display: block;
  font-size: 11px;
  font-weight: 400;
  opacity: 0.88;
  margin-top: 2px;
}

.popup-chat-badge {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 4px 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.22);
  flex-shrink: 0;
}

.popup-chat-body {
  flex: 1;
  min-height: 0;
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #f8fafc;
}

.chat-iframe-loader {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  background: linear-gradient(180deg, #f8fafc 0%, #eef6f5 100%);
}

.chat-iframe-loader[hidden] {
  display: none !important;
}

.chat-iframe-spinner {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 3px solid rgba(91, 192, 190, 0.22);
  border-top-color: #3d9e9c;
  animation: pride-chat-spin 0.75s linear infinite;
}

.chat-iframe-loader-text {
  font-size: 13px;
  font-weight: 500;
  color: #64748b;
  letter-spacing: -0.01em;
}

.chat-iframe-error {
  position: absolute;
  inset: 0;
  z-index: 3;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 24px;
  text-align: center;
  background: #f8fafc;
}

.chat-iframe-error[hidden] {
  display: none !important;
}

.chat-iframe-error-text {
  margin: 0;
  font-size: 14px;
  color: #475569;
  line-height: 1.45;
}

.chat-iframe-retry {
  font-size: 13px;
  font-weight: 600;
  color: #0f766e;
  background: #fff;
  border: 1px solid #99f6e4;
  border-radius: 10px;
  padding: 8px 16px;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
}

.chat-iframe-retry:hover {
  background: #f0fdfa;
  border-color: #5eead4;
}

.chat-iframe-retry:focus-visible {
  outline: 3px solid #205493;
  outline-offset: 2px;
}

@keyframes pride-chat-spin {
  to {
    transform: rotate(360deg);
  }
}

.chat-iframe {
  position: relative;
  z-index: 1;
  flex: 1;
  width: 100%;
  min-height: 0;
  border: none;
  display: block;
  background: #f8fafc;
  opacity: 0;
  transition: opacity 0.25s ease;
}

.chat-iframe.is-loading {
  opacity: 0;
}

.chat-iframe.is-ready {
  opacity: 1;
}

@media (max-width: 480px) {
  .popup-container {
    right: 16px;
    bottom: 56px;
    width: 52px;
    height: 52px;
    border-radius: 14px;
  }

  .popup-chat {
    right: 8px;
    left: 8px;
    width: auto;
    max-width: none;
    bottom: 120px;
    height: min(72vh, calc(100vh - 130px));
    border-radius: 16px;
  }
}
`