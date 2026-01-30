# 更新日志

## [0.2.0] - 2026-01-30

### 新增功能
- [x] 支持多种AI模型提供商
  - DeepSeek（免费，中文理解强）
  - Groq（免费，推理速度极快）
  - OpenAI GPT-4o-mini（付费）
- [x] 环境变量配置支持模型切换
- [x] 更新文档说明免费模型使用方法

### 改进
- [x] 优化AI分析服务架构，支持动态切换模型
- [x] 更新快速开始指南

#### 🚀 快速开始
1. 安装依赖：`npm install`
2. 配置环境变量：复制 `.env.example` 到 `.env`，选择AI模型提供商并填入对应API Key
3. 启动开发服务器：`npm run dev`
4. 访问：http://localhost:3000

---

## [0.1.0] - 2026-01-30

### 初始版本（MVP）

#### ✅ 已完成
- [x] 项目初始化（Next.js 15 + TypeScript + Tailwind CSS）
- [x] 基础类型定义
- [x] 微博热搜采集器
- [x] OpenAI GPT-4o-mini 分析服务
- [x] API路由：/api/collect-and-analyze
- [x] 基础Web界面展示
- [x] 项目文档（README.md, QUICKSTART.md）

#### 🔧 技术栈
- 前端：Next.js 15, React 19, Tailwind CSS
- 后端：Next.js API Routes
- AI：OpenAI GPT-4o-mini
- 类型：TypeScript

#### 📝 功能说明
1. **新闻采集**：从微博热搜实时获取热点新闻
2. **AI分析**：使用GPT-4o-mini分析新闻与A股市场的关联
3. **结果展示**：
   - 识别受影响的板块及影响方向（正面/负面/中性）
   - 识别受影响的公司及股票代码
   - 提供分析摘要和置信度
   - 展示新闻热度信息

#### 🚀 快速开始
1. 安装依赖：`npm install`
2. 配置环境变量：复制 `.env.example` 到 `.env`，填入 `OPENAI_API_KEY`
3. 启动开发服务器：`npm run dev`
4. 访问：http://localhost:3000

#### ⚠️ 已知问题
- 微博热搜API可能有反爬虫限制
- 暂未实现数据持久化（刷新页面数据会丢失）
- 暂未实现定时任务（需要手动刷新页面触发采集）
- AI分析速度较慢（每个请求间隔500ms）

#### 📋 开发计划
- [Phase 2] 扩展更多新闻源
- [Phase 2] 添加数据库持久化
- [Phase 2] 实现定时任务
- [Phase 2] 添加用户登录系统
- [Phase 3] 数据可视化图表
- [Phase 3] 智能筛选和搜索
- [Phase 3] 个性化提醒功能
