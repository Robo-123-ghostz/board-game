import { NextResponse } from 'next/server';
import { roomManager } from '@/server/room/roomStore';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
}
