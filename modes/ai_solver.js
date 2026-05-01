/**
 * AI Math Solver Mode (Floating Assistant)
 */
class AISolver {
    constructor(app) {
        this.app = app;
        this.apiKey = localStorage.getItem('calc_gemini_api_key') || '';
        
        // UI Elements
        this.fab = document.getElementById('ai-fab');
        this.overlay = document.getElementById('ai-overlay');
        this.sheet = document.getElementById('ai-sheet');
        this.closeBtn = document.getElementById('ai-close');
        
        this.chatArea = document.getElementById('ai-chat-area');
        this.input = document.getElementById('ai-input');
        this.sendBtn = document.getElementById('ai-send');
        
        this.settingsBtn = document.getElementById('ai-settings-btn');
        this.apiOverlay = document.getElementById('api-modal-overlay');
        this.apiModal = document.getElementById('api-modal');
        this.apiInput = document.getElementById('api-key-input');
        this.apiSave = document.getElementById('api-save');
        this.apiCancel = document.getElementById('api-cancel');
        
        this.initEvents();
    }

    initEvents() {
        // Toggle Sheet
        this.fab.addEventListener('click', () => this.openSheet());
        this.closeBtn.addEventListener('click', () => this.closeSheet());
        this.overlay.addEventListener('click', () => this.closeSheet());
        
        // Settings Modal
        this.settingsBtn.addEventListener('click', () => this.openApiModal());
        this.apiCancel.addEventListener('click', () => this.closeApiModal());
        this.apiOverlay.addEventListener('click', () => this.closeApiModal());
        this.apiSave.addEventListener('click', () => this.saveApiKey());
        
        // Chat Actions
        this.sendBtn.addEventListener('click', () => this.sendMessage());
        this.input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        
        // Auto-resize textarea
        this.input.addEventListener('input', () => {
            this.input.style.height = 'auto';
            this.input.style.height = (this.input.scrollHeight) + 'px';
        });
    }

    openSheet() {
        this.overlay.classList.add('active');
        this.sheet.classList.add('active');
    }

    closeSheet() {
        this.overlay.classList.remove('active');
        this.sheet.classList.remove('active');
    }

    openApiModal() {
        this.apiInput.value = this.apiKey;
        this.apiOverlay.classList.add('active');
        this.apiModal.classList.add('active');
    }

    closeApiModal() {
        this.apiOverlay.classList.remove('active');
        this.apiModal.classList.remove('active');
    }

    saveApiKey() {
        const key = this.apiInput.value.trim();
        if (key) {
            this.apiKey = key;
            localStorage.setItem('calc_gemini_api_key', key);
            this.closeApiModal();
            this.addMessage('bot', 'API Key berhasil disimpan! Anda sekarang dapat bertanya masalah perhitungan apa saja.');
        } else {
            alert('API Key tidak boleh kosong.');
        }
    }

    addMessage(sender, text, isMarkdown = false) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `ai-message ai-${sender}`;
        
        if (isMarkdown && typeof marked !== 'undefined') {
            msgDiv.innerHTML = marked.parse(text);
        } else {
            msgDiv.textContent = text;
        }
        
        this.chatArea.appendChild(msgDiv);
        this.chatArea.scrollTop = this.chatArea.scrollHeight;
    }

    async sendMessage() {
        const text = this.input.value.trim();
        if (!text) return;
        
        if (!this.apiKey) {
            this.openApiModal();
            return;
        }
        
        this.input.value = '';
        this.input.style.height = 'auto';
        this.addMessage('user', text);
        
        // Create loading indicator
        const loadingDiv = document.createElement('div');
        loadingDiv.className = 'ai-message ai-bot';
        loadingDiv.textContent = 'Memikirkan jawaban...';
        this.chatArea.appendChild(loadingDiv);
        this.chatArea.scrollTop = this.chatArea.scrollHeight;

        try {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${this.apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: `Anda adalah asisten AI kalkulator jenius. Jawab pertanyaan pengguna terkait matematika, rumus, atau perhitungan. Berikan jawaban dalam bahasa Indonesia, gunakan format markdown rapi (jangan terlalu panjang), dan pastikan akurat.\n\nPertanyaan: ${text}`
                        }]
                    }]
                })
            });

            const data = await response.json();
            this.chatArea.removeChild(loadingDiv);

            if (!response.ok) {
                if (data.error && data.error.message.includes('API key not valid')) {
                    this.apiKey = '';
                    localStorage.removeItem('calc_gemini_api_key');
                    this.addMessage('bot', 'API Key Anda tidak valid. Silakan atur ulang API Key Anda.');
                    this.openApiModal();
                } else {
                    this.addMessage('bot', `Error: ${data.error?.message || 'Gagal terhubung ke API.'}`);
                }
                return;
            }

            const reply = data.candidates[0].content.parts[0].text;
            this.addMessage('bot', reply, true);

        } catch (err) {
            this.chatArea.removeChild(loadingDiv);
            this.addMessage('bot', `Error: ${err.message}`);
        }
    }
}
