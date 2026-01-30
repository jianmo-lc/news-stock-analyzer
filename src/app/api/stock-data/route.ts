import { NextResponse } from 'next/server';
import { getStockKLine } from '@/services/stock/api';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');

    if (!code) {
      return NextResponse.json({ error: 'Missing stock code' }, { status: 400 });
    }

    const data = await getStockKLine(code);

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('Error in stock API route:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
