'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

export default function DashboardPage() {
  const searchParams = useSearchParams();
  const [result, setResult] = useState<any>(null);
  const [source, setSource] = useState<string | null>(null);
  const [cacheHits, setCacheHits] = useState<number | null>(null);

  useEffect(() => {
    const dataStr = searchParams.get('data');
    const sourceStr = searchParams.get('source');
    const cacheHitsStr = searchParams.get('cacheHits');
    
    if (dataStr) {
      try {
        const parsedResult = JSON.parse(decodeURIComponent(dataStr));
        setResult(parsedResult);
        
        if (sourceStr) {
          setSource(decodeURIComponent(sourceStr));
        }
        if (cacheHitsStr) {
          setCacheHits(parseInt(cacheHitsStr));
        }
      } catch (e) {
        console.error('解析数据失败:', e);
      }
    }
  }, [searchParams]);

  if (!result || !result.success) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">加载数据中...</p>
        </div>
      </div>
    );
  }

  const data = result.data || [];
  const stockRelated = data.filter((item: any) => item.analysis.isStockRelated);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">热点新闻A股分析器</h1>
            {source && (
              <p className="text-sm text-gray-500 mt-1">新闻来源: {source}</p>
            )}
          </div>
          <div className="flex gap-2">
            {cacheHits !== null && (
              <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-2">
                <p className="text-sm text-green-600">
                  缓存命中: <span className="font-bold text-green-800">{cacheHits}/5</span>
                </p>
              </div>
            )}
            <button
              onClick={() => window.location.href = '/'}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              刷新
            </button>
          </div>
        </div>

        <div className="mb-6 flex gap-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-600">总新闻数</p>
            <p className="text-2xl font-bold text-blue-800">{data.length}</p>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-sm text-green-600">股市相关</p>
            <p className="text-2xl font-bold text-green-800">{stockRelated.length}</p>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <p className="text-sm text-purple-600">相关率</p>
            <p className="text-2xl font-bold text-purple-800">
              {((stockRelated.length / data.length) * 100).toFixed(1)}%
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {stockRelated.map((item: any, index: number) => (
            <div key={index} className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
              <div className="flex items-start justify-between mb-3">
                <h2 className="text-xl font-semibold">{item.news.title}</h2>
                <span className="text-sm text-gray-500">{item.news.source}</span>
              </div>

              {item.news.heat && (
                <div className="mb-3">
                  <span className="text-sm text-gray-600">热度: </span>
                  <span className="text-sm font-medium text-red-600">{item.news.heat}</span>
                </div>
              )}

              {item.analysis.affectedSectors && item.analysis.affectedSectors.length > 0 && (
                <div className="mb-4">
                  <h3 className="font-medium text-gray-700 mb-2">受影响板块</h3>
                  <div className="flex flex-wrap gap-2">
                    {item.analysis.affectedSectors.map((sector: any, sIndex: number) => (
                      <span
                        key={sIndex}
                        className={`px-3 py-1 rounded-full text-sm ${
                          sector.impact === 'positive'
                            ? 'bg-green-100 text-green-800'
                            : sector.impact === 'negative'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {sector.name} ({sector.impact === 'positive' ? '正面' : sector.impact === 'negative' ? '负面' : '中性'})
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {item.analysis.affectedCompanies && item.analysis.affectedCompanies.length > 0 && (
                <div className="mb-4">
                  <h3 className="font-medium text-gray-700 mb-2">受影响公司</h3>
                  <div className="flex flex-wrap gap-2">
                    {item.analysis.affectedCompanies.map((company: any, cIndex: number) => (
                      <button
                        key={cIndex}
                        onClick={() => window.location.href = `/stock/${company.stockCode}/${encodeURIComponent(company.name)}`}
                        className={`px-3 py-1 rounded-full text-sm transition-all hover:opacity-80 ${
                          company.impact === 'positive'
                            ? 'bg-green-100 text-green-800 hover:bg-green-200'
                            : company.impact === 'negative'
                            ? 'bg-red-100 text-red-800 hover:bg-red-200'
                            : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                        }`}
                      >
                        {company.name} ({company.stockCode})
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {item.analysis.summary && (
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-sm text-gray-700">{item.analysis.summary}</p>
                </div>
              )}

              <div className="mt-4 flex items-center justify-between">
                <a
                  href={item.news.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 text-sm"
                >
                  查看原文 &rarr;
                </a>
                <span className="text-xs text-gray-400">
                  置信度: {(item.analysis.confidence * 100).toFixed(0)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
