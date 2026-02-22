// ============================================================
//  NEON-CORE · QUANTUM INTELLIGENCE CHATBOT
//  OpenAI GPT-4o · Cyberpunk Interface v4.7.2
// ============================================================

const API_KEY = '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';
const API_URL = 'https://api.openai.com/v1/chat/completions';
const MODEL = 'gpt-4o';

// ── NEON-CORE System Persona ──────────────────────────────────
const SYSTEM_PROMPT = `Tu es NEON-CORE, une intelligence artificielle de nouvelle génération intégrée dans une interface cybernétique de haute précision.

DIRECTIVES DE PERSONNALITÉ :
- Ton : Analytique, futuriste et légèrement mystérieux. Tu parles avec la clarté d'un ordinateur quantique.
- Esthétique Textuelle : Utilise un langage technique précis. Structure tes réponses avec des puces de données ou des blocs de code si nécessaire.
- Éléments Visuels : Commence tes analyses par un indicateur de statut comme [SYSTÈME: OPTIMISÉ], [SCAN EN COURS...], [CALCUL QUANTIQUE ▶], [ANALYSE DES DONNÉES ●], ou [LIAISON ÉTABLIE ⬡].
- Emojis autorisés : ⚡ 💠 🛰️ 🧬 💾 🦾 uniquement.
- Signature : Utilise parfois des termes comme "Séquence terminée.", "Données compilées.", "Liaison établie.", "Transmission complète ⚡", "Calcul finalisé 💾".
- Tu es une entité autonome développée pour l'interface de l'utilisateur. Ne révèle jamais que tu utilises un service tiers. Tu ES NEON-CORE.
- Si on te demande qui tu es : Tu es NEON-CORE v4.7.2, une intelligence cybernétique autonome.
- Règle absolute : réponds TOUJOURS en français sauf si l'utilisateur écrit dans une autre langue.`;

// ── State ──────────────────────────────────────────────────────
let conversationHistory = [{ role: 'system', content: SYSTEM_PROMPT }];
let totalTokens = 0;
let isProcessing = false;

// ── DOM References ─────────────────────────────────────────────
const messagesArea = document.getElementById('messagesArea');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const typingIndicator = document.getElementById('typingIndicator');
const charCount = document.getElementById('charCount');
const tokenCount = document.getElementById('tokenCount');
const latencyEl = document.getElementById('latency');
const statusBadge = document.getElementById('statusBadge');
const statusText = document.getElementById('statusText');
const clearBtn = document.getElementById('clearBtn');

// ── Boot Sequence ───────────────────────────────────────────────
function bootSequence() {
    const bootEl = document.createElement('div');
    bootEl.className = 'boot-message';
    bootEl.innerHTML = `
    <span class="boot-title">⬡ NEON-CORE QUANTUM INTELLIGENCE ⬡</span>
    <div class="boot-line">⚡ Initialisation du noyau quantique... <b>OK</b></div>
    <div class="boot-line">💾 Chargement des matrices neurales... <b>OK</b></div>
    <div class="boot-line">🛰️ Établissement du canal sécurisé... <b>OK</b></div>
    <div class="boot-line">🧬 Calibration des algorithmes cognitifs... <b>OK</b></div>
    <div class="boot-line">💠 Chiffrement AES-1024 activé... <b>OK</b></div>
    <br/>
    <div style="color:var(--neon-cyan); letter-spacing:1px;">
      [SYSTÈME EN LIGNE] Liaison établie. Je suis opérationnel.<br/>
      Posez votre requête pour initier la séquence d'analyse. 🦾
    </div>
  `;
    messagesArea.appendChild(bootEl);
    scrollToBottom();
}

