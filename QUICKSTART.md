# 快速开始指南

## 前置要求

- Node.js 18+

## AI模型选择

本项目支持多种AI模型提供商，包括免费选项：

### 🆓 免费模型（推荐）

1. **DeepSeek** - 国产大模型，中文理解能力强
   - API文档：https://platform.deepseek.com/api-docs/
   - 免费额度：新用户有免费额度

2. **Groq** - 超快推理速度
   - API文档：https://console.groq.com/keys
   - 免费额度：完全免费

### 💰 付费模型

- OpenAI GPT-4o-mini（最便宜但仍需付费）

## 安装依赖

\`\`\`bash
npm install
\`\`\`

## 配置环境变量

1. 复制环境变量模板：
\`\`\`bash
cp .env.example .env
\`\`\`

2. 编辑 \`.env\` 文件，选择AI模型提供商：

**方案1：使用DeepSeek（推荐，免费）**
\`\`\`env
AI_MODEL_PROVIDER=deepseek
DEEPSEEK_API_KEY=your_deepseek_api_key_here
NEXT_PUBLIC_APP_URL=http://localhost:3000
\`\`\`

**方案2：使用Groq（免费，速度快）**
\`\`\`env
AI_MODEL_PROVIDER=groq
GROQ_API_KEY=your_groq_api_key_here
NEXT_PUBLIC_APP_URL=http://localhost:3000
\`\`\`

**方案3：使用OpenAI（付费）**
\`\`\`env
AI_MODEL_PROVIDER=openai
OPENAI_API_KEY=your_openai_api_key_here
NEXT_PUBLIC_APP_URL=http://localhost:3000
\`\`\`

## 运行开发服务器

\`\`\`bash
npm run dev
\`\`\`

访问 [http://localhost:3000](http://localhost:3000) 查看应用。

## 当前功能

✅ 基础项目结构（Next.js + TypeScript + Tailwind CSS）
✅ 微博热搜采集器
✅ 多AI模型支持（DeepSeek免费/Groq免费/OpenAI付费）
✅ 基础Web界面展示
✅ API路由（/api/collect-and-analyze）

## AI模型特性

- **DeepSeek**: 中文理解强，免费额度充足
- **Groq**: 推理速度极快（毫秒级），完全免费
- **OpenAI**: GPT-4o-mini，成本最低的付费模型

## 下一步开发计划

- [ ] 扩展更多新闻源（知乎、财联社等）
- [ ] 添加数据库持久化
- [ ] 实现定时任务自动采集
- [ ] 添加用户登录系统
- [ ] 优化AI分析Prompt
- [ ] 添加数据可视化图表
- [ ] 实现个性化提醒功能

## 技术栈

- **前端**: Next.js 15, React 19, Tailwind CSS
- **后端**: Next.js API Routes
- **AI**: OpenAI GPT-4o-mini
- **类型**: TypeScript

## 项目结构

\`\`\`
news-stock-analyzer/
├── src/
│   ├── app/              # Next.js App Router
│   │   ├── api/         # API路由
│   │   └── page.tsx     # 首页
│   ├── components/      # React组件
│   ├── services/        # 业务服务
│   │   ├── collectors/  # 新闻采集器
│   │   ├── ai/         # AI分析服务
│   │   └── database/   # 数据库服务
│   ├── lib/            # 工具库
│   └── types/          # TypeScript类型
└── package.json
\`\`\`
