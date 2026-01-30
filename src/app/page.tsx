'use client';

import { useEffect, useState } from 'react';

const NEWS_SOURCES = [
  { id: 'weibo', name: '微博热搜' },
  { id: 'xhs', name: '小红书' },
];

export default function HomePage() {
  const [logs, setLogs] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedSource, setSelectedSource] = useState('weibo');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [cacheHits, setCacheHits] = useState<number | null>(null);

  function addLog(message: string) {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, `[${timestamp}] ${message}`]);
  }

  const startAnalysis = async () => {
    try {
      setIsAnalyzing(true);
      setError(null);
      setCacheHits(null);
      setProgress({ current: 0, total: 0 });
      setLogs([]);

      addLog('开始获取数据...');
      addLog(`选择的新闻源: ${NEWS_SOURCES.find(s => s.id === selectedSource)?.name}`);
      addLog('启用缓存：相同标题的新闻将使用缓存结果');
      addLog('准备分析5条新闻...');

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 300000);

      addLog('发送请求到 /api/collect-and-analyze');

      const response = await fetch(`/api/collect-and-analyze?source=${selectedSource}&cache=true`, {
        cache: 'no-store',
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      addLog(`收到响应，状态码: ${response.status}`);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const text = await response.text();
      addLog(`响应文本长度: ${text.length} 字符`);

      const result = JSON.parse(text);
      addLog(`解析JSON成功，success: ${result.success}`);
      
      if (result.cacheHits !== undefined) {
        addLog(`缓存命中: ${result.cacheHits}条，新分析: ${result.analyzed - result.cacheHits}条`);
        setCacheHits(result.cacheHits);
      }

      if (result.success) {
        addLog(`数据条数: ${result.data.length}`);
        addLog(`来源: ${result.source}`);
        
        const dashboardUrl = `/dashboard?data=${encodeURIComponent(JSON.stringify(result))}`;
        if (result.source) {
          const urlWithSource = dashboardUrl + `&source=${encodeURIComponent(result.source)}`;
          if (result.cacheHits !== undefined) {
            addLog(`分析完成，缓存命中: ${result.cacheHits}/5，跳转到结果页面`);
            window.location.href = urlWithSource + `&cacheHits=${result.cacheHits}`;
          } else {
            addLog(`分析完成，跳转到结果页面`);
            window.location.href = urlWithSource;
          }
        } else {
          addLog(`分析完成，跳转到结果页面`);
          window.location.href = dashboardUrl;
        }
      } else {
        addLog(`错误: ${result.error}`);
        setError(result.error);
      }
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : String(e);
      addLog(`异常: ${errorMsg}`);
      if (errorMsg.includes('abort') || errorMsg.includes('timeout')) {
        setError('请求超时（5分钟），建议稍后再试或减少分析数量');
      } else {
        setError(errorMsg);
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
      <div className="max-w-2xl w-full">
        <h1 className="text-3xl font-bold mb-8 text-center">热点新闻A股分析器</h1>

        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">选择新闻源</h2>
          <div className="grid grid-cols-2 gap-4">
            {NEWS_SOURCES.map((source) => (
              <button
                key={source.id}
                onClick={() => setSelectedSource(source.id)}
                disabled={isAnalyzing}
                className={`p-4 rounded-lg border-2 transition-all ${
                  selectedSource === source.id
                    ? 'border-blue-600 bg-blue-50 text-blue-800'
                    : 'border-gray-200 hover:border-gray-300'
                } ${isAnalyzing ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <div className="text-lg font-medium">{source.name}</div>
              </button>
            ))}
          </div>

          <button
            onClick={startAnalysis}
            disabled={isAnalyzing}
            className={`mt-6 w-full py-3 rounded-lg font-medium text-white transition-all ${
              isAnalyzing
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {isAnalyzing ? '分析中...' : '开始分析'}
          </button>
        </div>

        {logs.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold mb-4">分析日志</h2>
            <div className="bg-gray-900 text-green-400 rounded-lg p-4 h-96 overflow-y-auto font-mono text-sm">
              {logs.map((log, index) => (
                <div key={index} className="mb-1">
                  {log}
                </div>
              ))}
            </div>
          </div>
        )}

        {isAnalyzing && (
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-blue-800 font-medium">
                ⚠️ 正在分析中，请稍候...
              </p>
              {cacheHits !== null && (
                <p className="text-sm text-blue-600">
                  缓存命中: {cacheHits}/5
                </p>
              )}
            </div>
            <p className="text-blue-700 text-sm mb-3">
              分析5条新闻，每条约30-60秒，总计约2.5-5分钟
            </p>
            <div className="bg-blue-100 rounded-full h-2 w-full overflow-hidden">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${Math.min((logs.length / 15) * 100, 100)}%` }}
              />
            </div>
            <p className="text-xs text-blue-600 mt-2">
              已完成约 {Math.round((logs.length / 15) * 100)}%
            </p>
          </div>
        )}

        {error && (
          <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-6">
            <p className="text-red-800 mb-4 font-medium">请求失败</p>
            <p className="text-red-700 mb-4">{error}</p>
            <button
              onClick={startAnalysis}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              重新尝试
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
