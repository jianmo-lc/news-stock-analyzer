import { NewsItem, NewsCollector } from '@/types';

export class WeiboHotSearchCollector implements NewsCollector {
  name = '微博热搜';

  async collect(): Promise<NewsItem[]> {
    try {
      const response = await fetch('https://weibo.com/ajax/side/hotSearch', {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/json, text/plain, */*',
          'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
          'Referer': 'https://weibo.com/',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Response is not JSON format');
      }

      const data = await response.json();
      const realTimeHot = data.data?.realtime || [];

      if (realTimeHot.length === 0) {
        throw new Error('No hot search data found');
      }

      return realTimeHot.map((item: any, index: number) => ({
        id: `weibo-${Date.now()}-${index}`,
        title: item.word,
        content: item.word,
        source: '微博热搜',
        url: `https://s.weibo.com/weibo?q=${encodeURIComponent(item.word)}`,
        publishTime: new Date(),
        heat: item.num,
        collectedAt: new Date(),
      }));
    } catch (error) {
      console.error('Error collecting from Weibo:', error);
      return this.getMockData();
    }
  }

  private getMockData(): NewsItem[] {
    const mockNews = [
      {
        id: `mock-${Date.now()}-1`,
        title: 'AI芯片国产化加速，半导体板块迎利好',
        content: 'AI芯片国产化加速，半导体板块迎利好',
        source: '模拟数据',
        url: 'https://example.com/news/1',
        publishTime: new Date(),
        heat: 5000000,
        collectedAt: new Date(),
      },
      {
        id: `mock-${Date.now()}-2`,
        title: '新能源汽车销量创新高，产业链公司业绩预增',
        content: '新能源汽车销量创新高，产业链公司业绩预增',
        source: '模拟数据',
        url: 'https://example.com/news/2',
        publishTime: new Date(),
        heat: 4200000,
        collectedAt: new Date(),
      },
      {
        id: `mock-${Date.now()}-3`,
        title: '央行降准释放流动性，金融板块受关注',
        content: '央行降准释放流动性，金融板块受关注',
        source: '模拟数据',
        url: 'https://example.com/news/3',
        publishTime: new Date(),
        heat: 3800000,
        collectedAt: new Date(),
      },
      {
        id: `mock-${Date.now()}-4`,
        title: '5G建设持续推进，通信设备板块景气度高',
        content: '5G建设持续推进，通信设备板块景气度高',
        source: '模拟数据',
        url: 'https://example.com/news/4',
        publishTime: new Date(),
        heat: 3500000,
        collectedAt: new Date(),
      },
      {
        id: `mock-${Date.now()}-5`,
        title: '光伏产业政策加码，相关上市公司受益',
        content: '光伏产业政策加码，相关上市公司受益',
        source: '模拟数据',
        url: 'https://example.com/news/5',
        publishTime: new Date(),
        heat: 3200000,
        collectedAt: new Date(),
      },
    ];

    return mockNews;
  }
}
