import { NextResponse } from 'next/server';
import { dbSettings } from '@/lib/db';

export async function GET() {
  const settings = dbSettings.get();
  return NextResponse.json(settings);
}

export async function POST(req: Request) {
  const settings = await req.json();
  dbSettings.set(settings);
  return NextResponse.json({ success: true });
}
