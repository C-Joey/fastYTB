const providers = {
  openai: {
    url: 'https://api.openai.com/v1/chat/completions',
    models: ['gpt-4o-mini', 'gpt-4o', 'gpt-4-turbo', 'gpt-3.5-turbo']
  },
  kimi: {
    url: 'https://api.moonshot.cn/v1/chat/completions',
    models: ['moonshot-v1-8k', 'moonshot-v1-32k', 'moonshot-v1-128k', 'moonshot-v1-auto']
  },
  // ... (same providers) ...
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

// DOM Elements
const dom = {
  tabs: document.querySelectorAll('.tab-btn'),
  contents: document.querySelectorAll('.tab-content'),

  inputs: {
    defaultApi: document.getElementById('default-api'),

    // OpenAI Section
    openaiProvider: document.getElementById('openai-provider'),
    openaiUrl: document.getElementById('openai-url'),
    openaiKey: document.getElementById('openai-key'),
    openaiModel: document.getElementById('openai-model'),
    openaiModelCustom: document.getElementById('openai-model-custom'),

    // Gemini Section
    geminiKey: document.getElementById('gemini-key'),
    geminiModel: document.getElementById('gemini-model'),
    geminiModelCustom: document.getElementById('gemini-model-custom'),

    // Others
    promptTemplate: document.getElementById('prompt-template'),
    smartPrompt: document.getElementById('smart-prompt')
  },

  saveBtn: document.getElementById('save-btn'),
  testBtn: document.getElementById('test-btn'),
  status: document.getElementById('status')
};

function init() {
  loadSettings();
  setupEventListeners();
  setupTabs();
  setupPasswordToggles();
}

function setupPasswordToggles() {
  document.querySelectorAll('.toggle-password-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.parentElement.querySelector('input');
      const icon = btn.querySelector('svg');

      if (input.type === 'password') {
        input.type = 'text';
        icon.innerHTML = '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line>';
      } else {
        input.type = 'password';
        icon.innerHTML = '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>';
      }
    });
  });
}



async function loadSettings() {
  const settings = await chrome.storage.sync.get({
    openaiUrl: 'https://api.openai.com/v1/chat/completions',
    openaiKey: '',
    openaiModel: 'gpt-4o-mini',
    geminiKey: '',
    geminiModel: 'gemini-2.0-flash-exp',
    defaultApi: 'openai',
    openaiProvider: 'openai',
    promptTemplate: '',
    smartPrompt: false,
    targetLanguage: 'zh_CN'
  });

  // Init I18N
  I18N.currentLocale = settings.targetLanguage || 'zh_CN';
  I18N.applyToPage();

  // OpenAI Provider Init
  let provType = settings.openaiProvider || 'openai';
  // Fallback if not saved
  if (!settings.openaiProvider && settings.openaiUrl) {
    if (settings.openaiUrl.includes('moonshot')) provType = 'kimi';
    else if (settings.openaiUrl.includes('deepseek')) provType = 'deepseek';
    else if (settings.openaiUrl.includes('localhost')) provType = 'ollama';
  }

  dom.inputs.openaiProvider.value = provType;
  dom.inputs.openaiUrl.value = settings.openaiUrl;
  dom.inputs.openaiKey.value = settings.openaiKey;

  // Populate OpenAI Models
  const config = providers[provType] || providers.custom;
  updateModelOptions(dom.inputs.openaiModel, dom.inputs.openaiModelCustom, config.models);

  // Set OpenAI Model Value
  if (config.models.includes(settings.openaiModel)) {
    dom.inputs.openaiModel.value = settings.openaiModel;
    dom.inputs.openaiModelCustom.style.display = 'none';
  } else {
    dom.inputs.openaiModel.value = 'custom';
    dom.inputs.openaiModelCustom.style.display = 'block';
    dom.inputs.openaiModelCustom.value = settings.openaiModel;
  }

  // Gemini Settings
  dom.inputs.geminiKey.value = settings.geminiKey;
  // Handle Gemini Models (simple preset check)
  const geminiPresets = Array.from(dom.inputs.geminiModel.options).map(o => o.value).filter(v => v !== 'custom');
  if (geminiPresets.includes(settings.geminiModel)) {
    dom.inputs.geminiModel.value = settings.geminiModel;
    dom.inputs.geminiModelCustom.style.display = 'none';
  } else {
    dom.inputs.geminiModel.value = 'custom';
    dom.inputs.geminiModelCustom.style.display = 'block';
    dom.inputs.geminiModelCustom.value = settings.geminiModel;
  }

  // Other Settings
  dom.inputs.defaultApi.value = settings.defaultApi;
  dom.inputs.smartPrompt.checked = settings.smartPrompt;
  dom.inputs.promptTemplate.value = settings.promptTemplate;

  updateSmartModeUI();

  // Activate correct tab based on default API
  if (settings.defaultApi === 'openai') {
    switchTab('openai');
  } else {
    switchTab('gemini');
  }
}

function updateModelOptions(selectEl, customInputEl, models) {
  selectEl.innerHTML = '';

  models.forEach(m => {
    const opt = document.createElement('option');
    opt.value = m;
    opt.textContent = m;
    selectEl.appendChild(opt);
  });

  const customOpt = document.createElement('option');
  customOpt.value = 'custom';
  customOpt.textContent = I18N.get('customModel') || 'Custom...';
  selectEl.appendChild(customOpt);
}

