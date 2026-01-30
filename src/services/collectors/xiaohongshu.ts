import { NewsItem, NewsCollector } from '@/types';

export class XiaohongshuCollector implements NewsCollector {
  name = '小红书';

  async collect(): Promise<NewsItem[]> {
    try {
      const response = await fetch('https://edith.xiaohongshu.com/api/sns/web/v1/note/interest/page', {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'application/json, text/plain, */*',
          'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
          'Referer': 'https://www.xiaohongshu.com/',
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
      const notes = data.data?.items || [];

      if (notes.length === 0) {
        throw new Error('No hot content found');
      }

      return notes.map((item: any, index: number) => ({
        id: `xhs-${Date.now()}-${index}`,
        title: item.note_card?.display_title || '小红书热点',
        content: item.note_card?.display_title || '小红书热点',
        source: '小红书',
        url: `https://www.xiaohongshu.com/explore/${item.note_card?.note_id || ''}`,
        publishTime: new Date(),
        heat: item.note_card?.interact_info?.liked_count || 0,
        collectedAt: new Date(),
      }));
    } catch (error) {
      console.error('Error collecting from Xiaohongshu:', error);
      return this.getMockData();
    }
  }

  private getMockData(): NewsItem[] {
    const mockNews = [
      {
        id: `xhs-mock-${Date.now()}-1`,
        title: '华为Mate70系列发布，国产芯片再获突破',
        content: '华为Mate70系列发布，搭载最新麒麟芯片，性能大幅提升，产业链相关公司受益',
        source: '小红书',
        url: 'https://www.xiaohongshu.com/explore/1',
        publishTime: new Date(),
        heat: 8000000,
        collectedAt: new Date(),
      },
      {
        id: `xhs-mock-${Date.now()}-2`,
        title: '新能源汽车下乡政策加码，充电桩建设加速',
        content: '国家加大对新能源汽车下乡的补贴力度，充电基础设施建设提速',
        source: '小红书',
        url: 'https://www.xiaohongshu.com/explore/2',
        publishTime: new Date(),
        heat: 6500000,
        collectedAt: new Date(),
      },
      {
        id: `xhs-mock-${Date.now()}-3`,
        title: '元宇宙概念卷土重来，虚拟现实设备销量大增',
        content: 'VR/AR设备销量创新高，元宇宙相关概念股受到市场关注',
        source: '小红书',
        url: 'https://www.xiaohongshu.com/explore/3',
        publishTime: new Date(),
        heat: 5200000,
        collectedAt: new Date(),
      },
      {
        id: `xhs-mock-${Date.now()}-4`,
        title: '国产大模型持续突破，AI应用场景不断拓展',
        content: '国内多家公司发布大模型产品，AI应用落地加速',
        source: '小红书',
        url: 'https://www.xiaohongshu.com/explore/4',
        publishTime: new Date(),
        heat: 4800000,
        collectedAt: new Date(),
      },
      {
        id: `xhs-mock-${Date.now()}-5`,
        title: '医美行业规范化发展，龙头企业业绩向好',
        content: '医美行业监管趋严，头部公司市场份额提升',
        source: '小红书',
        url: 'https://www.xiaohongshu.com/explore/5',
        publishTime: new Date(),
        heat: 3900000,
        collectedAt: new Date(),
      },
    ];

    return mockNews;
  }
}
