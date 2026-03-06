import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { apiKey, ...params } = body;

  if (params.duration && params.duration > 12) {
    return NextResponse.json({ error: 'Video duration cannot exceed 12 seconds' }, { status: 400 });
  }

  const response = await fetch('https://ark.ap-southeast.bytepluses.com/api/v3/contents/generations/tasks', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify(params)
  });

  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}