function setupEventListeners() {
  // Provider Change Logic
  dom.inputs.openaiProvider.addEventListener('change', (e) => {
    const type = e.target.value;
    const config = providers[type];

    if (type !== 'custom') {
      dom.inputs.openaiUrl.value = config.url;
      updateModelOptions(dom.inputs.openaiModel, dom.inputs.openaiModelCustom, config.models);

      // Auto select first
      if (config.models.length > 0) {
        dom.inputs.openaiModel.value = config.models[0];
        dom.inputs.openaiModelCustom.style.display = 'none';
      }

      // Hint text
      if (type === 'ollama') {
        dom.inputs.openaiKey.placeholder = "Ollama typically needs no key";
      } else {
        dom.inputs.openaiKey.placeholder = "sk-....";
      }
    } else {
      // Custom: Clear models to force custom input? Or keep last?
      // Let's clear presets to clean up UI
      updateModelOptions(dom.inputs.openaiModel, dom.inputs.openaiModelCustom, []);
      dom.inputs.openaiModel.value = 'custom';
      dom.inputs.openaiModelCustom.style.display = 'block';
    }
  });

  // Model Select Logic (OpenAI)
  dom.inputs.openaiModel.addEventListener('change', () => {
    if (dom.inputs.openaiModel.value === 'custom') {
      dom.inputs.openaiModelCustom.style.display = 'block';
      dom.inputs.openaiModelCustom.focus();
    } else {
      dom.inputs.openaiModelCustom.style.display = 'none';
    }
  });

  // Model Select Logic (Gemini)
  dom.inputs.geminiModel.addEventListener('change', () => {
    if (dom.inputs.geminiModel.value === 'custom') {
      dom.inputs.geminiModelCustom.style.display = 'block';
      dom.inputs.geminiModelCustom.focus();
    } else {
      dom.inputs.geminiModelCustom.style.display = 'none';
    }
  });

  // Smart Prompt Toggle
  dom.inputs.smartPrompt.addEventListener('change', updateSmartModeUI);

  // Buttons
  dom.saveBtn.addEventListener('click', saveSettings);
  dom.testBtn.addEventListener('click', handleTest);
}

function updateSmartModeUI() {
  const isSmart = dom.inputs.smartPrompt.checked;
  const ta = dom.inputs.promptTemplate;

  if (isSmart) {
    ta.disabled = true;
    ta.style.opacity = '0.7';
    ta.value = I18N.currentLocale === 'zh_CN' ?
      "🤖 智能模式已启用：系统将根据视频标题自动选择最佳摘要结构。" :
      "🤖 Smart Mode Enabled: System will auto-select structure.";
  } else {
    ta.disabled = false;
    ta.style.opacity = '1';
    if (ta.value.startsWith('🤖')) {
      // Try to revert to saved if we have it in memory, else clear or leave
      // Simpler: fetch from storage again solely for this field
      chrome.storage.sync.get(['promptTemplate'], (res) => {
        ta.value = res.promptTemplate || '';
      });
    }
  }
}

async function saveSettings() {
  const settings = {
    openaiUrl: dom.inputs.openaiUrl.value,
    openaiKey: dom.inputs.openaiKey.value,
    openaiModel: dom.inputs.openaiModel.value === 'custom' ? dom.inputs.openaiModelCustom.value : dom.inputs.openaiModel.value,

    geminiKey: dom.inputs.geminiKey.value,
    geminiModel: dom.inputs.geminiModel.value === 'custom' ? dom.inputs.geminiModelCustom.value : dom.inputs.geminiModel.value,

    defaultApi: dom.inputs.defaultApi.value,
    openaiProvider: dom.inputs.openaiProvider.value,
    promptTemplate: dom.inputs.promptTemplate.value,
    smartPrompt: dom.inputs.smartPrompt.checked
  };

  await chrome.storage.sync.set(settings);
  showStatus(I18N.get('statusSaved'), 'success');
}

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

function showStatus(msg, type) {
  dom.status.textContent = msg;
  dom.status.className = `status ${type} show`;
  setTimeout(() => dom.status.classList.remove('show'), 3000);
}

// ... Test Functions (Keep or reimplement clearly) ...
async function testOpenAI() {
  const url = dom.inputs.openaiUrl.value;
  const key = dom.inputs.openaiKey.value;
  const model = dom.inputs.openaiModel.value === 'custom' ? dom.inputs.openaiModelCustom.value : dom.inputs.openaiModel.value;

  if (!url) throw new Error("Missing URL");
  // key is optional for ollama, mandatory for others usually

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
  const model = dom.inputs.geminiModel.value === 'custom' ? dom.inputs.geminiModelCustom.value : dom.inputs.geminiModel.value;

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

function setupTabs() {
  dom.tabs.forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
}

function switchTab(tabName) {
  dom.tabs.forEach(b => {
    if (b.dataset.tab === tabName) b.classList.add('active');
    else b.classList.remove('active');
  });
  dom.contents.forEach(c => c.classList.remove('active'));
  document.getElementById(`${tabName}-tab`).classList.add('active');
}

// Initialize
document.addEventListener('DOMContentLoaded', init);