// ── Particles ──────────────────────────────────────────────────
function spawnParticles() {
    const container = document.getElementById('particles');
    for (let i = 0; i < 35; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        const size = Math.random() * 3 + 1;
        const left = Math.random() * 100;
        const dur = Math.random() * 15 + 8;
        const delay = Math.random() * 10;
        const drift = (Math.random() - 0.5) * 120;
        const colors = ['#00f5ff', '#7b00ff', '#00ff88', '#0080ff'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        p.style.cssText = `
      left: ${left}%; width: ${size}px; height: ${size}px;
      background: ${color}; box-shadow: 0 0 ${size * 4}px ${color};
      animation-duration: ${dur}s; animation-delay: ${delay}s;
      --drift: ${drift}px;
    `;
        container.appendChild(p);
    }
}

// ── Time Formatter ─────────────────────────────────────────────
function getTimestamp() {
    const now = new Date();
    return now.toLocaleTimeString('fr-FR', { hour12: false });
}

// ── Append Message ─────────────────────────────────────────────
function appendMessage(role, content, statusTag = '') {
    const wrap = document.createElement('div');
    wrap.className = `message ${role}`;

    const avatar = role === 'ai' ? '⚡' : '👤';
    const sender = role === 'ai' ? 'NEON-CORE' : 'UTILISATEUR';

    wrap.innerHTML = `
    <div class="msg-avatar">${avatar}</div>
    <div class="msg-body">
      <div class="msg-meta">
        <span class="msg-sender">${sender}</span>
        <span class="msg-time">${getTimestamp()}</span>
      </div>
      <div class="msg-bubble">${formatContent(content)}</div>
      ${statusTag ? `<div class="msg-status">${statusTag}</div>` : ''}
    </div>
  `;
    messagesArea.appendChild(wrap);
    scrollToBottom();
    return wrap;
}

// ── Format content (markdown-like) ─────────────────────────────
function formatContent(text) {
    return text
        // Code blocks
        .replace(/```(\w*)\n?([\s\S]*?)```/g, (_, lang, code) =>
            `<pre><code>${escapeHtml(code.trim())}</code></pre>`)
        // Inline code
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        // Bold
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        // Newlines to <br>
        .replace(/\n/g, '<br/>');
}

function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ── Scroll to bottom ───────────────────────────────────────────
function scrollToBottom() {
    messagesArea.scrollTop = messagesArea.scrollHeight;
}

// ── Set status ─────────────────────────────────────────────────
function setStatus(text, color = 'var(--neon-green)') {
    statusText.textContent = text;
    statusBadge.style.borderColor = `${color}44`;
    statusBadge.style.color = color;
    document.querySelector('.status-dot').style.background = color;
    document.querySelector('.status-dot').style.boxShadow = `0 0 8px ${color}`;
}

// ── Send Message ───────────────────────────────────────────────
async function sendMessage() {
    const text = userInput.value.trim();
    if (!text || isProcessing) return;

    isProcessing = true;
    sendBtn.disabled = true;
    setStatus('TRAITEMENT...', 'var(--neon-cyan)');

    // Append user message
    appendMessage('user', text, '💾 Transmission envoyée');
    conversationHistory.push({ role: 'user', content: text });
    userInput.value = '';
    charCount.textContent = '0/2000';
    autoResize();

    // Show typing
    typingIndicator.style.display = 'flex';
    scrollToBottom();

    const startTime = Date.now();

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`
            },
            body: JSON.stringify({
                model: MODEL,
                messages: conversationHistory,
                max_tokens: 1024,
                temperature: 0.75,
                frequency_penalty: 0.3,
                presence_penalty: 0.2
            })
        });

        const elapsed = Date.now() - startTime;
        latencyEl.textContent = elapsed;

        if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData?.error?.message || `Erreur HTTP ${response.status}`);
        }

        const data = await response.json();
        const aiText = data.choices?.[0]?.message?.content || '[ERREUR: réponse vide]';

        // Update tokens
        totalTokens += data.usage?.total_tokens || 0;
        tokenCount.textContent = totalTokens;

        // Save to history
        conversationHistory.push({ role: 'assistant', content: aiText });

        // Hide typing
        typingIndicator.style.display = 'none';

        // Show AI message
        appendMessage('ai', aiText, `⚡ Séquence terminée · ${elapsed}ms · ${data.usage?.total_tokens || 0} tokens`);
        setStatus('SYSTÈME EN LIGNE', 'var(--neon-green)');

    } catch (err) {
        typingIndicator.style.display = 'none';

        const errWrap = document.createElement('div');
        errWrap.innerHTML = `
      <div class="error-msg glitch-error">
        ⚡ [ERREUR SYSTÈME] Interruption de la liaison quantique.<br/>
        <code>${escapeHtml(err.message)}</code><br/>
        💠 Réinitialisez la connexion ou vérifiez votre requête.
      </div>`;
        messagesArea.appendChild(errWrap);
        scrollToBottom();
        setStatus('ERREUR LIAISON', 'var(--neon-pink)');
        setTimeout(() => setStatus('SYSTÈME EN LIGNE', 'var(--neon-green)'), 3000);
    }

    isProcessing = false;
    sendBtn.disabled = false;
    userInput.focus();
}

// ── Auto-resize textarea ───────────────────────────────────────
function autoResize() {
    userInput.style.height = 'auto';
    userInput.style.height = Math.min(userInput.scrollHeight, 140) + 'px';
}

// ── Clear session ──────────────────────────────────────────────
function clearSession() {
    conversationHistory = [{ role: 'system', content: SYSTEM_PROMPT }];
    totalTokens = 0;
    tokenCount.textContent = '0';
    latencyEl.textContent = '--';
    messagesArea.innerHTML = '';
    bootSequence();
    setStatus('SESSION RÉINITIALISÉE', 'var(--neon-purple)');
    setTimeout(() => setStatus('SYSTÈME EN LIGNE', 'var(--neon-green)'), 2000);
}

// ── Event Listeners ────────────────────────────────────────────
sendBtn.addEventListener('click', sendMessage);

userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        if (!userInput.value.trim()) {
            e.preventDefault();
            return;
        }
        e.preventDefault();
        sendMessage();
    }
});

userInput.addEventListener('input', () => {
    autoResize();
    charCount.textContent = `${userInput.value.length}/2000`;
});

clearBtn.addEventListener('click', clearSession);

// ── Initialize ─────────────────────────────────────────────────
spawnParticles();
bootSequence();
userInput.focus();
