// UI 管理模块 - 负责创建和管理分析面板

/**
 * UI 管理器类
 */
class UIManager {
    constructor() {
        this.panel = null;
        this.elements = {
            analyzeBtn: null,
            resultDiv: null,
            titleDiv: null
        };
    }

    /**
     * 创建分析面板
     */
    async createPanel() {
        const sidebar = document.querySelector('#secondary-inner');
        if (!sidebar || document.getElementById('yt-analyzer-panel')) {
            return false;
        }

        // 加载语言设置
        const settings = await chrome.storage.sync.get({ targetLanguage: 'zh_CN' });
        I18N.currentLocale = settings.targetLanguage || 'zh_CN';

        // 创建面板
        this.panel = document.createElement('div');
        this.panel.id = 'yt-analyzer-panel';
        this.panel.className = 'apple-panel';
        this.panel.innerHTML = this._getPanelHTML();

        // 插入到侧边栏顶部
        sidebar.insertBefore(this.panel, sidebar.firstChild);

        // 缓存元素引用
        this._cacheElements();

        // 绑定事件
        this._bindEvents();

        // 延迟获取视频标题
        setTimeout(() => this._updateVideoTitle(), 1500);

        console.log('[UIManager] ✓ 面板创建成功');
        return true;
    }

    /**
     * 移除分析面板
     */
    removePanel() {
        if (this.panel) {
            this.panel.remove();
            this.panel = null;
            this.elements = {
                analyzeBtn: null,
                resultDiv: null,
                titleDiv: null
            };
            console.log('[UIManager] 面板已移除');
        }
    }

    /**
     * 更新按钮状态
     * @param {string} text - 按钮文本
     * @param {boolean} disabled - 是否禁用
     */
    updateButton(text, disabled = false) {
        if (this.elements.analyzeBtn) {
            this.elements.analyzeBtn.textContent = text;
            this.elements.analyzeBtn.disabled = disabled;
        }
    }

    /**
     * 显示加载状态
     * @param {string} message - 加载消息
     */
    showLoading(message) {
        if (this.elements.resultDiv) {
            this.elements.resultDiv.innerHTML = `<div class="apple-loading">${message}</div>`;
        }
        this._expandPanel();
    }

    /**
     * 显示结果
     * @param {string} content - HTML 内容
     */
    showResult(content) {
        if (this.elements.resultDiv) {
            this.elements.resultDiv.className = 'ai-result-content';
            this.elements.resultDiv.innerHTML = content;
        }

        // 添加紧凑模式
        const aiSection = this.panel?.querySelector('.ai-section');
        if (aiSection) {
            aiSection.classList.add('compact-mode');
        }

        // 更新按钮
        this.updateButton(I18N.get('reanalyze'));
    }

    /**
     * 显示错误
     * @param {string} message - 错误消息
     */
    showError(message) {
        if (this.elements.resultDiv) {
            this.elements.resultDiv.innerHTML = `
                <div style="color:#ff3b30; padding:15px; font-size:13px;">
                    🚫 ${message}
                </div>
            `;
        }
        this.updateButton(I18N.get('retry'));
    }

    /**
     * 展开面板
     * @private
     */
    _expandPanel() {
        if (this.panel && !this.panel.classList.contains('is-expanded')) {
            this.panel.classList.add('is-expanded');
        }
    }

    /**
     * 获取面板 HTML
     * @private
     */
    _getPanelHTML() {
        return `
            <div class="apple-card">
                <div class="apple-card-header" onclick="this.parentElement.parentElement.classList.toggle('is-expanded')">
                    <div class="header-main">
                        <img src="${chrome.runtime.getURL('icons/icon48.png')}" class="brand-logo" alt="fastYTB">
                        <h2>fastYTB</h2>
                    </div>
                    <div class="header-action"><span class="chevron"></span></div>
                </div>
                
                <div class="apple-card-body">
                    <div class="section-divider"></div>
                    
                    <!-- 视频标题 -->
                    <div class="data-group">
                        <div class="data-item">
                            <span class="data-label">${I18N.get('currentTopic')}</span>
                            <div id="video-title-text" class="data-value">${I18N.get('connecting')}</div>
                        </div>
                    </div>

                    <!-- 视频简介 -->
                    <div class="data-group">
                        <div class="data-item">
                            <span class="data-label">📝 视频简介</span>
                            <div id="video-description-text" class="data-value" style="max-height: 150px; overflow-y: auto; font-size: 12px; line-height: 1.6; color: #666;">
                                ${I18N.get('connecting')}
                            </div>
                        </div>
                    </div>

                    <!-- AI 分析区域 -->
                    <div class="ai-section">
                        <div class="ai-header">
                            <span class="ai-badge">ADVANCED AI</span>
                            <button id="analyze-btn" class="apple-button-primary">${I18N.get('startAnalyze')}</button>
                        </div>
                        <div id="analysis-result" class="ai-result-placeholder">${I18N.get('placeholder')}</div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * 缓存元素引用
     * @private
     */
    _cacheElements() {
        this.elements.analyzeBtn = document.getElementById('analyze-btn');
        this.elements.resultDiv = document.getElementById('analysis-result');
        this.elements.titleDiv = document.getElementById('video-title-text');
    }

    /**
     * 绑定事件
     * @private
     */
    _bindEvents() {
        // 分析按钮点击事件将在 content.js 中绑定
        // 这里只负责 UI 的创建
    }

    /**
     * 更新视频信息（标题、简介）
     * @private
     */
    async _updateVideoTitle() {
        // 更新标题
        setTimeout(() => {
            if (!this.elements.titleDiv) return;

            const title = document.querySelector('h1.ytd-watch-metadata yt-formatted-string')?.textContent
                || document.title;

            this.elements.titleDiv.textContent = title;
        }, 1500);

        // 更新简介
        setTimeout(() => {
            const descDiv = document.getElementById('video-description-text');
            if (!descDiv) return;

            const descEl = document.querySelector('ytd-text-inline-expander#description-inline-expander yt-attributed-string');
            const description = descEl ? descEl.textContent : '暂无简介';

            descDiv.textContent = description;
        }, 2000);
    }

    /**
     * 获取当前视频标题
     */
    getVideoTitle() {
        return this.elements.titleDiv?.textContent || '';
    }

    /**
     * 检查面板是否存在
     */
    exists() {
        return this.panel !== null && document.getElementById('yt-analyzer-panel') !== null;
    }
}

// 导出单例
window.UIManager = new UIManager();
