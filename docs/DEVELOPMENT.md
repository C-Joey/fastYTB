# 开发文档

## 项目架构

### 文件说明

```
插件/
├── manifest.json          # Chrome扩展配置
├── popup.html/css/js      # 设置界面（点击插件图标显示）
├── content.js/css         # 内容脚本（注入到YouTube页面）
├── background.js          # 后台服务工作线程
└── icons/                 # 插件图标资源
```

### 核心组件

#### 1. Popup（设置界面）
- **文件**: `popup.html`, `popup.css`, `popup.js`
- **功能**: 
  - API配置管理
  - 提示词模板编辑
  - 连接测试
  - 设置持久化（chrome.storage.sync）

#### 2. Content Script（内容脚本）
- **文件**: `content.js`, `content.css`
- **功能**:
  - 检测YouTube视频页面
  - 创建分析按钮和面板
  - 提取视频信息（标题、简介、字幕）
  - 调用AI API
  - 显示分析结果

#### 3. Background Service Worker
- **文件**: `background.js`
- **功能**:
  - 监听插件安装/更新事件
  - 初始化默认配置
  - 处理跨组件消息（预留）

## 技术实现

### 视频信息提取

#### 标题提取
```javascript
const title = document.querySelector('h1.ytd-watch-metadata yt-formatted-string')?.textContent;
```

#### 简介提取
```javascript
const descElement = document.querySelector('#description-inline-expander yt-attributed-string');
const description = descElement?.textContent.trim();
```

#### 字幕提取
1. 从 `window.ytInitialPlayerResponse` 获取字幕轨道信息
2. 选择中文字幕或第一个可用字幕
3. 通过字幕URL获取XML格式字幕
4. 解析XML提取文本内容

### API调用

#### OpenAI格式
```javascript
POST {apiUrl}
Headers:
  Content-Type: application/json
  Authorization: Bearer {apiKey}
Body:
  {
    "model": "{model}",
    "messages": [{"role": "user", "content": "{content}"}],
    "temperature": 0.7
  }
```

#### Gemini格式
```javascript
POST https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={apiKey}
Headers:
  Content-Type: application/json
Body:
  {
    "contents": [{"parts": [{"text": "{content}"}]}]
  }
```

### 数据存储

使用 `chrome.storage.sync` 存储配置：
- 自动同步到用户的Chrome账号
- 最大容量：100KB
- 单个项最大：8KB

```javascript
// 保存
await chrome.storage.sync.set({ key: value });

// 读取
const data = await chrome.storage.sync.get({ key: defaultValue });
```

## 开发指南

### 本地开发

1. **修改代码**
   - 直接编辑源文件

2. **重新加载插件**
   - 访问 `chrome://extensions/`
   - 点击插件的刷新按钮
   - 或使用快捷键 Ctrl+R（在扩展页面）

3. **调试**
   - **Popup调试**: 右键点击插件图标 → 检查弹出内容
   - **Content Script调试**: 在YouTube页面按F12 → Console
   - **Background调试**: chrome://extensions/ → 背景页 → 检查视图

### 添加新功能

#### 添加新的API支持

1. 在 `popup.html` 添加配置表单
2. 在 `popup.js` 添加保存/测试逻辑
3. 在 `content.js` 添加API调用函数
4. 更新默认配置

#### 添加新的提示词模板

1. 在 `popup.html` 添加模板选择器（可选）
2. 在 `config.example.json` 添加模板示例
3. 更新文档

### 代码规范

#### JavaScript
- 使用 ES6+ 语法
- 使用 async/await 处理异步
- 添加适当的错误处理
- 使用有意义的变量名

#### CSS
- 使用 BEM 命名规范（可选）
- 使用 CSS 变量定义主题色
- 添加平滑过渡动画
- 确保响应式设计

#### 注释
- 为复杂逻辑添加注释
- 使用 JSDoc 格式（可选）

## 性能优化

### 1. 减少DOM操作
```javascript
// ❌ 不好
for (let i = 0; i < items.length; i++) {
  container.appendChild(createItem(items[i]));
}

// ✅ 好
const fragment = document.createDocumentFragment();
items.forEach(item => fragment.appendChild(createItem(item)));
container.appendChild(fragment);
```

### 2. 防抖和节流
```javascript
// 防抖：延迟执行
function debounce(func, wait) {
  let timeout;
  return function(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
}

// 节流：限制执行频率
function throttle(func, wait) {
  let lastTime = 0;
  return function(...args) {
    const now = Date.now();
    if (now - lastTime >= wait) {
      lastTime = now;
      func.apply(this, args);
    }
  };
}
```

### 3. 懒加载
- 仅在需要时创建分析面板
- 延迟加载大型资源

## 安全考虑

### 1. API密钥保护
- 仅存储在本地（chrome.storage）
- 不通过不安全渠道传输
- 使用HTTPS进行API调用

### 2. 内容安全策略（CSP）
```json
{
  "content_security_policy": {
    "extension_pages": "script-src 'self'; object-src 'self'"
  }
}
```

### 3. 权限最小化
- 仅请求必要的权限
- 使用 host_permissions 限制访问范围

## 测试

### 手动测试清单

- [ ] 插件安装成功
- [ ] 设置界面正常显示
- [ ] API配置保存成功
- [ ] API连接测试通过
- [ ] YouTube页面显示分析按钮
- [ ] 视频信息提取正确
- [ ] AI分析功能正常
- [ ] 结果显示格式正确
- [ ] 错误处理正常
- [ ] 页面切换正常

### 兼容性测试

- [ ] Chrome最新版本
- [ ] Chrome稳定版
- [ ] Edge浏览器（Chromium内核）
- [ ] 不同分辨率屏幕
- [ ] 不同语言的YouTube界面

## 发布流程

### 1. 准备发布

1. **更新版本号**
   - 修改 `manifest.json` 中的 `version`
   - 遵循语义化版本规范（Semantic Versioning）

2. **更新文档**
   - 更新 README.md
   - 添加更新日志

3. **代码审查**
   - 检查代码质量
   - 移除调试代码
   - 优化性能

### 2. 打包

```bash
# 创建发布目录
mkdir release

# 复制必要文件
cp manifest.json popup.* content.* background.js release/
cp -r icons release/

# 创建ZIP包
cd release
zip -r ../youtube-analyzer-v1.0.0.zip .
```

### 3. Chrome Web Store发布（可选）

1. 访问 [Chrome开发者控制台](https://chrome.google.com/webstore/devconsole)
2. 上传ZIP包
3. 填写商店信息
4. 提交审核

## 常见问题

### Q: 如何调试Content Script？
A: 在YouTube页面按F12打开开发者工具，在Console中可以看到content.js的日志。

### Q: 修改代码后不生效？
A: 需要在chrome://extensions/页面重新加载插件。

### Q: 如何查看Background Service Worker日志？
A: 在chrome://extensions/页面，点击"Service Worker"旁的"检查视图"。

### Q: 如何处理YouTube页面更新导致的兼容性问题？
A: YouTube是SPA，需要监听URL变化和DOM变化，使用MutationObserver。

## 贡献指南

1. Fork项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启Pull Request

## 资源链接

- [Chrome扩展开发文档](https://developer.chrome.com/docs/extensions/)
- [Manifest V3迁移指南](https://developer.chrome.com/docs/extensions/mv3/intro/)
- [OpenAI API文档](https://platform.openai.com/docs/api-reference)
- [Gemini API文档](https://ai.google.dev/docs)

---

**Happy Coding!** 🚀
