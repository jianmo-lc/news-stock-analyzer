# 热点新闻A股分析器

## 项目概述

一个实时热点新闻收集与A股市场关联分析的Web应用，通过AI分析热点新闻对A股市场的影响。

## 功能需求

### 核心功能
- 实时/每小时更新热点新闻
- AI分析新闻与A股市场的关联度
- 识别受影响的板块及影响方向（正面/负面）
- 识别受影响最大的公司
- 可视化图表展示
- 文字分析报告
- 智能筛选功能
- 个性化提醒

### 新闻来源
- 微博热搜
- 知乎热榜
- 财联社
- 东方财富
- 抖音
- 快手
- 小红书
- 各大新闻门户网站

### 用户功能
- 简单注册登录
- 订阅个性化提醒
- 查看历史数据（保存一周）

## 技术方案

### 系统架构
```
前端：Next.js (React) + Tailwind CSS
后端：Next.js API Routes
数据库：PostgreSQL (数据存储) + Redis (缓存)
AI服务：DeepSeek/Groq/OpenAI（支持免费和付费模型）
任务调度：node-cron
```

### 核心模块

#### 1. 新闻采集模块
- 爬虫适配器：适配多个新闻源
- 统一数据格式
- 去重和过滤机制

#### 2. AI分析模块
- Prompt工程设计
- 批量处理优化
- 结果结构化输出

#### 3. 数据存储模块
- 新闻数据表
- 分析结果表
- 用户订阅表
- Redis缓存

#### 4. 前端展示模块
- 仪表盘：今日热点概览
- 新闻详情页：原始新闻+AI分析
- 板块分析页：受影响板块排名
- 个性化设置：订阅提醒

## 开发计划

### Phase 1: MVP（1-2周）
- [x] 搭建Next.js项目框架
- [x] 实现单一新闻源采集（微博热搜）
- [x] 接入AI API进行基础分析（支持DeepSeek/Groq/OpenAI）
- [x] 简单的Web展示页面

### Phase 2: 核心功能（2-3周）
- [ ] 扩展多个新闻源
- [ ] 完善AI分析逻辑
- [ ] 添加用户注册登录
- [ ] 实现个性化提醒功能

### Phase 3: 优化提升（2-3周）
- [ ] 数据可视化图表
- [ ] 智能筛选和搜索
- [ ] 性能优化和缓存
- [ ] 历史数据回溯

## 技术难点

1. **反爬虫**：需要代理池、请求限流等策略
2. **API成本**：需要优化prompt设计，批量处理
3. **数据准确性**：AI分析结果需要人工校验和反馈机制
4. **实时性**：需要合理的更新策略避免过度调用

## 项目结构

```
news-analyzer/
├── docs/                  # 文档
├── src/
│   ├── app/              # Next.js App Router
│   ├── components/       # React组件
│   ├── lib/             # 工具库
│   ├── services/        # 业务服务
│   │   ├── collectors/   # 新闻采集器
│   │   ├── ai/          # AI分析服务
│   │   └── database/    # 数据库服务
│   └── types/           # TypeScript类型定义
├── package.json
└── README.md
```

## 环境变量

```env
# AI Model Provider (openai | deepseek | groq)
AI_MODEL_PROVIDER=deepseek

# DeepSeek API (免费，推荐)
DEEPSEEK_API_KEY=
DEEPSEEK_BASE_URL=https://api.deepseek.com

# Groq API (免费，速度快)
GROQ_API_KEY=

# OpenAI API (付费)
OPENAI_API_KEY=

# Database
DATABASE_URL=
REDIS_URL=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000

# News Collection
COLLECTION_INTERVAL_HOURS=1
```
