// YouTube 视频分析器 - 重构版 v3.0
// 主入口文件 - 协调各个模块

/**
 * 主应用类
 */
class YouTubeAnalyzer {
    constructor() {
        this.isAnalyzing = false;
    }

    /**
     * 初始化应用
     */
    init() {
        if (!window.location.href.includes('youtube.com/watch')) {
            return;
        }

        console.log('[YouTubeAnalyzer] 初始化...');

        // 监听 YouTube SPA 导航事件
        window.addEventListener('yt-navigate-finish', () => this.handlePageChange());

        // 初始启动
        this.handlePageChange();

        // 兜底：定期检查侧边栏
        setInterval(() => this.ensurePanelExists(), 3000);
    }

    /**
     * 处理页面变化
     */
    handlePageChange() {
        if (!window.location.href.includes('youtube.com/watch')) {
            this.cleanup();
            return;
        }

        // 移除旧面板，创建新面板
        this.cleanup();
        this.createPanel();
    }

    /**
     * 确保面板存在
     */
    ensurePanelExists() {
        const sidebar = document.querySelector('#secondary-inner');
        if (sidebar && !window.UIManager.exists()) {
            this.createPanel();
        }
    }

    /**
     * 创建分析面板
     */
    async createPanel() {
        try {
            const created = await window.UIManager.createPanel();

            if (created) {
                // 绑定分析按钮事件
                const analyzeBtn = document.getElementById('analyze-btn');
                if (analyzeBtn) {
                    analyzeBtn.addEventListener('click', () => this.analyze());
                }
            }
        } catch (error) {
            console.error('[YouTubeAnalyzer] 创建面板失败:', error);
        }
    }

    /**
     * 清理资源
     */
    cleanup() {
        window.UIManager.removePanel();
    }

    /**
     * 执行分析
     */
    async analyze() {
        if (this.isAnalyzing) {
            console.warn('[YouTubeAnalyzer] 分析正在进行中...');
            return;
        }

        this.isAnalyzing = true;

        try {
            // 1. 初始化 AI 分析器
            await window.AIAnalyzer.init();

            // 2. 更新 UI 状态
            window.UIManager.updateButton(I18N.get('connecting'), true);
            window.UIManager.showLoading(I18N.get('loadingSubtitles'));

            // 3. 获取字幕
            console.log('[YouTubeAnalyzer] 开始获取字幕...');
            const subtitles = await this.getSubtitles();

            if (!subtitles || subtitles.length < 50) {
                throw ErrorHandler.createError(
                    ErrorHandler.ErrorTypes.SUBTITLE_TOO_SHORT,
                    '字幕未找到或内容太短'
                );
            }

            console.log(`[YouTubeAnalyzer] ✓ 字幕获取成功 (${subtitles.length} 字符)`);

            // 4. 更新状态
            window.UIManager.updateButton(I18N.get('waiting'), true);

            // 5. 获取视频标题
            const title = window.UIManager.getVideoTitle();

            // 6. 调用 AI 分析
            console.log('[YouTubeAnalyzer] 开始 AI 分析...');
            const result = await window.AIAnalyzer.analyze(title, subtitles);

            // 7. 解析 JSON 响应
            let parsedResult;
            try {
                console.log('[YouTubeAnalyzer] 原始响应:', result.substring(0, 200));

                // 清理响应文本
                let cleanedResult = result.trim();

                // 移除可能的 markdown 代码块标记
                cleanedResult = cleanedResult.replace(/```json\s*/g, '').replace(/```\s*/g, '');

                // 提取 JSON 对象
                const jsonMatch = cleanedResult.match(/\{[\s\S]*\}/);

                if (jsonMatch) {
                    let jsonStr = jsonMatch[0];

                    // 修复常见的 JSON 格式问题
                    jsonStr = jsonStr
                        .replace(/,\s*}/g, '}')  // 移除尾随逗号
                        .replace(/,\s*]/g, ']')  // 移除数组尾随逗号
                        .replace(/\n/g, ' ')      // 移除换行符
                        .replace(/\r/g, '')       // 移除回车符
                        .replace(/\t/g, ' ');     // 替换制表符

                    parsedResult = JSON.parse(jsonStr);
                    console.log('[YouTubeAnalyzer] ✓ 成功解析 JSON 响应');
                } else {
                    console.warn('[YouTubeAnalyzer] 未找到 JSON 结构');
                    parsedResult = null;
                }
            } catch (e) {
                console.error('[YouTubeAnalyzer] JSON 解析失败:', e);
                console.log('[YouTubeAnalyzer] 将使用原始文本格式');
                parsedResult = null;
            }

