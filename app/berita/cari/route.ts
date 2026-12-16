import { NextResponse } from 'next/server';
import news from '@/lib/neg-news.json';

type NewsItem = {
  url: string;
  title: string;
  category: string;
  image: string;
};

export async function POST(request: Request) {
  let query = '';
  try {
    const form = await request.formData();
    query = String(form.get('q') || '').trim();
  } catch {
    try {
      const body = await request.json();
      query = String((body as { q?: string }).q || '').trim();
    } catch {
      query = '';
    }
  }

  const q = query.toLowerCase();
  const items = (news as NewsItem[]).filter((item) => {
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.url.toLowerCase().includes(q)
    );
  });

  return NextResponse.json({
    status: 'success',
    total: items.length,
    items: items.slice(0, 20),
  });
}
