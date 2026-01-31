// 后台服务脚本

// 监听插件安装
chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === 'install') {
        console.log('fastYTB 已安装');

        // 设置默认配置
        chrome.storage.sync.set({
            openaiUrl: 'https://api.openai.com/v1/chat/completions',
            openaiKey: '',
            openaiModel: 'gpt-4o-mini',
            geminiKey: '',
            geminiModel: 'gemini-2.0-flash-exp',
            defaultApi: 'openai',
            promptTemplate: `请分析这个YouTube视频的内容，包括：
1. 视频主题和核心观点
2. 关键要点总结（3-5点）
3. 目标受众
4. 视频质量评价

请用简洁清晰的中文回答。`
        });
    } else if (details.reason === 'update') {
        console.log('fastYTB 已更新到版本', chrome.runtime.getManifest().version);
    }
});

// 监听来自content script的消息 - CORS Proxy
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log('[Background] Received message:', request.action);

    if (request.action === 'fetchSubtitles') {
        // 代理字幕请求,绕过 CORS 和广告拦截器
        console.log('[Background] Proxying subtitle fetch:', request.url);

        // 构造合适的请求头，模拟浏览器行为
        const headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
            'Accept': '*/*',
            'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
            'Referer': 'https://www.youtube.com/',
            'Origin': 'https://www.youtube.com',
            ...(request.headers || {})
        };

        fetch(request.url, {
            method: request.method || 'GET',
            headers: headers,
            body: request.body || undefined,
            credentials: 'omit'
        })
            .then(response => {
                console.log(`[Background] Response: ${response.status} ${response.statusText}`);
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }
                return response.text();
            })
            .then(text => {
                console.log(`[Background] ✓ Received ${text.length} bytes. Preview:`, text.substring(0, 200));
                console.log('[Background] Sending success response to content script');
                sendResponse({ success: true, data: text });
            })
            .catch(error => {
                console.error('[Background] ✗ Fetch error:', error);
                console.log('[Background] Sending error response to content script');
                sendResponse({ success: false, error: error.message });
            });

        return true; // 保持消息通道开启（异步响应）
    }

    if (request.action === 'analyze') {
        console.log('[Background] 收到分析请求', request);
    }

    return true;
});
