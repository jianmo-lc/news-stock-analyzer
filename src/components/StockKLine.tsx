'use client';

import ReactECharts from 'echarts-for-react';
import { useEffect, useState } from 'react';

interface StockKLineData {
  date: string;
  open: number;
  close: number;
  high: number;
  low: number;
  volume: number;
  amount: number;
}

interface StockKLineProps {
  stockCode: string;
  stockName: string;
}

export default function StockKLine({ stockCode, stockName }: StockKLineProps) {
  const [klineData, setKlineData] = useState<StockKLineData[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<string>('all');

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const response = await fetch(`/api/stock-data?code=${encodeURIComponent(stockCode)}`, {
          cache: 'no-store',
        });

        if (!response.ok) {
          throw new Error('Failed to fetch stock data');
        }

        const result = await response.json();
        if (result.success && result.data) {
          setKlineData(result.data);
        }
      } catch (error) {
        console.error('Error fetching stock data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [stockCode]);

  const getFilteredData = () => {
    if (timeRange === 'all') {
      return klineData;
    }
    const daysMap: Record<string, number> = {
      '1y': 250,
      '6m': 125,
      '3m': 62,
      '1m': 20,
    };
    const days = daysMap[timeRange] || 250;
    return klineData.slice(-days);
  };

  const filteredData = getFilteredData();
  const dates = filteredData.map(item => item.date);
  const klineValues = filteredData.map(item => [item.open, item.close, item.low, item.high]);
  const volumes = filteredData.map((item, index) => ({
    value: item.volume,
    itemStyle: {
      color: filteredData[index].close >= filteredData[index].open ? '#ef5350' : '#26a69a',
    },
  }));

  const option = {
    title: {
      text: `${stockName} (${stockCode})`,
      left: 'center',
    },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
      },
      formatter: (params: any) => {
        if (!params || params.length === 0) return '';

        const klineParam = params.find((p: any) => p.seriesName === 'K线');
        const volumeParam = params.find((p: any) => p.seriesName === '成交量');

        if (!klineParam) return '';

        const dataIndex = klineParam.dataIndex;
        const data = filteredData[dataIndex];

        return `
          <div style="padding: 8px;">
            <div style="font-weight: bold; margin-bottom:4px;">${data.date}</div>
            <div>开盘: ${data.open.toFixed(2)}</div>
            <div>收盘: ${data.close.toFixed(2)}</div>
            <div>最高: ${data.high.toFixed(2)}</div>
            <div>最低: ${data.low.toFixed(2)}</div>
            <div style="margin-top: 4px; color: #666;">成交量: ${(data.volume / 10000).toFixed(2)}万</div>
          </div>
        `;
      },
    },
    axisPointer: {
      link: [{ xAxisIndex: 'all' }],
      label: {
        backgroundColor: '#777',
        borderColor: '#777',
        borderWidth: 1,
        textStyle: {
          color: '#fff',
        },
      },
    },
    grid: [
      {
        left: '10%',
        right: '8%',
        height: '55%',
      },
      {
        left: '10%',
        right: '8%',
        top: '70%',
        height: '20%',
      },
    ],
    xAxis: [
      {
        type: 'category',
        data: dates,
        boundaryGap: false,
        axisLine: { onZero: false },
        splitLine: { show: false },
        min: 'dataMin',
        max: 'dataMax',
      },
      {
        type: 'category',
        gridIndex: 1,
        data: dates,
        boundaryGap: false,
        axisLine: { onZero: false },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },
        min: 'dataMin',
        max: 'dataMax',
      },
    ],
    yAxis: [
      {
        scale: true,
        splitArea: {
          show: true,
        },
      },
      {
        scale: true,
        gridIndex: 1,
        splitNumber: 2,
        axisLabel: { show: false },
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { show: false },
      },
    ],
    dataZoom: [
      {
        type: 'inside',
        xAxisIndex: [0, 1],
        start: 50,
        end: 100,
      },
      {
        show: true,
        xAxisIndex: [0, 1],
        type: 'slider',
        top: '92%',
        start: 50,
        end: 100,
      },
    ],
    series: [
      {
        name: 'K线',
        type: 'candlestick',
        data: klineValues,
        itemStyle: {
          color: '#ef5350',
          color0: '#26a69a',
          borderColor: '#ef5350',
          borderColor0: '#26a69a',
        },
      },
      {
        name: '成交量',
        type: 'bar',
        xAxisIndex: 1,
        yAxisIndex: 1,
        data: volumes,
        itemStyle: {
          color: (params: any) => {
            return params.dataIndex > 0 &&
              filteredData[params.dataIndex].close >= filteredData[params.dataIndex].open
              ? '#ef5350'
              : '#26a69a';
          },
        },
      },
    ],
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600">加载股票数据中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">股票K线图</h1>
          <button
            onClick={() => window.history.back()}
            className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
          >
            返回
          </button>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 mb-6">
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setTimeRange('all')}
              className={`px-4 py-2 rounded ${timeRange === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              全部
            </button>
            <button
              onClick={() => setTimeRange('1y')}
              className={`px-4 py-2 rounded ${timeRange === '1y' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              一年
            </button>
            <button
              onClick={() => setTimeRange('6m')}
              className={`px-4 py-2 rounded ${timeRange === '6m' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              半年
            </button>
            <button
              onClick={() => setTimeRange('3m')}
              className={`px-4 py-2 rounded ${timeRange === '3m' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              三个月
            </button>
            <button
              onClick={() => setTimeRange('1m')}
              className={`px-4 py-2 rounded ${timeRange === '1m' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              一个月
            </button>
          </div>

          <ReactECharts
            option={option}
            style={{ height: '600px' }}
            notMerge={true}
            lazyUpdate={true}
          />
        </div>

        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-800 mb-2">股票信息</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-gray-600">股票代码:</span>
              <span className="ml-2 font-medium text-blue-800">{stockCode}</span>
            </div>
            <div>
              <span className="text-gray-600">股票名称:</span>
              <span className="ml-2 font-medium text-blue-800">{stockName}</span>
            </div>
            <div>
              <span className="text-gray-600">最新价:</span>
              <span className="ml-2 font-medium text-blue-800">
                {filteredData.length > 0 ? filteredData[filteredData.length - 1].close.toFixed(2) : '-'}
              </span>
            </div>
            <div>
              <span className="text-gray-600">涨跌幅:</span>
              <span className="ml-2 font-medium">
                {filteredData.length > 1 ? (
                  <span className={
                    filteredData[filteredData.length - 1].close > filteredData[filteredData.length - 2].close
                      ? 'text-red-600'
                      : 'text-green-600'
                  }>
                    {((filteredData[filteredData.length - 1].close - filteredData[filteredData.length - 2].close) / filteredData[filteredData.length - 2].close * 100).toFixed(2)}%
                  </span>
                ) : '-'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
