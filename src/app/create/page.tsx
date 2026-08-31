'use client';

export const dynamic = 'force-dynamic';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSocket } from '@/lib/socketContext';
import { Button } from '@/components/ui/button';
import { createRoomSchema } from '@/lib/validations/room';
import { ServerSettingsModal } from '@/components/server/ServerSettingsModal';
import { PlusCircle, ArrowLeft, User, AlertCircle, Loader2 } from 'lucide-react';

export default function CreateRoomPage() {
  const router = useRouter();
  const { createRoom, isConnected } = useSocket();
  const [playerName, setPlayerName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Zod Client Validation
    const validation = createRoomSchema.safeParse({ playerName });
    if (!validation.success) {
      setError(validation.error.errors[0]?.message || 'ข้อมูลไม่ถูกต้อง');
      return;
    }

    setIsLoading(true);

    const res = await createRoom(validation.data.playerName);
    setIsLoading(false);

    if (!res.success || !res.roomCode) {
      setError(res.error || 'ไม่สามารถสร้างห้องได้');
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
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-teal-300 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>กลับหน้าแรก</span>
        </button>

        {/* Card Panel */}
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-teal-500/30 shadow-2xl space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h1 className="text-2xl font-bold text-teal-300 flex items-center gap-2">
                <PlusCircle className="w-6 h-6 text-teal-400" />
                สร้างห้องเกมใหม่
              </h1>
              <ServerSettingsModal />
            </div>
            <p className="text-sm text-slate-300">
              ตั้งชื่อของคุณเพื่อสร้างห้อง และรับ Room Code สำหรับชวนเพื่อน
            </p>
          </div>

          <form onSubmit={handleCreateRoom} className="space-y-5">
            {error && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                <div className="space-y-1.5 w-full">
                  <div className="font-semibold">{error}</div>
                  {error.includes('Socket Server') && (
                    <div className="text-xs text-slate-300 bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 space-y-1.5">
                      <p>💡 <b>วิธีแก้ไข:</b> หากใช้งานบนเครื่อง รันคำสั่ง <code className="text-teal-300 font-mono">npm run dev</code> ใน Terminal</p>
                      <button
                        type="button"
                        onClick={() => setIsSettingsOpen(true)}
                        className="text-xs text-teal-400 hover:text-teal-300 underline font-medium block"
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
                <User className="w-4 h-4 text-teal-400" />
                ชื่อผู้เล่น (Host)
              </label>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="เช่น หมอเบาหวาน, คุณเค"
                maxLength={20}
                autoFocus
                className="w-full px-4 py-3 rounded-xl bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 transition-all"
              />
            </div>

            <Button
              type="submit"
              size="lg"
              variant="primary"
              disabled={isLoading}
              className="w-full gap-2 py-3.5 text-base font-semibold"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>กำลังสร้างห้อง...</span>
                </>
              ) : (
                <>
                  <PlusCircle className="w-5 h-5" />
                  <span>สร้างห้อง</span>
                </>
              )}
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}
