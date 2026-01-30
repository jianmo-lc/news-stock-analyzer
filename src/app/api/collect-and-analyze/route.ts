import { NextResponse } from 'next/server';
import { WeiboHotSearchCollector } from '@/services/collectors/weibo';
import { XiaohongshuCollector } from '@/services/collectors/xiaohongshu';
import { analyzeNews, batchAnalyzeNews } from '@/services/ai/analyzer';
import { NewsItem, NewsCollector } from '@/types';

const cache = new Map<string, any>();
const analysisResults = new Map<string, any>();
const CACHE_TTL = 3600000;

function getCacheKey(newsTitle: string): string {
  return 'analysis:' + Buffer.from(newsTitle).toString('base64').substring(0, 50);
}

function isCacheValid(cachedItem: any): boolean {
  return cachedItem && cachedItem.timestamp && (Date.now() - cachedItem.timestamp) < CACHE_TTL;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const source = searchParams.get('source') || 'weibo';

    let collector: NewsCollector;
    switch (source) {
      case 'xhs':
        collector = new XiaohongshuCollector();
        break;
      case 'weibo':
      default:
        collector = new WeiboHotSearchCollector();
        break;
    }

    console.log('Using collector:', collector.name);

    const newsList = await collector.collect();

    if (newsList.length === 0) {
      return NextResponse.json({ error: 'No news collected' }, { status: 500 });
    }

    const limitedNewsList = newsList.slice(0, 5);

    const cacheHits: string[] = [];
    const newsToAnalyze: NewsItem[] = [];

    for (const news of limitedNewsList) {
      const cacheKey = getCacheKey(news.title);
      const cached = cache.get(cacheKey);
      if (isCacheValid(cached)) {
        cacheHits.push(news.id);
        newsToAnalyze.push({ ...news, analysis: cached.analysis });
      } else {
        newsToAnalyze.push(news);
      }
    }

    console.log('Cache hits:', cacheHits.length, '/', limitedNewsList.length, ', to analyze:', newsToAnalyze.length);

    const analyses = await Promise.all(
      newsToAnalyze.map(news => 
        analyzeNews(news).catch(e => {
          console.error('Failed to analyze news:', news.title, e);
          return {
            id: 'analysis-' + news.id,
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

    const analysisMap = new Map(analyses.map(a => [a.newsId, a]));

    for (const news of newsToAnalyze) {
      if (!cacheHits.includes(news.id)) {
        const cacheKey = getCacheKey(news.title);
        const analysis = analysisMap.get(news.id);
        if (analysis) {
          cache.set(cacheKey, {
            analysis,
            timestamp: Date.now(),
          });
          analysisResults.set(news.id, analysis);
        }
      }
    }

    const sessionId = Date.now().toString();
    for (const news of limitedNewsList) {
      analysisResults.set(news.id, news.analysis || analysisMap.get(news.id));
    }

    return NextResponse.json({
      success: true,
      sessionId,
      count: limitedNewsList.length,
      total: newsList.length,
      source: collector.name,
      cacheHits: cacheHits.length,
    });
  } catch (error) {
    console.error('Error in collect-and-analyze route:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export const maxDuration = 300;
