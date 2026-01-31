// 错误处理模块 - 统一的错误处理和用户提示

/**
 * 错误处理器
 */
class ErrorHandler {
    /**
     * 错误类型枚举
     */
    static ErrorTypes = {
        SUBTITLE_NOT_FOUND: 'subtitle_not_found',
        SUBTITLE_TOO_SHORT: 'subtitle_too_short',
        API_ERROR: 'api_error',
        NETWORK_ERROR: 'network_error',
        CONFIG_ERROR: 'config_error',
        UNKNOWN_ERROR: 'unknown_error'
    };

    /**
     * 处理错误并返回用户友好的消息
     * @param {Error} error - 错误对象
     * @param {string} context - 错误上下文
     * @returns {string} 用户友好的错误消息
     */
    static handle(error, context = '') {
        console.error(`[ErrorHandler] ${context}:`, error);

        // 根据错误类型返回不同的消息
        const errorType = this._classifyError(error);
        const message = this._getErrorMessage(errorType, error);

        return message;
    }

    /**
     * 分类错误
     * @private
     */
    static _classifyError(error) {
        const message = error.message?.toLowerCase() || '';

        if (message.includes('subtitle') && message.includes('not found')) {
            return this.ErrorTypes.SUBTITLE_NOT_FOUND;
        }

        if (message.includes('too short')) {
            return this.ErrorTypes.SUBTITLE_TOO_SHORT;
        }

        if (message.includes('api') || message.includes('401') || message.includes('403')) {
            return this.ErrorTypes.API_ERROR;
        }

        if (message.includes('network') || message.includes('fetch')) {
            return this.ErrorTypes.NETWORK_ERROR;
        }

        if (message.includes('config') || message.includes('key')) {
            return this.ErrorTypes.CONFIG_ERROR;
        }

        return this.ErrorTypes.UNKNOWN_ERROR;
    }

    /**
     * 获取错误消息
     * @private
     */
    static _getErrorMessage(errorType, error) {
        const messages = {
            [this.ErrorTypes.SUBTITLE_NOT_FOUND]:
                '❌ 未找到字幕\n\n这个视频可能没有字幕，或者字幕未加载完成。请确认：\n• 视频是否有字幕（CC 按钮）\n• 刷新页面后重试',

            [this.ErrorTypes.SUBTITLE_TOO_SHORT]:
                '⚠️ 字幕内容太短\n\n字幕内容不足以进行分析。可能原因：\n• 视频太短\n• 字幕不完整\n• 请尝试其他视频',

            [this.ErrorTypes.API_ERROR]:
                '🔑 API 配置错误\n\n请检查：\n• API Key 是否正确\n• API 额度是否充足\n• 网络连接是否正常\n\n前往设置页面检查配置',

            [this.ErrorTypes.NETWORK_ERROR]:
                '🌐 网络错误\n\n无法连接到 AI 服务。请检查：\n• 网络连接是否正常\n• 是否需要代理\n• 稍后重试',

            [this.ErrorTypes.CONFIG_ERROR]:
                '⚙️ 配置错误\n\n请前往设置页面检查：\n• API Key 是否已填写\n• API 地址是否正确\n• 模型名称是否正确',

            [this.ErrorTypes.UNKNOWN_ERROR]:
                `❓ 未知错误\n\n${error.message || '发生了未知错误'}\n\n请刷新页面后重试，或联系开发者`
        };

        return messages[errorType] || messages[this.ErrorTypes.UNKNOWN_ERROR];
    }

    /**
     * 显示错误通知（使用 Chrome 通知 API）
     * @param {string} title - 通知标题
     * @param {string} message - 通知消息
     */
    static notify(title, message) {
        if (chrome.notifications) {
            chrome.notifications.create({
                type: 'basic',
                iconUrl: 'icons/icon48.png',
                title: title,
                message: message,
                priority: 2
            });
        }
    }

    /**
     * 记录错误到控制台（带格式）
     * @param {string} component - 组件名称
     * @param {string} action - 操作名称
     * @param {Error} error - 错误对象
     */
    static log(component, action, error) {
        console.group(`❌ [${component}] ${action} 失败`);
        console.error('错误信息:', error.message);
        console.error('错误堆栈:', error.stack);
        console.groupEnd();
    }

    /**
     * 创建自定义错误
     * @param {string} type - 错误类型
     * @param {string} message - 错误消息
     * @returns {Error} 错误对象
     */
    static createError(type, message) {
        const error = new Error(message);
        error.type = type;
        return error;
    }
}

// 导出
window.ErrorHandler = ErrorHandler;
