'use client';

export const dynamic = 'force-dynamic';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSocket } from '@/lib/socketContext';
import { Button } from '@/components/ui/button';
import { joinRoomSchema } from '@/lib/validations/room';
import { ServerSettingsModal } from '@/components/server/ServerSettingsModal';
import { LogIn, ArrowLeft, User, KeyRound, AlertCircle, Loader2 } from 'lucide-react';

export default function JoinRoomPage() {
  const router = useRouter();
  const { joinRoom, isConnected } = useSocket();
  const [roomCode, setRoomCode] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const searchParams = new URLSearchParams(window.location.search);
      const codeParam = searchParams.get('code') || searchParams.get('roomCode');
      if (codeParam) {
        setRoomCode(codeParam.trim().toUpperCase());
      }
    }
  }, []);

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Zod Client Validation
    const validation = joinRoomSchema.safeParse({ roomCode, playerName });
    if (!validation.success) {
      setError(validation.error.errors[0]?.message || 'ข้อมูลไม่ถูกต้อง');
      return;
    }

    setIsLoading(true);

    const res = await joinRoom(validation.data.roomCode, validation.data.playerName);
    setIsLoading(false);

    if (!res.success || !res.roomCode) {
      setError(res.error || 'ไม่สามารถเข้าร่วมห้องได้');
      return;
    }

    // Redirect to Lobby
    router.push(`/room/${res.roomCode}`);
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black">
      <div className="w-full max-w-md">
        
        {/* Back Link */}
        <button
          onClick={() => router.push('/')}
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-sky-300 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>กลับหน้าแรก</span>
        </button>

        {/* Card Panel */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-sky-500/30 shadow-2xl space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h1 className="text-2xl font-bold text-sky-300 flex items-center gap-2">
                <LogIn className="w-6 h-6 text-sky-400" />
                เข้าร่วมห้องเกม
              </h1>
              <ServerSettingsModal />
            </div>
            <p className="text-sm text-slate-300">
              กรอก รหัสห้อง (5 ตัวอักษร) และ ชื่อของคุณ เพื่อเข้าร่วมการแข่งขัน
            </p>
          </div>

          <form onSubmit={handleJoinRoom} className="space-y-5">
            {error && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                <div className="space-y-1.5 w-full">
                  <div className="font-semibold">{error}</div>
                  {error.includes('Socket Server') && (
                    <div className="text-xs text-slate-300 bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 space-y-1.5">
                      <p>💡 <b>วิธีแก้ไข:</b> หากใช้งานบนเครื่อง รันคำสั่ง <code className="text-sky-300 font-mono">npm run dev</code> ใน Terminal</p>
                      <button
                        type="button"
                        onClick={() => setIsSettingsOpen(true)}
                        className="text-xs text-sky-400 hover:text-sky-300 underline font-medium block"
                      >
                        ⚙️ หรือกดที่นี่เพื่อตั้งค่า Socket Server URL (เช่น Render / Tunnel URL)
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            <ServerSettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} triggerButton={false} />

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-sky-400" />
                รหัสห้อง (Room Code)
              </label>
              <input
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                placeholder="เช่น A7K92"
                maxLength={5}
                autoFocus
                className="w-full px-4 py-3 rounded-xl bg-slate-900/80 border border-slate-700 text-white font-mono text-center tracking-widest text-lg uppercase placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500 transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
                <User className="w-4 h-4 text-sky-400" />
                ชื่อผู้เล่น
              </label>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="เช่น ผู้ท้าชิง 1"
                maxLength={20}
                className="w-full px-4 py-3 rounded-xl bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500 transition-all"
              />
            </div>

            <Button
              type="submit"
              size="lg"
              variant="secondary"
              disabled={isLoading}
              className="w-full gap-2 py-3.5 text-base font-semibold"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>กำลังตรวจสอบห้อง...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  <span>เข้าร่วมห้อง</span>
                </>
              )}
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}
