// YouTube 字幕获取模块 - 重构版
// 采用最简单可靠的方法

/**
 * 主函数：获取 YouTube 视频字幕
 * @returns {Promise<string|null>} 字幕文本或 null
 */
async function fetchYouTubeSubtitles() {
    try {
        const videoId = getVideoId();
        if (!videoId) {
            console.error('[SubtitleFetcher] No video ID found');
            return null;
        }

        console.log(`[SubtitleFetcher] Fetching subtitles for video: ${videoId}`);

        // 方法 1: 从 DOM 提取字幕（最可靠）
        console.log('[SubtitleFetcher] 🔍 Method 1: Trying DOM extraction...');
        const domSubtitles = await getSubtitlesFromDOM();
        if (domSubtitles) {
            console.log('[SubtitleFetcher] ✓ DOM extraction successful');
            return domSubtitles;
        }

        // 方法 2: 从页面 ytInitialPlayerResponse 获取（备用）
        console.log('[SubtitleFetcher] 🔍 Method 2: Trying page data extraction...');
        const subtitles = await getSubtitlesFromPageData(videoId);
        if (subtitles) {
            console.log('[SubtitleFetcher] ✓ Page data extraction successful');
            return subtitles;
        }

        console.error('[SubtitleFetcher] All methods failed');
        return null;

    } catch (error) {
        console.error('[SubtitleFetcher] Error:', error);
        return null;
    }
}

/**
 * 获取当前视频 ID
 */
function getVideoId() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('v');
}

/**
 * 方法 1: 从页面数据获取字幕
 */
async function getSubtitlesFromPageData(videoId) {
    try {
        console.log('[SubtitleFetcher] 🔍 Method 1: Trying to get subtitles from page data...');

        // 从页面获取 ytInitialPlayerResponse
        let playerResponse = null;

        // 方法 1: 通过注入脚本访问页面上下文
        console.log('[SubtitleFetcher] Injecting script to access page context...');
        playerResponse = await new Promise((resolve) => {
            // 创建一个唯一的事件名
            const eventName = `ytPlayerResponse_${Date.now()}`;

            // 监听来自注入脚本的消息
            const listener = (event) => {
                if (event.data && event.data.type === eventName) {
                    window.removeEventListener('message', listener);
                    resolve(event.data.playerResponse);
                }
            };
            window.addEventListener('message', listener);

            // 注入脚本到页面上下文
            const script = document.createElement('script');
            script.textContent = `
                (function() {
                    const playerResponse = window.ytInitialPlayerResponse;
                    window.postMessage({
                        type: '${eventName}',
                        playerResponse: playerResponse
                    }, '*');
                })();
            `;
            document.documentElement.appendChild(script);
            script.remove();

            // 超时处理
            setTimeout(() => {
                window.removeEventListener('message', listener);
                resolve(null);
            }, 2000);
        });

        if (!playerResponse) {
            console.warn('[SubtitleFetcher] ✗ No playerResponse found via injection');

            // 方法 2: 从脚本标签中提取（备用方案）
            console.log('[SubtitleFetcher] Trying to extract from script tags...');
            const scripts = document.querySelectorAll('script');
            console.log(`[SubtitleFetcher] Searching in ${scripts.length} script tags...`);

            for (const script of scripts) {
                const content = script.textContent;
                if (content.includes('ytInitialPlayerResponse')) {
                    const match = content.match(/ytInitialPlayerResponse\s*=\s*({.+?});/);
                    if (match) {
                        try {
                            playerResponse = JSON.parse(match[1]);
                            console.log('[SubtitleFetcher] ✓ Found and parsed ytInitialPlayerResponse from script');
                            break;
                        } catch (e) {
                            console.warn('[SubtitleFetcher] Failed to parse JSON from script:', e);
                        }
                    }
                }
            }
        } else {
            console.log('[SubtitleFetcher] ✓ Got playerResponse via injection');
        }

        if (!playerResponse) {
            console.warn('[SubtitleFetcher] ✗ No playerResponse found');
            return null;
        }

        // 获取字幕轨道列表
        console.log('[SubtitleFetcher] Checking for captions...');
        console.log('[SubtitleFetcher] playerResponse.captions:', playerResponse.captions ? 'exists' : 'null');

        const captionTracks = playerResponse.captions?.playerCaptionsTracklistRenderer?.captionTracks;

        if (!captionTracks || captionTracks.length === 0) {
            console.warn('[SubtitleFetcher] ✗ No caption tracks found');
            console.log('[SubtitleFetcher] playerResponse structure:', {
                hasCaptions: !!playerResponse.captions,
                hasRenderer: !!playerResponse.captions?.playerCaptionsTracklistRenderer,
                hasTracks: !!playerResponse.captions?.playerCaptionsTracklistRenderer?.captionTracks
            });
            return null;
        }

        console.log(`[SubtitleFetcher] ✓ Found ${captionTracks.length} caption tracks`);

        // 选择字幕轨道（优先中文，其次英文）
        let selectedTrack = captionTracks.find(t => t.languageCode === 'zh-Hans') ||
            captionTracks.find(t => t.languageCode === 'zh-Hant') ||
            captionTracks.find(t => t.languageCode.startsWith('zh')) ||
            captionTracks.find(t => t.languageCode === 'en') ||
            captionTracks[0];

        console.log(`[SubtitleFetcher] Selected track: ${selectedTrack.languageCode}`);

        // 获取字幕 URL
        let subtitleUrl = selectedTrack.baseUrl;

        // 如果没有 baseUrl，构造一个
        if (!subtitleUrl) {
            subtitleUrl = `https://www.youtube.com/api/timedtext?v=${videoId}&lang=${selectedTrack.languageCode}`;
        }

        console.log(`[SubtitleFetcher] Fetching from: ${subtitleUrl.substring(0, 80)}...`);

        // 直接在 content script 中 fetch（可以使用页面的 cookies）
        const subtitleText = await fetchSubtitleDirect(subtitleUrl);

        if (!subtitleText) {
            console.warn('[SubtitleFetcher] Failed to fetch subtitle content');
            return null;
        }

        // 解析字幕
        const parsed = parseSubtitleXML(subtitleText);
        console.log(`[SubtitleFetcher] ✓ Successfully parsed ${parsed.length} characters`);

        return parsed;

    } catch (error) {
        console.error('[SubtitleFetcher] Error in getSubtitlesFromPageData:', error);
        return null;
    }
}

