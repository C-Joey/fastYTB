const providers = {
    openai: {
        url: 'https://api.openai.com/v1/chat/completions',
        models: ['gpt-4o-mini', 'gpt-4o', 'gpt-4-turbo', 'gpt-3.5-turbo']
    },
    kimi: {
        url: 'https://api.moonshot.cn/v1/chat/completions',
        models: ['moonshot-v1-8k', 'moonshot-v1-32k', 'moonshot-v1-128k', 'moonshot-v1-auto']
    },
    deepseek: {
        url: 'https://api.deepseek.com/chat/completions',
        models: ['deepseek-chat', 'deepseek-coder']
    },
    ollama: {
        url: 'http://localhost:11434/v1/chat/completions',
        models: ['llama3', 'mistral', 'gemma', 'qwen']
    },
    custom: {
        url: '',
        models: []
    }
};

function setupPasswordToggles() {
    document.querySelectorAll('.toggle-password-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = btn.parentElement.querySelector('input');
            const icon = btn.querySelector('svg');

            if (input.type === 'password') {
                input.type = 'text';
                // Switch to Eye Off icon
                icon.innerHTML = '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line>';
            } else {
                input.type = 'password';
                // Switch to Eye icon
                icon.innerHTML = '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>';
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    init();
    setupPasswordToggles();
});

const getTemplates = () => ({
    default: `AI Instruction:\n${I18N.get('prompt_role')}\n${I18N.get('prompt_task', { title: '{Title}' })}\n(Use I18N Logic...)\n${I18N.get('sp_general')}`,
    lean: `AI Instruction:\n${I18N.get('sp_lean')}`,
    pro_tips: `AI Instruction:\n${I18N.get('sp_review')}`,
    tutorial: `AI Instruction:\n${I18N.get('sp_tutorial')}`,
    logic: `AI Instruction:\n${I18N.get('sp_deep')}`
});

const dom = {
    providerOptions: document.querySelectorAll('.toggle-option'),
    sections: {
        openai: document.getElementById('openai-section'),
        gemini: document.getElementById('gemini-section')
    },
    inputs: {
        defaultApi: document.getElementById('default-api-input'),

        // OpenAI / Compatible Section
        openaiProvider: document.getElementById('openai-provider-select'),
        openaiUrl: document.getElementById('openai-url'),
        openaiKey: document.getElementById('openai-key'),
        openaiModel: document.getElementById('openai-model'), // Select
        openaiModelCustom: document.getElementById('openai-model-custom'), // Input

        geminiKey: document.getElementById('gemini-key'),
        geminiModel: document.getElementById('gemini-model'),
        targetLang: document.getElementById('target-language'),
        prompt: document.getElementById('prompt-template'),
        smartPrompt: document.getElementById('smart-prompt')
    },
    saveBtn: document.getElementById('save-btn'),
    testBtn: document.getElementById('test-btn'),
    toast: document.getElementById('toast')
};

// State Management
let currentProvider = 'openai';

function init() {
    loadSettings();
    setupEventListeners();
}

function loadSettings() {
    chrome.storage.sync.get({
        defaultApi: 'gemini',
        openaiProvider: 'openai',
        openaiUrl: 'https://api.openai.com/v1/chat/completions',
        openaiKey: '',
        openaiModel: 'gpt-4o-mini',
        geminiKey: '',
        geminiModel: 'gemini-2.0-flash-lite-preview-02-05',
        targetLanguage: 'zh_CN',
        promptTemplate: '',
        smartPrompt: false
    }, (items) => {
        // Init I18N
        I18N.currentLocale = items.targetLanguage || 'zh_CN';
        I18N.applyToPage();

        // Switch Provider (Top Level)
        switchProvider(items.defaultApi);

        // OpenAI Section Init
        let provType = items.openaiProvider || 'openai';
        // Fallback detection if provider not saved but URL exists
        if (!items.openaiProvider && items.openaiUrl) {
            if (items.openaiUrl.includes('moonshot')) provType = 'kimi';
            else if (items.openaiUrl.includes('deepseek')) provType = 'deepseek';
            else if (items.openaiUrl.includes('localhost')) provType = 'ollama';
        }

        dom.inputs.openaiProvider.value = provType;
        dom.inputs.openaiUrl.value = items.openaiUrl;
        dom.inputs.openaiKey.value = items.openaiKey;

        // Populate OpenAI Model Select
        const config = providers[provType] || providers.custom;
        updateModelOptions(config.models);

        // Set Model Value
        if (config.models.includes(items.openaiModel)) {
            dom.inputs.openaiModel.value = items.openaiModel;
            dom.inputs.openaiModelCustom.style.display = 'none';
        } else {
            dom.inputs.openaiModel.value = 'custom';
            dom.inputs.openaiModelCustom.style.display = 'block';
            dom.inputs.openaiModelCustom.value = items.openaiModel;
        }

        // Gemini & Other Inputs
        dom.inputs.geminiKey.value = items.geminiKey;
        dom.inputs.geminiModel.value = items.geminiModel;
        dom.inputs.targetLang.value = items.targetLanguage || 'zh_CN';
        dom.inputs.smartPrompt.checked = items.smartPrompt;
        dom.inputs.prompt.value = items.promptTemplate;

        updateSmartModeUI();
    });
}

function updateModelOptions(models) {
    const select = dom.inputs.openaiModel;
    select.innerHTML = '';

    // Add Preset Models
    models.forEach(m => {
        const opt = document.createElement('option');
        opt.value = m;
        opt.textContent = m;
        select.appendChild(opt);
    });

    // Add Custom Option
    const customOpt = document.createElement('option');
    customOpt.value = 'custom';
    customOpt.textContent = I18N.get('customModel') || 'Custom...';
    select.appendChild(customOpt);
}

function switchProvider(provider) {
    currentProvider = provider;
    dom.inputs.defaultApi.value = provider;

    dom.providerOptions.forEach(opt => {
        if (opt.dataset.value === provider) {
            opt.classList.add('selected');
        } else {
            opt.classList.remove('selected');
        }
    });

    if (provider === 'openai') {
        dom.sections.openai.classList.remove('hidden');
        dom.sections.gemini.classList.add('hidden');
    } else {
        dom.sections.openai.classList.add('hidden');
        dom.sections.gemini.classList.remove('hidden');
    }
}

function setupEventListeners() {
    dom.providerOptions.forEach(opt => {
        opt.addEventListener('click', () => switchProvider(opt.dataset.value));
    });

    // OpenAI Provider & Model Logic
    dom.inputs.openaiProvider.addEventListener('change', (e) => {
        const type = e.target.value;
        const config = providers[type];

        if (type !== 'custom') {
            dom.inputs.openaiUrl.value = config.url;
            updateModelOptions(config.models);

            // Auto-select first model
            if (config.models.length > 0) {
                dom.inputs.openaiModel.value = config.models[0];
                dom.inputs.openaiModelCustom.style.display = 'none';
            }

            // Placeholder hint for Ollama
            if (type === 'ollama') {
                dom.inputs.openaiKey.placeholder = "Ollama typically needs no key";
            } else {
                dom.inputs.openaiKey.placeholder = "sk-....";
            }
        } else {
            updateModelOptions([]); // clear presets
            dom.inputs.openaiModel.value = 'custom';
            dom.inputs.openaiModelCustom.style.display = 'block';
        }
    });

    dom.inputs.openaiModel.addEventListener('change', (e) => {
        if (e.target.value === 'custom') {
            dom.inputs.openaiModelCustom.style.display = 'block';
            dom.inputs.openaiModelCustom.focus();
        } else {
            dom.inputs.openaiModelCustom.style.display = 'none';
        }
    });

    // Language Change - Instant Preview
    dom.inputs.targetLang.addEventListener('change', () => {
        const newLang = dom.inputs.targetLang.value;
        I18N.currentLocale = newLang;
        I18N.applyToPage();

        // Refresh custom model option text
        const currentModelVal = dom.inputs.openaiModel.value;
        const provType = dom.inputs.openaiProvider.value;
        updateModelOptions(providers[provType]?.models || []);
        dom.inputs.openaiModel.value = currentModelVal; // restore selection
    });

    // Smart Prompt Toggle
    dom.inputs.smartPrompt.addEventListener('change', updateSmartModeUI);

    dom.saveBtn.addEventListener('click', saveSettings);
    dom.testBtn.addEventListener('click', handleTest);
}

function updateSmartModeUI() {
    const isSmart = dom.inputs.smartPrompt.checked;
    const ta = dom.inputs.prompt;

    if (isSmart) {
        ta.style.opacity = '0.5';
        ta.disabled = true;
    } else {
        ta.style.opacity = '1';
        ta.disabled = false;
    }
}

function saveSettings() {
    const btn = dom.saveBtn;
    const saveText = I18N.currentLocale === 'zh_CN' ? '保存中...' : 'Saving...';

    btn.textContent = saveText;
    btn.disabled = true;

    // Determine final OpenAI model value
    const aiStartModel = dom.inputs.openaiModel.value;
    const aiFinalModel = aiStartModel === 'custom' ? dom.inputs.openaiModelCustom.value : aiStartModel;

    const data = {
        defaultApi: currentProvider,
        openaiProvider: dom.inputs.openaiProvider.value,
        openaiUrl: dom.inputs.openaiUrl.value,
        openaiKey: dom.inputs.openaiKey.value,
        openaiModel: aiFinalModel,
        geminiKey: dom.inputs.geminiKey.value,
        geminiModel: dom.inputs.geminiModel.value,
        targetLanguage: dom.inputs.targetLang.value,
        promptTemplate: dom.inputs.prompt.value,
        smartPrompt: dom.inputs.smartPrompt.checked
    };

    chrome.storage.sync.set(data, () => {
        showStatus(I18N.get('statusSaved'), 'success');

        setTimeout(() => {
            btn.textContent = I18N.get('saveBtn'); // Restore button text from I18N
            btn.disabled = false;
        }, 500);
    });
}

// Test Connection Logic
async function handleTest() {
    const apiType = dom.inputs.defaultApi.value;
    showStatus(I18N.get('statusTesting'), 'info');

    try {
        if (apiType === 'openai') await testOpenAI();
        else await testGemini();
        showStatus(I18N.get('statusSuccess'), 'success');
    } catch (e) {
        showStatus(I18N.get('statusFail') + ': ' + e.message, 'error');
    }
}

async function testOpenAI() {
    const url = dom.inputs.openaiUrl.value;
    const key = dom.inputs.openaiKey.value;
    const model = dom.inputs.openaiModel.value === 'custom' ? dom.inputs.openaiModelCustom.value : dom.inputs.openaiModel.value;

    if (!url) throw new Error("Missing URL");

    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': key ? `Bearer ${key}` : undefined
        },
        body: JSON.stringify({
            model: model,
            messages: [{ role: 'user', content: 'Hi' }],
            max_tokens: 5
        })
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error?.message || res.statusText);
    }
}

async function testGemini() {
    const key = dom.inputs.geminiKey.value;
    const model = dom.inputs.geminiModel.value;

    if (!key) throw new Error("Missing Gemini Key");

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
    const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts: [{ text: 'Hi' }] }]
        })
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error?.message || res.statusText);
    }
}

function showStatus(message, type) {
    dom.toast.classList.add('show');

    let icon = '';
    if (type === 'success') {
        icon = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
        dom.toast.style.background = 'rgba(16, 185, 129, 0.9)'; // Green
    } else if (type === 'error') {
        icon = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`;
        dom.toast.style.background = 'rgba(239, 68, 68, 0.9)'; // Red
    } else {
        icon = `⚡`;
        dom.toast.style.background = 'rgba(59, 130, 246, 0.9)'; // Blue
    }

    dom.toast.innerHTML = `${icon} ${message}`;

    // Auto hide
    if (window.toastTimeout) clearTimeout(window.toastTimeout);
    window.toastTimeout = setTimeout(() => {
        dom.toast.classList.remove('show');
    }, 3000);
}

document.addEventListener('DOMContentLoaded', init);
