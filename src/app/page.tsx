'use client';

export const dynamic = 'force-dynamic';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useSocket } from '@/lib/socketContext';
import {
  Heart,
  Activity,
  BookOpen,
  Users,
  PlusCircle,
  LogIn,
  Sparkles,
  Wifi,
  WifiOff,
  Settings,
  Server,
  RotateCcw,
  X,
  Check,
} from 'lucide-react';

export default function HomePage() {
  const { isConnected, activeServerUrl, customSocketUrl, setCustomSocketUrl, resetSocketUrl } = useSocket();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [inputUrl, setInputUrl] = useState(customSocketUrl || '');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleOpenSettings = () => {
    setInputUrl(customSocketUrl || activeServerUrl || '');
    setSaveSuccess(false);
    setIsSettingsOpen(true);
  };

  const handleSaveUrl = (e: React.FormEvent) => {
    e.preventDefault();
    setCustomSocketUrl(inputUrl);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleResetUrl = () => {
    resetSocketUrl();
    setInputUrl('');
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-center p-4 sm:p-8 overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black">
      {/* Top Bar: Connection Status & Settings */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 flex items-center gap-3">
        <button
          onClick={handleOpenSettings}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium backdrop-blur-md border transition-all ${
            isConnected
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300 hover:bg-rose-500/20'
          }`}
          title="ตั้งค่าการเชื่อมต่อ Server"
        >
          {isConnected ? (
            <>
              <Wifi className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span className="hidden sm:inline">เชื่อมต่อสำเร็จ</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3.5 h-3.5 text-rose-400" />
              <span>ยังไม่ได้เชื่อมต่อ</span>
            </>
          )}
          <Settings className="w-3.5 h-3.5 ml-1 opacity-70 hover:opacity-100" />
        </button>
      </div>

      {/* Background Animated Gradient Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-10 w-[350px] h-[350px] bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Content Container */}
      <div className="relative z-10 w-full max-w-4xl flex flex-col items-center text-center space-y-8">
        {/* Subtitle Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs sm:text-sm font-medium backdrop-blur-md shadow-lg transition-all">
          <Sparkles className="w-4 h-4 text-teal-400 animate-spin" style={{ animationDuration: '6s' }} />
          <span>เกมออนไลน์ Multiplayer Card Board Game</span>
        </div>

        {/* Hero Game Title */}
        <div className="space-y-4 transition-all">
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight bg-gradient-to-r from-teal-300 via-emerald-400 to-cyan-300 bg-clip-text text-transparent drop-shadow-sm">
            ภารกิจพิชิตเบาหวาน
          </h1>
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-light leading-relaxed">
            เรียนรู้ คุมระดับน้ำตาล และแข่งขันวางแผนสุขภาพไปด้วยกันในรูปแบบการ์ดบอร์ดเกมเรียลไทม์
          </p>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 w-full max-w-3xl my-4 transition-all">
          <div className="glass-card p-4 rounded-2xl flex flex-col items-center justify-center space-y-2 border border-slate-800 hover:border-teal-500/40 transition-colors">
            <Activity className="w-6 h-6 text-teal-400" />
            <span className="text-xs sm:text-sm font-medium text-slate-300">คุมระดับน้ำตาล</span>
          </div>
          <div className="glass-card p-4 rounded-2xl flex flex-col items-center justify-center space-y-2 border border-slate-800 hover:border-emerald-500/40 transition-colors">
            <Heart className="w-6 h-6 text-rose-400" />
            <span className="text-xs sm:text-sm font-medium text-slate-300">รักษาสุขภาพ</span>
          </div>
          <div className="glass-card p-4 rounded-2xl flex flex-col items-center justify-center space-y-2 border border-slate-800 hover:border-cyan-500/40 transition-colors">
            <BookOpen className="w-6 h-6 text-sky-400" />
            <span className="text-xs sm:text-sm font-medium text-slate-300">ความรู้เบาหวาน</span>
          </div>
          <div className="glass-card p-4 rounded-2xl flex flex-col items-center justify-center space-y-2 border border-slate-800 hover:border-amber-500/40 transition-colors">
            <Users className="w-6 h-6 text-amber-400" />
            <span className="text-xs sm:text-sm font-medium text-slate-300">Multiplayer 3-6 คน</span>
          </div>
        </div>

        {/* Main Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full max-w-md transition-all">
          <a href="/create" className="w-full">
            <Button
              size="lg"
              variant="primary"
              className="w-full gap-2 shadow-teal-500/30 hover:shadow-teal-500/50 text-lg py-4"
            >
              <PlusCircle className="w-5 h-5" />
              <span>สร้างห้อง</span>
            </Button>
          </a>

          <a href="/join" className="w-full">
            <Button
              size="lg"
              variant="secondary"
              className="w-full gap-2 shadow-sky-500/30 hover:shadow-sky-500/50 text-lg py-4"
            >
              <LogIn className="w-5 h-5" />
              <span>เข้าร่วมห้อง</span>
            </Button>
          </a>
        </div>
      </div>

      {/* Server Connection Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5 text-left">
            <button
              onClick={() => setIsSettingsOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
              <div className="p-2 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
                <Server className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-100">ตั้งค่า Socket Server URL</h3>
                <p className="text-xs text-slate-400">ระบุ URL สำหรับเชื่อมต่อระบบห้องเล่นเกม</p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-300">
                <span>สถานะปัจจุบัน:</span>
                <span
                  className={`font-semibold px-2 py-0.5 rounded-md ${
                    isConnected
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  }`}
                >
                  {isConnected ? '🟢 เชื่อมต่อแล้ว' : '🔴 ไม่ได้เชื่อมต่อ'}
                </span>
              </div>
              {activeServerUrl && (
                <div className="text-slate-400 truncate">
                  Active Endpoint: <code className="text-teal-300 bg-slate-800/80 px-1.5 py-0.5 rounded">{activeServerUrl}</code>
                </div>
              )}
            </div>

            <form onSubmit={handleSaveUrl} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Server Socket.IO URL (เช่น Cloud Server / Tunnel URL)
                </label>
                <input
                  type="url"
                  placeholder="https://your-backend.onrender.com หรือ https://xxxx.loca.lt"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500 text-xs sm:text-sm"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  * หากใช้งานผ่าน Netlify ให้ใส่ URL ของเซิร์ฟเวอร์ที่เป็น HTTPS (เช่น Render, Ngrok หรือ LocalTunnel)
                </p>
              </div>

              {saveSuccess && (
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs">
                  <Check className="w-4 h-4" />
                  <span>บันทึกตั้งค่าเรียบร้อยแล้ว กำลังเชื่อมต่อ...</span>
                </div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <Button type="submit" variant="primary" size="sm" className="flex-1 text-xs py-2.5">
                  บันทึกและเชื่อมต่อ
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleResetUrl}
                  className="text-xs py-2.5 gap-1 text-slate-400 hover:text-white"
                  title="รีเซ็ตกลับเป็นค่าเริ่มต้น"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>รีเซ็ต</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer Info */}
      <footer className="absolute bottom-4 text-xs text-slate-500 text-center">
        ภารกิจพิชิตเบาหวาน &copy; 2026 — STEP 3 Engine Ready
      </footer>
    </main>
  );
}

