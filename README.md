# fastYTB

<div align="center">

![fastYTB Logo](icons/icon128.png)

**快速分析 YouTube 视频的 AI 智能助手**

[![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-green.svg)](https://chrome.google.com/webstore)
[![Version](https://img.shields.io/badge/version-1.0.1-blue.svg)](https://github.com/yourusername/fastYTB)
[![License](https://img.shields.io/badge/license-MIT-orange.svg)](LICENSE)

</div>

## ✨ 功能特点

- 🎯 **智能摘要** - 使用 AI 自动生成视频摘要
- 📝 **字幕提取** - 自动获取视频字幕（支持多语言）
- 🎨 **优雅界面** - Apple 风格设计，完美融入 YouTube
- 🌍 **多语言支持** - 支持中文、英文等多种语言
- ⚡ **快速响应** - 优化的性能，秒级分析
- 🔒 **隐私安全** - 本地处理，数据不上传

## 📸 截图

![Screenshot](docs/screenshot.png)

## 🚀 快速开始

### 安装

1. 下载或克隆此仓库
2. 打开 Chrome 浏览器，访问 `chrome://extensions/`
3. 开启右上角的"开发者模式"
4. 点击"加载已解压的扩展程序"
5. 选择项目文件夹

### 配置

1. 点击扩展图标打开设置页面
2. 选择 AI 提供商（OpenAI / Gemini）
3. 输入 API Key
4. 选择模型和语言
5. 保存设置

## 📖 使用方法

1. 打开任意 YouTube 视频页面
2. 在右侧边栏找到 **fastYTB** 面板
3. 点击"开始分析"按钮
4. 等待 AI 生成摘要
5. 查看结构化的分析结果

## 🛠️ 技术栈

- **前端**: Vanilla JavaScript, CSS3
- **AI 集成**: OpenAI API, Google Gemini API
- **架构**: 模块化设计，易于维护和扩展

## 📁 项目结构

```
fastYTB/
├── icons/              # 扩展图标
├── modules/            # 核心模块
│   ├── ai-analyzer.js      # AI 分析模块
│   ├── subtitle-fetcher.js # 字幕获取模块
│   ├── ui-manager.js       # UI 管理模块
│   ├── markdown-renderer.js # Markdown 渲染
│   └── error-handler.js    # 错误处理
├── docs/               # 文档
│   ├── USAGE.md           # 使用指南
│   ├── DEVELOPMENT.md     # 开发文档
│   └── TROUBLESHOOTING.md # 故障排除
├── content.js          # 内容脚本
├── content.css         # 样式文件
├── background.js       # 后台脚本
├── popup.html/js/css   # 弹出窗口
├── options.html/js/css # 设置页面
├── i18n.js            # 国际化
├── manifest.json      # 扩展配置
└── README.md          # 项目说明
```

## 🔧 开发

### 环境要求

- Chrome 浏览器 88+
- Node.js (可选，用于开发工具)

### 本地开发

```bash
# 克隆仓库
git clone https://github.com/yourusername/fastYTB.git
cd fastYTB

# 在 Chrome 中加载扩展
# 访问 chrome://extensions/
# 开启开发者模式
# 加载已解压的扩展程序
```

### 调试

- 打开 Chrome DevTools (F12)
- 查看 Console 标签页
- 所有日志都带有模块前缀，如 `[SubtitleFetcher]`

## 📝 更新日志

查看 [CHANGELOG.md](CHANGELOG.md) 了解版本更新历史。

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🙏 致谢

- [OpenAI](https://openai.com/) - GPT API
- [Google](https://ai.google.dev/) - Gemini API
- [YouTube](https://www.youtube.com/) - 视频平台

## 📧 联系方式

如有问题或建议，请通过以下方式联系：

- 提交 [Issue](https://github.com/yourusername/fastYTB/issues)
- 发送邮件至: your.email@example.com

---

<div align="center">
Made with ❤️ by Your Name
</div>
# fastYTB
# fastYTB
