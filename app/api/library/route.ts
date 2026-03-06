import { NextRequest, NextResponse } from 'next/server';
import { dbLibrary } from '@/lib/db';

export async function GET() {
  const library = dbLibrary.getAll();
  return NextResponse.json(library);
}

export async function POST(req: NextRequest) {
  const content = await req.json();
  dbLibrary.add(content);
  return NextResponse.json({ success: true });
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  dbLibrary.remove(id);
  return NextResponse.json({ success: true });
}