/**
 * 直接获取字幕内容
 */
async function fetchSubtitleDirect(url) {
    try {
        console.log('[SubtitleFetcher] Fetching subtitle...');
        console.log('[SubtitleFetcher] URL:', url);

        const response = await fetch(url);

        console.log('[SubtitleFetcher] Response status:', response.status, response.statusText);

        if (!response.ok) {
            console.error(`[SubtitleFetcher] HTTP ${response.status}: ${response.statusText}`);
            return null;
        }

        const text = await response.text();
        console.log(`[SubtitleFetcher] ✓ Received ${text.length} bytes`);

        if (text.length === 0) {
            console.warn('[SubtitleFetcher] ⚠️ Response is empty!');
            return null;
        }

        console.log('[SubtitleFetcher] Preview:', text.substring(0, 100));
        return text;

    } catch (error) {
        console.error('[SubtitleFetcher] Fetch error:', error);
        return null;
    }
}

/**
 * 解析字幕 XML 或 JSON
 */
function parseSubtitleXML(text) {
    try {
        // 尝试解析为 JSON（json3 格式）
        if (text.trim().startsWith('{')) {
            const data = JSON.parse(text);
            if (data.events) {
                return data.events
                    .filter(e => e.segs)
                    .map(e => e.segs.map(s => s.utf8).join(''))
                    .join(' ')
                    .replace(/\n/g, ' ')
                    .trim();
            }
        }

        // 解析 XML 格式
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(text, 'text/xml');
        const textNodes = xmlDoc.querySelectorAll('text');

        if (textNodes.length === 0) {
            console.warn('[SubtitleFetcher] No text nodes found in XML');
            return null;
        }

        const subtitleText = Array.from(textNodes)
            .map(node => node.textContent)
            .join(' ')
            .replace(/\n/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();

        return subtitleText;

    } catch (error) {
        console.error('[SubtitleFetcher] Parse error:', error);
        return null;
    }
}

/**
 * 方法 2: 从 DOM 提取字幕（最可靠的方法）
 */
async function getSubtitlesFromDOM() {
    try {
        console.log('[SubtitleFetcher] Attempting DOM extraction...');

        // 步骤 1: 展开视频描述区域
        const expandBtn = document.querySelector('#expand, tp-yt-paper-button#expand');
        if (expandBtn) {
            console.log('[SubtitleFetcher] Clicking expand button...');
            expandBtn.click();
            await sleep(500);
        }

        // 步骤 2: 查找并点击"显示文字记录"按钮
        const transcriptBtn = document.querySelector('ytd-video-description-transcript-section-renderer button');

        if (!transcriptBtn) {
            console.warn('[SubtitleFetcher] Transcript button not found');
            return null;
        }

        console.log('[SubtitleFetcher] Clicking transcript button...');
        transcriptBtn.click();

        // 步骤 3: 等待字幕容器加载
        await sleep(2000);

        // 步骤 4: 提取字幕文本
        const segments = document.querySelectorAll('#segments-container yt-formatted-string');

        if (segments.length === 0) {
            console.warn('[SubtitleFetcher] No segments found in transcript panel');
            return null;
        }

        console.log(`[SubtitleFetcher] ✓ Found ${segments.length} segments`);

        const text = Array.from(segments)
            .map(seg => seg.innerText.trim())
            .filter(t => t.length > 0)
            .join(' ');

        // 步骤 5: 关闭字幕面板（清理）
        const closeBtn = document.querySelector('ytd-engagement-panel-title-header-renderer #visibility-button');
        if (closeBtn) {
            setTimeout(() => closeBtn.click(), 500);
        }

        return text.length > 0 ? text : null;

    } catch (error) {
        console.error('[SubtitleFetcher] DOM extraction error:', error);
        return null;
    }
}

/**
 * 辅助函数：延迟
 */
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 从 DOM 元素中提取字幕文本
 */
function extractSegments(segments) {
    const text = Array.from(segments)
        .map(seg => {
            const textEl = seg.querySelector('yt-formatted-string.segment-text') ||
                seg.querySelector('.segment-text') ||
                seg.querySelector('yt-formatted-string');
            return textEl ? textEl.textContent.trim() : '';
        })
        .filter(t => t.length > 0)
        .join(' ');

    return text.length > 0 ? text : null;
}

// 导出主函数
window.fetchYouTubeSubtitles = fetchYouTubeSubtitles;
