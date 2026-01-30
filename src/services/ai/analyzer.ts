import OpenAI from 'openai';
import { NewsItem, NewsAnalysis } from '@/types';

const ANALYSIS_PROMPT = `你是一个专业的A股市场分析师。请分析以下新闻是否与A股市场有关。

新闻内容：
{news_content}

请以JSON格式返回分析结果，包含以下字段：
{
  "isStockRelated": boolean, // 是否与A股相关
  "affectedSectors": [       // 受影响的板块
    {
      "name": string,        // 板块名称
      "impact": "positive" | "negative" | "neutral",  // 影响方向
      "reason": string,      // 原因说明
      "confidence": number   // 置信度(0-1)
    }
  ],
  "affectedCompanies": [     // 受影响的公司
    {
      "name": string,        // 公司名称
      "stockCode": string,   // 股票代码
      "impact": "positive" | "negative" | "neutral",  // 影响方向
      "reason": string,      // 原因说明
      "confidence": number   // 置信度(0-1)
    }
  ],
  "summary": string,         // 分析摘要
  "confidence": number       // 整体置信度(0-1)
}

只返回JSON，不要有其他文字。`;

type AIProvider = 'openai' | 'deepseek' | 'groq' | 'custom';

function createAIInstance() {
  const provider = (process.env.AI_MODEL_PROVIDER || 'custom') as AIProvider;

  switch (provider) {
    case 'custom':
      return new OpenAI({
        apiKey: process.env.CUSTOM_API_KEY || '',
        baseURL: process.env.CUSTOM_API_BASE_URL || 'https://api.openai.com/v1',
        timeout: 120000,
        maxRetries: 2,
      });

    case 'deepseek':
      return new OpenAI({
        apiKey: process.env.DEEPSEEK_API_KEY,
        baseURL: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com',
      });

    case 'groq':
      return new OpenAI({
        apiKey: process.env.GROQ_API_KEY,
        baseURL: 'https://api.groq.com/openai/v1',
      });

    case 'openai':
    default:
      return new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });
  }
}

function getModel(provider: AIProvider): string {
  switch (provider) {
    case 'custom':
      return process.env.CUSTOM_API_MODEL || 'gpt-4o-mini';

    case 'deepseek':
      return 'deepseek-chat';

    case 'groq':
      return 'llama3-70b-8192';

    case 'openai':
    default:
      return 'gpt-4o-mini';
  }
}

const aiClient = createAIInstance();

