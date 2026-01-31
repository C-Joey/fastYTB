// AI 分析模块 - 负责所有 AI 相关的逻辑
// 支持 OpenAI、Gemini 等多个 AI 提供商

/**
 * AI 分析器类
 */
class AIAnalyzer {
    constructor() {
        this.settings = null;
        this.isAnalyzing = false;
    }

    /**
     * 初始化 - 加载设置
     */
    async init() {
        this.settings = await chrome.storage.sync.get({
            defaultApi: 'openai',
            openaiUrl: 'https://api.openai.com/v1/chat/completions',
            openaiKey: '',
            openaiModel: 'gpt-4o-mini',
            geminiKey: '',
            geminiModel: 'gemini-2.0-flash-exp',
            openaiProvider: 'openai',
            promptTemplate: '',
            smartPrompt: false,
            targetLanguage: 'zh_CN'
        });

        // 更新全局语言设置
        if (typeof I18N !== 'undefined') {
            I18N.currentLocale = this.settings.targetLanguage || 'zh_CN';
        }

        return this.settings;
    }

    /**
     * 构建提示词
     * @param {string} title - 视频标题
     * @param {boolean} useSmartPrompt - 是否使用智能提示词
     * @returns {string} 最终的提示词
     */
    buildPrompt(title, useSmartPrompt = false) {
        const langName = I18N.get('langName');

        // 使用简洁的结构化提示词
        const structuredPrompt = `Analyze the video transcript and provide a structured summary in JSON format.

IMPORTANT: Return ONLY valid JSON, no markdown code blocks, no extra text.

Required JSON structure:
{
    "compress": "One-line summary (max 20 words)",
    "contents": "Detailed analysis in Markdown format with:\n## Overview\n[Brief introduction]\n\n### Key Points\n- Point 1\n- Point 2\n- Point 3\n\n## Summary\n[Conclusion]",
    "keywords": "keyword1, keyword2, keyword3, keyword4, keyword5"
}

Guidelines:
- Write in ${langName}
- Keep contents under 150 words
- Use simple Markdown (##, ###, -, **)
- No code blocks in contents
- Keywords should be comma-separated`;

        return structuredPrompt;
    }

    /**
     * 分析视频内容
     * @param {string} title - 视频标题
     * @param {string} subtitles - 字幕内容
     * @returns {Promise<string>} AI 分析结果
     */
    async analyze(title, subtitles) {
        if (this.isAnalyzing) {
            throw new Error('分析正在进行中，请稍候...');
        }

        this.isAnalyzing = true;

        try {
            // 确保设置已加载
            if (!this.settings) {
                await this.init();
            }

            // 截取字幕（避免超过 token 限制）
            const subCut = subtitles.substring(0, 18000);

            // 构建提示词
            const prompt = this.buildPrompt(title, this.settings.smartPrompt);

            // 构建完整内容
            const content = `Title: ${title}\n\nSubtitles:\n${subCut}\n\nInstruction: ${prompt}`;

            console.log('[AIAnalyzer] 开始分析，使用 API:', this.settings.defaultApi);

            // 根据选择的 API 进行分析
            let result;
            if (this.settings.defaultApi === 'openai') {
                result = await this.analyzeWithOpenAI(content);
            } else if (this.settings.defaultApi === 'gemini') {
                result = await this.analyzeWithGemini(content);
            } else {
                throw new Error(`不支持的 API: ${this.settings.defaultApi}`);
            }

            console.log('[AIAnalyzer] ✓ 分析完成');
            return result;

        } catch (error) {
            console.error('[AIAnalyzer] ✗ 分析失败:', error);
            throw error;
        } finally {
            this.isAnalyzing = false;
        }
    }

    /**
     * 使用 OpenAI API 分析
     * @private
     */
    async analyzeWithOpenAI(content) {
        console.log('[AIAnalyzer] 调用 OpenAI API...');

        const response = await fetch(this.settings.openaiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${this.settings.openaiKey}`
            },
            body: JSON.stringify({
                model: this.settings.openaiModel,
                messages: [
                    { role: 'user', content: content }
                ],
                temperature: 0.7,
                max_tokens: 2000
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`OpenAI API 错误 (${response.status}): ${errorText}`);
        }

        const data = await response.json();

        if (!data.choices || !data.choices[0] || !data.choices[0].message) {
            throw new Error('OpenAI 返回数据格式错误');
        }

        return data.choices[0].message.content;
    }

    /**
     * 使用 Gemini API 分析
     * @private
     */
    async analyzeWithGemini(content) {
        console.log('[AIAnalyzer] 调用 Gemini API...');

        const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.settings.geminiModel}:generateContent?key=${this.settings.geminiKey}`;

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [
                    {
                        parts: [
                            { text: content }
                        ]
                    }
                ],
                generationConfig: {
                    temperature: 0.7,
                    maxOutputTokens: 2000
                }
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Gemini API 错误 (${response.status}): ${errorText}`);
        }

        const data = await response.json();

        if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
            throw new Error('Gemini 返回数据格式错误');
        }

        return data.candidates[0].content.parts[0].text;
    }

    /**
     * 检查是否正在分析
     */
    getAnalyzingStatus() {
        return this.isAnalyzing;
    }

    /**
     * 重新加载设置
     */
    async reloadSettings() {
        return await this.init();
    }
}

// 导出单例
window.AIAnalyzer = new AIAnalyzer();
