import { NextRequest, NextResponse } from 'next/server';
import { writeFile, unlink, mkdir } from 'fs/promises';
import path from 'path';

export async function POST(req: NextRequest) {
  const { url, id, type } = await req.json();

  if (!url || !id || !type) {
    return NextResponse.json({ error: 'Missing url, id, or type' }, { status: 400 });
  }

  const ext = type === 'video' ? 'mp4' : 'png';
  const filename = `${id}.${ext}`;
  const assetsDir = path.join(process.cwd(), 'public', 'assets');
  await mkdir(assetsDir, { recursive: true });
  const filePath = path.join(assetsDir, filename);

  const response = await fetch(url);
  if (!response.ok) {
    return NextResponse.json({ error: 'Failed to download asset' }, { status: 502 });
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  await writeFile(filePath, buffer);

  const localUrl = `/assets/${filename}`;
  return NextResponse.json({ localUrl });
}

export async function DELETE(req: NextRequest) {
  const { id, type } = await req.json();

  if (!id || !type) {
    return NextResponse.json({ error: 'Missing id or type' }, { status: 400 });
  }

  const ext = type === 'video' ? 'mp4' : 'png';
  const filename = `${id}.${ext}`;
  const filePath = path.join(process.cwd(), 'public', 'assets', filename);

  try {
    await unlink(filePath);
  } catch {
    // File may not exist locally, that's fine
  }

  return NextResponse.json({ success: true });
}
