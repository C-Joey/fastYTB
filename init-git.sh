#!/bin/bash

# fastYTB - Git 初始化脚本

echo "🚀 初始化 Git 仓库..."

# 初始化 Git
git init

# 添加所有文件
git add .

# 首次提交
git commit -m "feat: 初始化 fastYTB 项目

- ✨ 添加核心功能（AI 分析、字幕提取、UI 管理）
- 📝 完善文档（README、CHANGELOG、CONTRIBUTING）
- 🎨 Apple 风格 UI 设计
- 🌍 多语言支持
- 🔧 模块化架构"

echo "✅ Git 仓库初始化完成！"
echo ""
echo "📝 下一步操作："
echo "1. 在 GitHub 创建新仓库"
echo "2. 运行以下命令关联远程仓库："
echo "   git remote add origin https://github.com/yourusername/fastYTB.git"
echo "   git branch -M main"
echo "   git push -u origin main"
echo ""
echo "🎉 完成！"