            // 8. 渲染结果
            let renderedHTML;
            if (parsedResult && parsedResult.contents) {
                // 使用结构化格式显示
                renderedHTML = `
                    <div class="ai-result-container">
                        ${parsedResult.compress ? `
                            <div class="result-highlight">
                                <div class="highlight-icon">💡</div>
                                <div class="highlight-text">${this.escapeHtml(parsedResult.compress)}</div>
                            </div>
                        ` : ''}
                        
                        <div class="result-content">
                            ${window.MarkdownRenderer.render(parsedResult.contents)}
                        </div>
                        
                        ${parsedResult.keywords ? `
                            <div class="result-footer">
                                <div class="keywords-label">🏷️ 关键词</div>
                                <div class="keywords-tags">
                                    ${parsedResult.keywords.split(',').map(k =>
                    `<span class="keyword-tag">${this.escapeHtml(k.trim())}</span>`
                ).join('')}
                                </div>
                            </div>
                        ` : ''}
                        
                        ${parsedResult.outline ? `
                            <div class="result-actions">
                                <button class="action-btn copy-btn" onclick="navigator.clipboard.writeText(\`${this.escapeForJs(parsedResult.outline)}\`).then(() => alert('已复制到剪贴板'))">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                                    </svg>
                                    复制摘要
                                </button>
                            </div>
                        ` : ''}
                    </div>
                `;
            } else {
                // 使用原始格式显示
                renderedHTML = window.MarkdownRenderer.renderWrapped(result);
            }

            window.UIManager.showResult(renderedHTML);

            console.log('[YouTubeAnalyzer] ✓ 分析完成');

        } catch (error) {
            // 统一错误处理
            ErrorHandler.log('YouTubeAnalyzer', '分析', error);
            const errorMessage = ErrorHandler.handle(error, '视频分析');
            window.UIManager.showError(errorMessage);

        } finally {
            this.isAnalyzing = false;
            window.UIManager.updateButton(I18N.get('startAnalyze'), false);
        }
    }

    /**
     * 获取字幕
     */
    async getSubtitles() {
        try {
            console.log('[YouTubeAnalyzer] 调用字幕获取模块...');

            // 检查模块是否加载
            if (typeof window.fetchYouTubeSubtitles !== 'function') {
                throw ErrorHandler.createError(
                    ErrorHandler.ErrorTypes.CONFIG_ERROR,
                    '字幕获取模块未加载'
                );
            }

            // 调用字幕获取模块
            const subtitles = await window.fetchYouTubeSubtitles();

            if (!subtitles) {
                throw ErrorHandler.createError(
                    ErrorHandler.ErrorTypes.SUBTITLE_NOT_FOUND,
                    '未找到字幕'
                );
            }

            return subtitles;

        } catch (error) {
            console.error('[YouTubeAnalyzer] 字幕获取失败:', error);
            throw error;
        }
    }

    /**
     * HTML 转义
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * JavaScript 字符串转义
     */
    escapeForJs(text) {
        return text
            .replace(/\\/g, '\\\\')
            .replace(/`/g, '\\`')
            .replace(/\$/g, '\\$')
            .replace(/\n/g, '\\n')
            .replace(/\r/g, '\\r');
    }
}

// 创建并启动应用
const app = new YouTubeAnalyzer();
app.init();
