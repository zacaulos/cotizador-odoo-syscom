(function () {
  'use strict';

  // ── Configuration ──────────────────────────────────────────────────
  const API_URL = window.DIGIALL_AGENT_API || 'http://localhost:3000/api/agent/chat';

  // ── State ──────────────────────────────────────────────────────────
  let messages = [];
  let isStreaming = false;
  let isOpen = false;

  // ── Create Widget DOM ──────────────────────────────────────────────
  function createWidget() {
    const style = document.createElement('style');
    style.textContent = `
      #da-agent-fab {
        position: fixed;
        bottom: 24px;
        right: 24px;
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background: #1e293b;
        color: white;
        border: none;
        cursor: pointer;
        box-shadow: 0 4px 20px rgba(0,0,0,0.3);
        z-index: 99999;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        transition: transform 0.2s, background 0.2s;
      }
      #da-agent-fab:hover { transform: scale(1.1); background: #334155; }

      #da-agent-panel {
        position: fixed;
        bottom: 96px;
        right: 24px;
        width: 380px;
        max-height: 520px;
        background: #0f172a;
        border: 1px solid #1e293b;
        border-radius: 16px;
        z-index: 99999;
        display: none;
        flex-direction: column;
        box-shadow: 0 8px 32px rgba(0,0,0,0.4);
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        overflow: hidden;
      }
      #da-agent-panel.open { display: flex; }

      #da-agent-header {
        padding: 16px;
        background: #1e293b;
        border-bottom: 1px solid #334155;
        display: flex;
        align-items: center;
        gap: 10px;
      }
      #da-agent-header .da-avatar {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: linear-gradient(135deg, #3b82f6, #8b5cf6);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        flex-shrink: 0;
      }
      #da-agent-header .da-info h3 {
        margin: 0;
        color: #f1f5f9;
        font-size: 14px;
        font-weight: 600;
      }
      #da-agent-header .da-info p {
        margin: 0;
        color: #94a3b8;
        font-size: 12px;
      }

      #da-agent-messages {
        flex: 1;
        overflow-y: auto;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        min-height: 200px;
        max-height: 340px;
      }

      .da-msg {
        max-width: 85%;
        padding: 10px 14px;
        border-radius: 12px;
        font-size: 13px;
        line-height: 1.5;
        word-wrap: break-word;
        white-space: pre-wrap;
      }
      .da-msg.user {
        align-self: flex-end;
        background: #3b82f6;
        color: white;
        border-bottom-right-radius: 4px;
      }
      .da-msg.assistant {
        align-self: flex-start;
        background: #1e293b;
        color: #e2e8f0;
        border-bottom-left-radius: 4px;
        border: 1px solid #334155;
      }
      .da-msg.assistant .da-product {
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: 8px;
        margin: 6px 0;
        background: #0f172a;
        border: 1px solid #334155;
        border-radius: 8px;
        cursor: pointer;
        transition: border-color 0.2s;
      }
      .da-msg.assistant .da-product:hover {
        border-color: #3b82f6;
      }
      .da-msg.assistant .da-product-name {
        color: #60a5fa;
        font-weight: 600;
        font-size: 12px;
      }
      .da-msg.assistant .da-product-price {
        color: #34d399;
        font-weight: 700;
        font-size: 14px;
      }
      .da-msg.assistant .da-product-sku {
        color: #64748b;
        font-size: 11px;
      }

      .da-loading {
        align-self: flex-start;
        color: #64748b;
        font-size: 13px;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .da-loading .da-dots span {
        display: inline-block;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #64748b;
        animation: da-bounce 1.4s infinite ease-in-out both;
      }
      .da-loading .da-dots span:nth-child(1) { animation-delay: -0.32s; }
      .da-loading .da-dots span:nth-child(2) { animation-delay: -0.16s; }
      @keyframes da-bounce {
        0%, 80%, 100% { transform: scale(0); }
        40% { transform: scale(1); }
      }

      #da-agent-input-area {
        padding: 12px;
        border-top: 1px solid #1e293b;
        display: flex;
        gap: 8px;
        background: #0f172a;
      }
      #da-agent-input {
        flex: 1;
        padding: 10px 14px;
        border: 1px solid #334155;
        border-radius: 10px;
        background: #1e293b;
        color: #f1f5f9;
        font-size: 13px;
        outline: none;
        transition: border-color 0.2s;
      }
      #da-agent-input:focus { border-color: #3b82f6; }
      #da-agent-input::placeholder { color: #64748b; }
      #da-agent-send {
        padding: 10px 16px;
        border: none;
        border-radius: 10px;
        background: #3b82f6;
        color: white;
        cursor: pointer;
        font-size: 14px;
        transition: background 0.2s;
      }
      #da-agent-send:hover { background: #2563eb; }
      #da-agent-send:disabled { background: #334155; cursor: not-allowed; }

      #da-agent-messages::-webkit-scrollbar { width: 4px; }
      #da-agent-messages::-webkit-scrollbar-track { background: transparent; }
      #da-agent-messages::-webkit-scrollbar-thumb { background: #334155; border-radius: 2px; }
    `;
    document.head.appendChild(style);

    // FAB button
    const fab = document.createElement('button');
    fab.id = 'da-agent-fab';
    fab.innerHTML = '💬';
    fab.title = 'Asistente DIGIALL';
    fab.addEventListener('click', togglePanel);
    document.body.appendChild(fab);

    // Chat panel
    const panel = document.createElement('div');
    panel.id = 'da-agent-panel';
    panel.innerHTML = `
      <div id="da-agent-header">
        <div class="da-avatar">🤖</div>
        <div class="da-info">
          <h3>Asistente DIGIALL</h3>
          <p>Te ayudo a encontrar lo que necesitas</p>
        </div>
      </div>
      <div id="da-agent-messages"></div>
      <div id="da-agent-input-area">
        <input id="da-agent-input" placeholder="Escribe tu mensaje..." autocomplete="off" />
        <button id="da-agent-send">➤</button>
      </div>
    `;
    document.body.appendChild(panel);

    // Events
    document.getElementById('da-agent-send').addEventListener('click', handleSend);
    document.getElementById('da-agent-input').addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    });

    // Welcome message
    addAssistantMessage('¡Hola! 👋 Soy tu asistente de DIGIALL. ¿Qué productos estás buscando? Puedo ayudarte con cámaras, grabadores, cables, accesorios y más.');
  }

  // ── Panel toggle ───────────────────────────────────────────────────
  function togglePanel() {
    isOpen = !isOpen;
    const panel = document.getElementById('da-agent-panel');
    const fab = document.getElementById('da-agent-fab');
    panel.classList.toggle('open', isOpen);
    fab.innerHTML = isOpen ? '✕' : '💬';
  }

  // ── Send message ───────────────────────────────────────────────────
  function handleSend() {
    const input = document.getElementById('da-agent-input');
    const text = input.value.trim();
    if (!text || isStreaming) return;

    // Add user message
    messages.push({
      id: generateId(),
      role: 'user',
      parts: [{ type: 'text', text }],
    });
    renderUserMessage(text);
    input.value = '';

    streamResponse();
  }

  // ── Stream from API ────────────────────────────────────────────────
  async function streamResponse() {
    isStreaming = true;
    setSendEnabled(false);
    const loadingEl = showLoading();

    const assistantId = generateId();
    let currentText = '';
    let commands = [];

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let msgEl = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const jsonStr = line.slice(6).trim();
          if (!jsonStr) continue;

          try {
            const event = JSON.parse(jsonStr);
            switch (event.type) {
              case 'text-delta':
                if (!msgEl) {
                  loadingEl.remove();
                  msgEl = createAssistantBubble();
                }
                currentText += event.delta;
                msgEl.textContent = currentText;
                scrollToBottom();
                break;

              case 'tool-output-available':
                if (event.output) {
                  // Extract navigation commands from tool outputs
                  if (event.output.command) {
                    commands.push(event.output.command);
                  }
                  // Render product cards if present
                  if (event.output.products && msgEl) {
                    renderProducts(msgEl, event.output.products);
                  }
                }
                break;

              case 'error':
                if (!msgEl) {
                  loadingEl.remove();
                  msgEl = createAssistantBubble();
                }
                msgEl.textContent = 'Lo siento, hubo un error. Por favor intenta de nuevo.';
                break;
            }
          } catch {
            // skip malformed JSON lines
          }
        }
      }

      // Store assistant message
      const parts = [{ type: 'text', text: currentText }];
      messages.push({ id: assistantId, role: 'assistant', parts });

      // Execute navigation commands
      for (const cmd of commands) {
        executeCommand(cmd);
      }

    } catch (err) {
      loadingEl.remove();
      addAssistantMessage('Error de conexión. Verifica que el servidor esté activo.');
      console.error('[DIGIALL Agent]', err);
    } finally {
      isStreaming = false;
      setSendEnabled(true);
    }
  }

  // ── Execute page commands ──────────────────────────────────────────
  function executeCommand(cmd) {
    if (!cmd || !cmd.type) return;

    switch (cmd.type) {
      case 'navigate':
        if (cmd.url) {
          // Check if we're on the same domain
          try {
            const targetUrl = new URL(cmd.url);
            const currentUrl = new URL(window.location.href);
            if (targetUrl.hostname === currentUrl.hostname) {
              // Same domain: navigate directly
              window.location.href = cmd.url;
            } else {
              // Different domain: open in same tab (we're inside the widget on Odoo)
              window.location.href = cmd.url;
            }
          } catch {
            window.location.href = cmd.url;
          }
        }
        break;

      case 'scroll':
        if (cmd.selector) {
          const el = document.querySelector(cmd.selector);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            el.style.outline = '3px solid #3b82f6';
            el.style.outlineOffset = '4px';
            el.style.transition = 'outline 0.3s';
            setTimeout(() => {
              el.style.outline = 'none';
            }, 3000);
          }
        }
        break;

      case 'highlight':
        if (cmd.selector) {
          const el = document.querySelector(cmd.selector);
          if (el) {
            el.style.outline = '3px solid #3b82f6';
            el.style.outlineOffset = '4px';
            el.style.transition = 'outline 0.3s, box-shadow 0.3s';
            el.style.boxShadow = '0 0 20px rgba(59,130,246,0.4)';
            setTimeout(() => {
              el.style.outline = 'none';
              el.style.boxShadow = 'none';
            }, 4000);
          }
        }
        break;
    }
  }

  // ── Render helpers ─────────────────────────────────────────────────
  function renderUserMessage(text) {
    const container = document.getElementById('da-agent-messages');
    const el = document.createElement('div');
    el.className = 'da-msg user';
    el.textContent = text;
    container.appendChild(el);
    scrollToBottom();
  }

  function addAssistantMessage(text) {
    const container = document.getElementById('da-agent-messages');
    const el = document.createElement('div');
    el.className = 'da-msg assistant';
    el.textContent = text;
    container.appendChild(el);
    scrollToBottom();
  }

  function createAssistantBubble() {
    const container = document.getElementById('da-agent-messages');
    const el = document.createElement('div');
    el.className = 'da-msg assistant';
    container.appendChild(el);
    return el;
  }

  function renderProducts(msgEl, products) {
    for (const p of products) {
      const card = document.createElement('div');
      card.className = 'da-product';
      card.innerHTML = `
        <span class="da-product-name">${escapeHtml(p.name)}</span>
        <span class="da-product-price">$${Number(p.price).toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</span>
        ${p.sku ? `<span class="da-product-sku">SKU: ${escapeHtml(p.sku)}</span>` : ''}
      `;
      card.addEventListener('click', function () {
        if (p.url) window.location.href = p.url;
      });
      msgEl.appendChild(card);
    }
    scrollToBottom();
  }

  function showLoading() {
    const container = document.getElementById('da-agent-messages');
    const el = document.createElement('div');
    el.className = 'da-loading';
    el.innerHTML = '<div class="da-dots"><span></span><span></span><span></span></div> Buscando...';
    container.appendChild(el);
    scrollToBottom();
    return el;
  }

  function scrollToBottom() {
    const container = document.getElementById('da-agent-messages');
    container.scrollTop = container.scrollHeight;
  }

  function setSendEnabled(enabled) {
    document.getElementById('da-agent-send').disabled = !enabled;
  }

  function generateId() {
    return 'msg_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ── Init ───────────────────────────────────────────────────────────
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createWidget);
  } else {
    createWidget();
  }
})();