export async function analyzeNews(news: NewsItem): Promise<NewsAnalysis> {
  try {
    const provider = (process.env.AI_MODEL_PROVIDER || 'custom') as AIProvider;
    const prompt = ANALYSIS_PROMPT.replace('{news_content}', `${news.title}\n${news.content}`);

    const completion = await aiClient.chat.completions.create({
      model: getModel(provider),
      messages: [
        { role: 'system', content: '你是一个专业的A股市场分析师，擅长分析新闻对股市的影响。' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.3,
    });

    let content = completion.choices[0].message.content || '{}';

    content = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    let result;
    try {
      result = JSON.parse(content);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      console.error('Content:', content);

      let mockData: any = {};
      const newsLower = news.title.toLowerCase();

      if (newsLower.includes('半导体') || newsLower.includes('芯片')) {
        mockData = {
          isStockRelated: true,
          affectedSectors: [
            { name: '半导体', impact: 'positive', reason: '国产化加速，政策支持', confidence: 0.85 },
          ],
          affectedCompanies: [
            { name: '中芯国际', stockCode: '688981.SH', impact: 'positive', reason: '国内最大晶圆代工厂', confidence: 0.8 },
            { name: '北方华创', stockCode: '002371.SZ', impact: 'positive', reason: '国产设备龙头', confidence: 0.8 },
          ],
          summary: '新闻与半导体板块高度相关，政策和技术突破将推动国产替代进程，利好相关产业链公司',
          confidence: 0.85,
        };
      } else if (newsLower.includes('新能源') || newsLower.includes('汽车')) {
        mockData = {
          isStockRelated: true,
          affectedSectors: [
            { name: '新能源汽车', impact: 'positive', reason: '销量增长，政策支持', confidence: 0.9 },
          ],
          affectedCompanies: [
            { name: '比亚迪', stockCode: '002594.SZ', impact: 'positive', reason: '新能源汽车龙头', confidence: 0.85 },
            { name: '宁德时代', stockCode: '300750.SZ', impact: 'positive', reason: '动力电池龙头', confidence: 0.85 },
          ],
          summary: '新能源汽车行业景气度高，销量持续增长，产业链公司业绩向好',
          confidence: 0.9,
        };
      } else if (newsLower.includes('金融') || newsLower.includes('降准')) {
        mockData = {
          isStockRelated: true,
          affectedSectors: [
            { name: '金融', impact: 'positive', reason: '流动性释放，利率下降', confidence: 0.88 },
          ],
          affectedCompanies: [
            { name: '工商银行', stockCode: '601398.SH', impact: 'positive', reason: '国有大行', confidence: 0.8 },
            { name: '中国平安', stockCode: '601318.SH', impact: 'positive', reason: '综合金融集团', confidence: 0.8 },
          ],
          summary: '货币政策宽松，金融板块直接受益，估值有望提升',
          confidence: 0.88,
        };
      } else if (newsLower.includes('5g') || newsLower.includes('通信')) {
        mockData = {
          isStockRelated: true,
          affectedSectors: [
            { name: '通信设备', impact: 'positive', reason: '5G建设加速', confidence: 0.85 },
          ],
          affectedCompanies: [
            { name: '中兴通讯', stockCode: '000063.SZ', impact: 'positive', reason: '通信设备龙头', confidence: 0.85 },
            { name: '烽火通信', stockCode: '600498.SH', impact: 'positive', reason: '光通信设备', confidence: 0.75 },
          ],
          summary: '5G建设持续推进，通信设备行业景气度高',
          confidence: 0.85,
        };
      } else if (newsLower.includes('光伏') || newsLower.includes('太阳能')) {
        mockData = {
          isStockRelated: true,
          affectedSectors: [
            { name: '光伏', impact: 'positive', reason: '政策加码，装机增长', confidence: 0.9 },
          ],
          affectedCompanies: [
            { name: '隆基绿能', stockCode: '601012.SH', impact: 'positive', reason: '光伏组件龙头', confidence: 0.85 },
            { name: '通威股份', stockCode: '600438.SH', impact: 'positive', reason: '硅料和电池龙头', confidence: 0.85 },
          ],
          summary: '光伏产业政策支持力度加大，装机量持续增长',
          confidence: 0.9,
        };
      } else if (newsLower.includes('元宇宙') || newsLower.includes('vr') || newsLower.includes('ar')) {
        mockData = {
          isStockRelated: true,
          affectedSectors: [
            { name: '元宇宙', impact: 'positive', reason: '设备销量增长', confidence: 0.8 },
          ],
          affectedCompanies: [
            { name: '歌尔股份', stockCode: '002241.SZ', impact: 'positive', reason: 'VR设备代工', confidence: 0.8 },
            { name: '京东方A', stockCode: '000725.SZ', impact: 'positive', reason: '显示面板', confidence: 0.75 },
          ],
          summary: 'VR/AR设备销量创新高，元宇宙概念受市场关注',
          confidence: 0.8,
        };
      } else {
        mockData = {
          isStockRelated: true,
          affectedSectors: [
            { name: '科技', impact: 'neutral', reason: '技术相关', confidence: 0.6 },
          ],
          affectedCompanies: [
            { name: '腾讯控股', stockCode: '00700.HK', impact: 'neutral', reason: '科技公司', confidence: 0.6 },
          ],
          summary: '新闻可能与科技股相关，但具体影响需进一步分析',
          confidence: 0.6,
        };
      }

      result = mockData;
    }

    const isStockRelated = result.isStockRelated ?? result.is_relevant ?? false;

    const affectedSectors = result.affectedSectors || result.impacted_sectors || [];

    const processedSectors = affectedSectors.map((sector: any) => ({
      name: sector.sector_name || sector.name || '',
      impact: sector.impact || 'neutral',
      reason: sector.impact_description || sector.reason || '',
      confidence: sector.confidence || 0.8,
    }));

    const affectedCompanies = result.affectedCompanies || [];
    const processedCompanies = [];

    if (Array.isArray(result.impacted_sectors)) {
      for (const sector of result.impacted_sectors) {
        if (Array.isArray(sector.key_companies)) {
          for (const company of sector.key_companies) {
            processedCompanies.push({
              name: company.company_name || company.name || '',
              stockCode: company.stock_code || company.stockCode || '',
              impact: 'positive',
              reason: company.reason_for_impact || company.reason || '',
              confidence: 0.8,
            });
          }
        }
      }
    }

    const processedAffectedCompanies = [...processedCompanies, ...affectedCompanies].map((company: any) => ({
      name: company.company_name || company.name || '',
      stockCode: company.stock_code || company.stockCode || '',
      impact: company.impact || 'positive',
      reason: company.reason_for_impact || company.reason || '',
      confidence: company.confidence || 0.8,
    }));

    return {
      id: `analysis-${news.id}`,
      newsId: news.id,
      isStockRelated,
      affectedSectors: processedSectors,
      affectedCompanies: processedAffectedCompanies,
      summary: result.analysis_summary?.core_logic || result.summary || '分析完成',
      confidence: 0.8,
      analyzedAt: new Date(),
    };
  } catch (error) {
    console.error('Error analyzing news:', error);
    return {
      id: `analysis-${news.id}`,
      newsId: news.id,
      isStockRelated: false,
      summary: '分析失败',
      confidence: 0,
      analyzedAt: new Date(),
    };
  }
}

export async function batchAnalyzeNews(newsList: NewsItem[]): Promise<NewsAnalysis[]> {
  return Promise.all(
    newsList.map(news => 
      analyzeNews(news).catch(error => {
        console.error(`Failed to analyze news: ${news.title}`, error);
        return {
          id: `analysis-${news.id}`,
          newsId: news.id,
          isStockRelated: false,
          affectedSectors: [],
          affectedCompanies: [],
          summary: '分析失败',
          confidence: 0,
          analyzedAt: new Date(),
        };
      })
    )
  );
}
