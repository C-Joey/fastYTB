# 贡献指南

感谢你考虑为 fastYTB 做出贡献！

## 如何贡献

### 报告 Bug

如果你发现了 Bug，请：

1. 检查 [Issues](https://github.com/yourusername/fastYTB/issues) 中是否已有相同问题
2. 如果没有，创建新 Issue，包含：
   - 清晰的标题和描述
   - 复现步骤
   - 预期行为和实际行为
   - 截图（如果适用）
   - 浏览器版本和操作系统

### 提交功能建议

1. 在 Issues 中创建功能请求
2. 清楚地描述功能和使用场景
3. 解释为什么这个功能对项目有价值

### 提交代码

1. **Fork 仓库**
   ```bash
   git clone https://github.com/yourusername/fastYTB.git
   cd fastYTB
   ```

2. **创建分支**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **编写代码**
   - 遵循现有代码风格
   - 添加必要的注释
   - 确保代码可读性

4. **测试**
   - 在 Chrome 中测试扩展
   - 确保没有破坏现有功能
   - 测试新功能的各种场景

5. **提交更改**
   ```bash
   git add .
   git commit -m "feat: 添加新功能描述"
   ```

6. **推送到 GitHub**
   ```bash
   git push origin feature/your-feature-name
   ```

7. **创建 Pull Request**
   - 清晰描述你的更改
   - 关联相关 Issue
   - 等待代码审查

## 代码规范

### JavaScript

- 使用 ES6+ 语法
- 使用 4 空格缩进
- 使用有意义的变量名
- 添加 JSDoc 注释

```javascript
/**
 * 函数描述
 * @param {string} param1 - 参数描述
 * @returns {Promise<string>} 返回值描述
 */
async function exampleFunction(param1) {
    // 实现
}
```

### CSS

- 使用 BEM 命名规范
- 使用 CSS 变量
- 保持样式模块化

```css
.component-name {
    /* 样式 */
}

.component-name__element {
    /* 元素样式 */
}

.component-name--modifier {
    /* 修饰符样式 */
}
```

### 提交信息

使用语义化提交信息：

- `feat:` 新功能
- `fix:` Bug 修复
- `docs:` 文档更新
- `style:` 代码格式调整
- `refactor:` 代码重构
- `test:` 测试相关
- `chore:` 构建/工具相关

示例：
```
feat: 添加字幕翻译功能
fix: 修复深色模式下的显示问题
docs: 更新 README 安装说明
```

## 开发流程

1. **设置开发环境**
   - 安装 Chrome 浏览器
   - 克隆仓库
   - 在 Chrome 中加载扩展

2. **开发**
   - 修改代码
   - 在 Chrome 中重新加载扩展
   - 测试功能

3. **调试**
   - 打开 DevTools (F12)
   - 查看 Console 日志
   - 使用断点调试

4. **提交**
   - 确保代码通过测试
   - 提交 Pull Request
   - 等待审查

## 项目结构

```
fastYTB/
├── modules/          # 核心模块
│   ├── ai-analyzer.js
│   ├── subtitle-fetcher.js
│   ├── ui-manager.js
│   ├── markdown-renderer.js
│   └── error-handler.js
├── docs/            # 文档
├── icons/           # 图标
├── content.js       # 内容脚本
├── background.js    # 后台脚本
└── manifest.json    # 扩展配置
```

## 需要帮助？

- 查看 [文档](docs/)
- 在 [Issues](https://github.com/yourusername/fastYTB/issues) 中提问
- 发送邮件至: your.email@example.com

## 行为准则

- 尊重所有贡献者
- 接受建设性批评
- 专注于对项目最有利的事情
- 保持友好和专业

感谢你的贡献！🎉
