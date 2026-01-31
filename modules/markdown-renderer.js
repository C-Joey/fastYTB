// Markdown 渲染模块 - 负责将 Markdown 文本转换为 HTML

/**
 * Markdown 渲染器
 */
class MarkdownRenderer {
    /**
     * 渲染 Markdown 文本为 HTML
     * @param {string} text - Markdown 文本
     * @returns {string} HTML 字符串
     */
    static render(text) {
        if (!text) return '';

        return text.trim()
            // 粗体 **text**
            .replace(/\*\*(.*?)\*\*/g, '<strong style="color:var(--apple-text); font-weight:600;">$1</strong>')

            // 三级标题 ### text
            .replace(/^### (.*$)/gim, '<h3 style="margin:20px 0 10px 0; font-size:18px; font-weight:700; color:var(--apple-text);">$1</h3>')

            // 二级标题 ## text
            .replace(/^## (.*$)/gim, '<h2 style="margin:24px 0 12px 0; font-size:20px; font-weight:700; color:var(--apple-text);">$1</h2>')

            // 一级标题 # text
            .replace(/^# (.*$)/gim, '<h1 style="margin:28px 0 14px 0; font-size:22px; font-weight:700; color:var(--apple-text);">$1</h1>')

            // 有序列表 1. text
            .replace(/^(\d+)\.\s+(.*$)/gim, '<div style="margin:8px 0; display:flex;"><span style="color:var(--apple-blue); font-weight:600; margin-right:10px; min-width:20px;">$1.</span><span style="flex:1;">$2</span></div>')

            // 无序列表 - text 或 * text
            .replace(/^[-*]\s+(.*$)/gim, '<div style="margin:6px 0 6px 12px; display:flex; align-items:flex-start;"><span style="color:var(--apple-blue); margin-right:10px;">•</span><span style="flex:1;">$1</span></div>')

            // 代码块 `code`
            .replace(/`([^`]+)`/g, '<code style="background:rgba(0,0,0,0.05); padding:2px 6px; border-radius:4px; font-family:monospace; font-size:0.9em;">$1</code>')

            // 换行
            .replace(/\n/g, '<br>');
    }

    /**
     * 渲染并包装在容器中
     * @param {string} text - Markdown 文本
     * @returns {string} 包装后的 HTML
     */
    static renderWrapped(text) {
        const rendered = this.render(text);
        return `<div class="apple-markdown-rendered">${rendered}</div>`;
    }

    /**
     * 清理 HTML 标签（用于纯文本提取）
     * @param {string} html - HTML 字符串
     * @returns {string} 纯文本
     */
    static stripHTML(html) {
        const div = document.createElement('div');
        div.innerHTML = html;
        return div.textContent || div.innerText || '';
    }

    /**
     * 截断文本到指定长度
     * @param {string} text - 文本
     * @param {number} maxLength - 最大长度
     * @param {string} suffix - 后缀（默认 '...'）
     * @returns {string} 截断后的文本
     */
    static truncate(text, maxLength, suffix = '...') {
        if (!text || text.length <= maxLength) return text;
        return text.substring(0, maxLength - suffix.length) + suffix;
    }

    /**
     * 高亮关键词
     * @param {string} text - 文本
     * @param {string[]} keywords - 关键词数组
     * @returns {string} 高亮后的 HTML
     */
    static highlight(text, keywords) {
        if (!keywords || keywords.length === 0) return text;

        let result = text;
        keywords.forEach(keyword => {
            const regex = new RegExp(`(${keyword})`, 'gi');
            result = result.replace(regex, '<mark style="background:#ffeb3b; padding:2px 4px; border-radius:2px;">$1</mark>');
        });

        return result;
    }
}

// 导出
window.MarkdownRenderer = MarkdownRenderer;
