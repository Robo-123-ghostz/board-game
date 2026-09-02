'use client';

export const dynamic = 'force-dynamic';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useSocket } from '@/lib/socketContext';
import { createRoomSchema } from '@/lib/validations/room';
import { ServerSettingsModal } from '@/components/server/ServerSettingsModal';
import { ArrowLeft, User, AlertCircle, Loader2, Dices, Sparkles, PlusCircle } from 'lucide-react';

export default function CreateRoomPage() {
  const router = useRouter();
  const { createRoom, isConnected } = useSocket();
  const [playerName, setPlayerName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  React.useEffect(() => {
    // Always start fresh without old saved names
    setPlayerName('');
    if (typeof window !== 'undefined') {
      localStorage.removeItem('diabetes_last_player_name');
    }
  }, []);

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Zod Client Validation
    const validation = createRoomSchema.safeParse({ playerName });
    if (!validation.success) {
      setError(validation.error.errors[0]?.message || 'กรุณากรอกชื่อผู้เล่น');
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
    <main className="relative min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 bg-[#090c20] text-slate-100 overflow-x-hidden">
      {/* Background Radial Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-purple-900/25 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[450px] h-[450px] bg-indigo-900/20 rounded-full blur-[120px] pointer-events-none" />

      {/* Decorative Floating Sparkles */}
      <div className="absolute top-16 left-[15%] text-purple-400/40 animate-twinkle pointer-events-none">✦</div>
      <div className="absolute bottom-24 right-[18%] text-cyan-400/40 animate-twinkle pointer-events-none" style={{ animationDelay: '1.2s' }}>✦</div>

      <div className="relative z-10 w-full max-w-lg space-y-5">
        
        {/* Top Navigation & Status */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-400 hover:text-cyan-300 transition-colors font-semibold px-3.5 py-2 rounded-xl bg-[#0e1236]/80 border border-indigo-500/20 hover:border-indigo-400/50"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>กลับหน้าแรก</span>
          </Link>

          <ServerSettingsModal />
        </div>

        {/* Main Card Panel */}
        <div className="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-b from-[#12163b]/90 to-[#0c0f2b]/95 border border-indigo-500/30 shadow-2xl shadow-purple-950/60 space-y-6">
          
          {/* Header */}
          <div className="flex items-center gap-4 border-b border-indigo-900/50 pb-5">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-700 flex items-center justify-center text-white shadow-lg shadow-purple-600/40 shrink-0 border border-purple-300/30">
              <Dices className="w-8 h-8" />
            </div>
            <div className="text-left space-y-0.5">
              <h1 className="text-xl sm:text-2xl font-black text-white">
                สร้างห้องเกมใหม่
              </h1>
              <p className="text-xs text-slate-300/80 leading-relaxed">
                ตั้งชื่อของคุณเพื่อสร้างห้อง และรับ Room Code สำหรับชวนเพื่อน
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateRoom} className="space-y-5">
            {error && (
              <div className="p-3.5 rounded-2xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs sm:text-sm flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
                <div className="space-y-1.5 w-full">
                  <div className="font-semibold">{error}</div>
                  {error.includes('Socket Server') && (
                    <div className="text-xs text-slate-300 bg-slate-900/80 p-2.5 rounded-xl border border-indigo-900/80 space-y-1.5">
                      <p>💡 <b>วิธีแก้ไข:</b> หากใช้งานบนเครื่อง รันคำสั่ง <code className="text-cyan-300 font-mono">npm run dev</code> ใน Terminal</p>
                      <button
                        type="button"
                        onClick={() => setIsSettingsOpen(true)}
                        className="text-xs text-cyan-400 hover:text-cyan-300 underline font-semibold block cursor-pointer"
                      >
                        ⚙️ หรือกดที่นี่เพื่อตั้งค่า Socket Server URL
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            <ServerSettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} triggerButton={false} />

            {/* Player Name Input */}
            <div className="space-y-2 text-left">
              <label className="text-xs sm:text-sm font-bold text-slate-200 flex items-center gap-2">
                <User className="w-4 h-4 text-cyan-400" />
                <span>ชื่อผู้เล่น (Host)</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="เช่น หมอเบาหวาน, คุณเค"
                  maxLength={20}
                  autoFocus
                  className="w-full px-4 py-3.5 rounded-2xl bg-[#090d26] border border-indigo-900/80 text-white placeholder-slate-500 focus:bg-[#0b1030] focus:outline-none focus:ring-2 focus:ring-cyan-400/50 focus:border-cyan-400 transition-all font-semibold text-sm sm:text-base"
                />
                <Sparkles className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 pointer-events-none" />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-teal-500 via-emerald-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-slate-950 font-black text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-teal-500/30 hover:shadow-teal-500/50 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-slate-950" />
                  <span>กำลังสร้างห้อง...</span>
                </>
              ) : (
                <>
                  <PlusCircle className="w-5 h-5" />
                  <span>สร้างห้องเกมทันที</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Mascot Hint */}
        <div className="flex items-center justify-center gap-3 text-slate-400 text-xs text-center">
          <div className="w-7 h-7 relative animate-float">
            <Image
              src="/images/mascot.png"
              alt="มาสคอต"
              width={28}
              height={28}
              className="object-contain"
            />
          </div>
          <span>พร้อมเข้าสู่การผจญภัยและเรียนรู้ไปด้วยกัน!</span>
        </div>

      </div>
    </main>
  );
}


