'use client';

export const dynamic = 'force-dynamic';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSocket } from '@/lib/socketContext';
import { HowToPlayModal } from '@/components/game/HowToPlayModal';
import { BloodSugarGuideModal } from '@/components/game/BloodSugarGuideModal';
import { HealthCareGuideModal } from '@/components/game/HealthCareGuideModal';
import { DiabetesKnowledgeModal } from '@/components/game/DiabetesKnowledgeModal';
import {
  Heart,
  Activity,
  BookOpen,
  Users,
  Sparkles,
  Wifi,
  WifiOff,
  Settings,
  Server,
  RotateCcw,
  X,
  Check,
  HelpCircle,
  Play,
  ArrowRight,
  Gamepad2,
  Salad,
  Pill,
  Lightbulb,
  AlertTriangle,
  HeartPulse,
  Dices,
  Footprints,
  Apple,
  Droplets,
} from 'lucide-react';

export default function HomePage() {
  const { isConnected, activeServerUrl, customSocketUrl, setCustomSocketUrl, resetSocketUrl } = useSocket();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState(false);
  const [isBloodSugarModalOpen, setIsBloodSugarModalOpen] = useState(false);
  const [isHealthCareModalOpen, setIsHealthCareModalOpen] = useState(false);
  const [isDiabetesKnowledgeModalOpen, setIsDiabetesKnowledgeModalOpen] = useState(false);
  const [inputUrl, setInputUrl] = useState(customSocketUrl || '');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [mascotError, setMascotError] = useState(false);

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
    <main className="relative min-h-screen flex flex-col justify-between p-3 sm:p-6 lg:p-8 bg-[#090c20] text-slate-100 overflow-x-hidden selection:bg-purple-500 selection:text-white">
      {/* Background Magical Stardust & Glowing Radial Blobs */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-purple-900/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[500px] h-[500px] bg-indigo-900/25 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 left-1/3 w-[550px] h-[550px] bg-teal-900/20 rounded-full blur-[130px] pointer-events-none" />

      {/* Decorative Floating Sparkles */}
      <div className="absolute top-20 left-[15%] text-purple-400/40 animate-twinkle pointer-events-none">✦</div>
      <div className="absolute top-36 right-[22%] text-amber-300/50 animate-twinkle pointer-events-none" style={{ animationDelay: '1s' }}>✦</div>
      <div className="absolute bottom-40 left-[8%] text-cyan-400/40 animate-twinkle pointer-events-none" style={{ animationDelay: '1.5s' }}>✦</div>
      <div className="absolute top-1/2 right-[10%] text-pink-400/30 animate-twinkle pointer-events-none" style={{ animationDelay: '0.7s' }}>✦</div>

      {/* Floating Background Icons */}
      <div className="absolute top-28 right-8 text-slate-700/20 pointer-events-none hidden lg:block">
        <HeartPulse className="w-16 h-16 animate-float" />
      </div>
      <div className="absolute top-64 right-12 text-slate-700/20 pointer-events-none hidden lg:block">
        <Droplets className="w-14 h-14 animate-float" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col justify-between min-h-[92vh] space-y-6 sm:space-y-8">
        
        {/* ================= HEADER ================= */}
        <header className="flex items-center justify-between gap-4 py-2">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 p-0.5 shadow-lg shadow-purple-600/30 transition-transform group-hover:scale-105">
              <div className="w-full h-full bg-[#0d112d] rounded-[14px] flex items-center justify-center">
                <div className="relative flex items-center justify-center">
                  <div className="w-6 h-7 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg -rotate-12 transform shadow-sm border border-purple-300/40" />
                  <div className="absolute w-6 h-7 bg-gradient-to-br from-cyan-400 to-teal-500 rounded-lg rotate-6 transform shadow-sm border border-cyan-200/40 flex items-center justify-center">
                    <Sparkles className="w-3.5 h-3.5 text-white" />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col text-left">
              <span className="text-[11px] font-bold text-indigo-300 tracking-wider uppercase leading-none">
                เกมการ์ด
              </span>
              <span className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-100 to-cyan-200 drop-shadow-sm leading-tight">
                เบาหวาน
              </span>
            </div>
          </div>

          {/* Connection Status & Settings Pill */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleOpenSettings}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold backdrop-blur-xl border transition-all cursor-pointer shadow-lg active:scale-95 ${
                isConnected
                  ? 'bg-[#0f1838]/90 border-emerald-500/40 text-emerald-300 shadow-emerald-950/40 hover:border-emerald-400'
                  : 'bg-[#1e1022]/90 border-rose-500/40 text-rose-300 shadow-rose-950/40 hover:border-rose-400'
              }`}
              title="ตั้งค่าการเชื่อมต่อ Server"
            >
              {isConnected ? (
                <>
                  <Wifi className="w-4 h-4 text-emerald-400 animate-pulse" />
                  <span className="hidden sm:inline">เชื่อมต่อเซิร์ฟเวอร์แล้ว</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-4 h-4 text-rose-400 animate-bounce" />
                  <span>ยังไม่ได้เชื่อมต่อ</span>
                </>
              )}
              <Settings className="w-3.5 h-3.5 ml-1 text-slate-400 hover:text-white transition-colors" />
            </button>
          </div>
        </header>

        {/* ================= HERO & 6 CATEGORIES SHOWCASE ================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center py-2">
          {/* Left Hero Title & Tagline (5 cols) */}
          <div className="lg:col-span-5 text-left space-y-4">
            {/* Tag Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-900/60 border border-purple-500/40 text-purple-200 text-xs font-bold shadow-md shadow-purple-900/30">
              <Gamepad2 className="w-4 h-4 text-purple-400" />
              <span>เกมออนไลน์</span>
            </div>

            {/* Huge Heading */}
            <div className="space-y-1">
              <h1 className="text-3xl sm:text-5xl lg:text-5xl xl:text-6xl font-black text-white tracking-tight leading-[1.15]">
                ภารกิจพิชิต
              </h1>
              <div className="relative inline-block">
                <span className="text-4xl sm:text-6xl lg:text-6xl xl:text-7xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-300 drop-shadow-[0_0_35px_rgba(168,85,247,0.55)]">
                  เบาหวาน
                </span>
                <span className="absolute -top-2 -right-6 text-amber-300 text-xl animate-twinkle">✦</span>
                <span className="absolute top-1/2 -right-8 text-cyan-300 text-sm animate-twinkle" style={{ animationDelay: '1.2s' }}>✦</span>
              </div>
            </div>

            {/* Subtitle */}
            <p className="text-xs sm:text-sm text-slate-300/90 font-normal leading-relaxed max-w-lg">
              เรียนรู้ คุมระดับน้ำตาล และแบ่งปันอย่างสนุกสนาน ไปด้วยกันในรูปแบบการ์ดบอร์ดเกมออนไลน์
            </p>
          </div>

          {/* Right: 6 Glowing Category Cards (7 cols) */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 sm:gap-3">
              {/* 1. Food */}
              <div className="glow-card-green rounded-2xl p-3 sm:p-3.5 flex flex-col items-center justify-between text-center min-h-[110px] sm:min-h-[125px] transition-transform hover:-translate-y-1.5 cursor-default">
                <div className="w-10 h-10 rounded-full bg-emerald-950/40 flex items-center justify-center text-white mb-1 shadow-inner">
                  <Salad className="w-5 h-5 text-emerald-100" />
                </div>
                <span className="text-xs sm:text-sm font-black text-white tracking-wide">อาหาร</span>
              </div>

              {/* 2. Activity */}
              <div className="glow-card-blue rounded-2xl p-3 sm:p-3.5 flex flex-col items-center justify-between text-center min-h-[110px] sm:min-h-[125px] transition-transform hover:-translate-y-1.5 cursor-default">
                <div className="w-10 h-10 rounded-full bg-blue-950/40 flex items-center justify-center text-white mb-1 shadow-inner">
                  <Activity className="w-5 h-5 text-blue-100" />
                </div>
                <span className="text-xs sm:text-sm font-black text-white tracking-wide">กิจกรรม</span>
              </div>

              {/* 3. Medicine & Treatment */}
              <div className="glow-card-purple rounded-2xl p-3 sm:p-3.5 flex flex-col items-center justify-between text-center min-h-[110px] sm:min-h-[125px] transition-transform hover:-translate-y-1.5 cursor-default">
                <div className="w-10 h-10 rounded-full bg-purple-950/40 flex items-center justify-center text-white mb-1 shadow-inner">
                  <Pill className="w-5 h-5 text-purple-100" />
                </div>
                <span className="text-[11px] sm:text-xs font-black text-white tracking-tight leading-tight">
                  ยาและการรักษา
                </span>
              </div>

              {/* 4. Knowledge */}
              <div className="glow-card-amber rounded-2xl p-3 sm:p-3.5 flex flex-col items-center justify-between text-center min-h-[110px] sm:min-h-[125px] transition-transform hover:-translate-y-1.5 cursor-default">
                <div className="w-10 h-10 rounded-full bg-amber-950/40 flex items-center justify-center text-white mb-1 shadow-inner">
                  <Lightbulb className="w-5 h-5 text-amber-100" />
                </div>
                <span className="text-xs sm:text-sm font-black text-white tracking-wide">ความรู้</span>
              </div>

              {/* 5. Events */}
              <div className="glow-card-orange rounded-2xl p-3 sm:p-3.5 flex flex-col items-center justify-between text-center min-h-[110px] sm:min-h-[125px] transition-transform hover:-translate-y-1.5 cursor-default">
                <div className="w-10 h-10 rounded-full bg-orange-950/40 flex items-center justify-center text-white mb-1 shadow-inner">
                  <AlertTriangle className="w-5 h-5 text-orange-100" />
                </div>
                <span className="text-xs sm:text-sm font-black text-white tracking-wide">เหตุการณ์</span>
              </div>

              {/* 6. Complications */}
              <div className="glow-card-rose rounded-2xl p-3 sm:p-3.5 flex flex-col items-center justify-between text-center min-h-[110px] sm:min-h-[125px] transition-transform hover:-translate-y-1.5 cursor-default">
                <div className="w-10 h-10 rounded-full bg-rose-950/40 flex items-center justify-center text-white mb-1 shadow-inner">
                  <HeartPulse className="w-5 h-5 text-rose-100" />
                </div>
                <span className="text-[11px] sm:text-xs font-black text-white tracking-tight leading-tight">
                  ภาวะแทรกซ้อน
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 4 MIDDLE FEATURE CARDS ================= */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Blood Sugar Control */}
          <div className="relative rounded-3xl p-5 bg-gradient-to-b from-[#063346]/80 to-[#081b29]/90 border border-[#06b6d4]/40 shadow-[0_0_20px_rgba(6,182,212,0.15)] flex flex-col justify-between text-center hover:border-[#06b6d4] hover:shadow-[0_0_25px_rgba(6,182,212,0.3)] transition-all group min-h-[220px]">
            {/* Top Icon Badge */}
            <div className="w-12 h-12 rounded-full bg-[#06b6d4]/20 border border-[#06b6d4]/60 flex items-center justify-center mx-auto text-[#06b6d4] shadow-md shadow-[#06b6d4]/20 group-hover:scale-110 transition-transform">
              <Activity className="w-6 h-6" />
            </div>

            <div className="space-y-1 my-2">
              <h3 className="text-base font-black text-white group-hover:text-[#22d3ee] transition-colors">
                คุมระดับน้ำตาล
              </h3>
              <p className="text-xs text-slate-300/80 leading-relaxed">
                จัดการอาหาร ออกกำลังกาย และควบคุมน้ำตาลในเลือด
              </p>
            </div>

            <button
              onClick={() => setIsBloodSugarModalOpen(true)}
              className="w-full py-2.5 px-4 rounded-xl bg-[#08283b] hover:bg-[#06b6d4] text-[#22d3ee] hover:text-[#081b29] border border-[#06b6d4]/40 text-xs font-black flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <span>คลิกอ่านคู่มือ</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Card 2: Holistic Health */}
          <div className="relative rounded-3xl p-5 bg-gradient-to-b from-[#4a0e30]/80 to-[#220716]/90 border border-[#ec4899]/40 shadow-[0_0_20px_rgba(236,72,153,0.15)] flex flex-col justify-between text-center hover:border-[#ec4899] hover:shadow-[0_0_25px_rgba(236,72,153,0.3)] transition-all group min-h-[220px]">
            {/* Top Icon Badge */}
            <div className="w-12 h-12 rounded-full bg-[#ec4899]/20 border border-[#ec4899]/60 flex items-center justify-center mx-auto text-[#ec4899] shadow-md shadow-[#ec4899]/20 group-hover:scale-110 transition-transform">
              <Heart className="w-6 h-6 fill-current" />
            </div>

            <div className="space-y-1 my-2">
              <h3 className="text-base font-black text-white group-hover:text-[#f472b6] transition-colors">
                รักษาสุขภาพ
              </h3>
              <p className="text-xs text-slate-300/80 leading-relaxed">
                ดูแลสุขภาพกายและใจ เสริมพลังชีวิตที่ดี
              </p>
            </div>

            <button
              onClick={() => setIsHealthCareModalOpen(true)}
              className="w-full py-2.5 px-4 rounded-xl bg-[#330a21] hover:bg-[#ec4899] text-[#f472b6] hover:text-white border border-[#ec4899]/40 text-xs font-black flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <span>คลิกอ่านคู่มือ</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Card 3: Diabetes Knowledge */}
          <div className="relative rounded-3xl p-5 bg-gradient-to-b from-[#11245a]/80 to-[#0b1433]/90 border border-[#3b82f6]/40 shadow-[0_0_20px_rgba(59,130,246,0.15)] flex flex-col justify-between text-center hover:border-[#3b82f6] hover:shadow-[0_0_25px_rgba(59,130,246,0.3)] transition-all group min-h-[220px]">
            {/* Top Icon Badge */}
            <div className="w-12 h-12 rounded-full bg-[#3b82f6]/20 border border-[#3b82f6]/60 flex items-center justify-center mx-auto text-[#3b82f6] shadow-md shadow-[#3b82f6]/20 group-hover:scale-110 transition-transform">
              <BookOpen className="w-6 h-6" />
            </div>

            <div className="space-y-1 my-2">
              <h3 className="text-base font-black text-white group-hover:text-[#60a5fa] transition-colors">
                ความรู้เบาหวาน
              </h3>
              <p className="text-xs text-slate-300/80 leading-relaxed">
                เรียนรู้เรื่องเบาหวาน และวิธีการจัดการ
              </p>
            </div>

            <button
              onClick={() => setIsDiabetesKnowledgeModalOpen(true)}
              className="w-full py-2.5 px-4 rounded-xl bg-[#0c1840] hover:bg-[#3b82f6] text-[#60a5fa] hover:text-white border border-[#3b82f6]/40 text-xs font-black flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <span>คลิกอ่านคู่มือ</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Card 4: How to Play */}
          <div className="relative rounded-3xl p-5 bg-gradient-to-b from-[#3d270c]/80 to-[#1e1305]/90 border border-[#eab308]/40 shadow-[0_0_20px_rgba(234,179,8,0.15)] flex flex-col justify-between text-center hover:border-[#eab308] hover:shadow-[0_0_25px_rgba(234,179,8,0.3)] transition-all group min-h-[220px]">
            {/* Top Icon Badge */}
            <div className="w-12 h-12 rounded-full bg-[#eab308]/20 border border-[#eab308]/60 flex items-center justify-center mx-auto text-[#eab308] shadow-md shadow-[#eab308]/20 group-hover:scale-110 transition-transform">
              <HelpCircle className="w-6 h-6" />
            </div>

            <div className="space-y-1 my-2">
              <h3 className="text-base font-black text-white group-hover:text-[#facc15] transition-colors">
                วิธีการเล่น
              </h3>
              <p className="text-xs text-slate-300/80 leading-relaxed">
                เรียนรู้กติกาและวิธีการเล่น
              </p>
            </div>

            <button
              onClick={() => setIsHowToPlayOpen(true)}
              className="w-full py-2.5 px-4 rounded-xl bg-[#261807] hover:bg-[#eab308] text-[#facc15] hover:text-[#1e1305] border border-[#eab308]/40 text-xs font-black flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <span>คลิกอ่านคู่มือ</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* ================= BOTTOM ACTIONS ROW & MASCOT ================= */}
        <section className="relative pt-2">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            
            {/* Action Cards (9 Cols) */}
            <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* 1. Create Room Button */}
              <Link href="/create" prefetch={true} className="block group">
                <div className="relative overflow-hidden rounded-3xl p-5 sm:p-6 bg-gradient-to-r from-[#171b4a] to-[#12163b] border border-indigo-500/30 hover:border-indigo-400/80 shadow-lg shadow-indigo-950/50 hover:shadow-indigo-500/20 transition-all flex items-center justify-between gap-4 group-hover:-translate-y-1 cursor-pointer">
                  <div className="flex items-center gap-4">
                    {/* Illustrated 3D Purple Dice Icon */}
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-700 flex items-center justify-center text-white shadow-md shadow-purple-600/40 shrink-0 border border-purple-300/30 group-hover:rotate-6 transition-transform">
                      <Dices className="w-8 h-8" />
                    </div>

                    <div className="text-left space-y-0.5">
                      <h3 className="text-lg sm:text-xl font-black text-white group-hover:text-indigo-200 transition-colors">
                        สร้างห้องเกม
                      </h3>
                      <p className="text-xs text-slate-300/80">
                        สร้างห้องและเชิญเพื่อนมาเล่นด้วยกัน
                      </p>
                    </div>
                  </div>

                  {/* Circular Teal Action Button */}
                  <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-slate-950 shadow-lg shadow-teal-500/40 group-hover:scale-110 transition-transform shrink-0">
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </div>
                </div>
              </Link>

              {/* 2. Join Room Button */}
              <Link href="/join" prefetch={true} className="block group">
                <div className="relative overflow-hidden rounded-3xl p-5 sm:p-6 bg-gradient-to-r from-[#171b4a] to-[#12163b] border border-indigo-500/30 hover:border-indigo-400/80 shadow-lg shadow-indigo-950/50 hover:shadow-indigo-500/20 transition-all flex items-center justify-between gap-4 group-hover:-translate-y-1 cursor-pointer">
                  <div className="flex items-center gap-4">
                    {/* Illustrated Room Game Icon */}
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-800 flex items-center justify-center text-white shadow-md shadow-indigo-600/40 shrink-0 border border-indigo-300/30 group-hover:-rotate-6 transition-transform">
                      <Users className="w-8 h-8" />
                    </div>

                    <div className="text-left space-y-0.5">
                      <h3 className="text-lg sm:text-xl font-black text-white group-hover:text-purple-200 transition-colors">
                        เข้าร่วมห้อง
                      </h3>
                      <p className="text-xs text-slate-300/80">
                        ใส่รหัสห้องเพื่อเข้าร่วมเกม
                      </p>
                    </div>
                  </div>

                  {/* Circular Purple Action Button */}
                  <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-purple-500/40 group-hover:scale-110 transition-transform shrink-0">
                    <ArrowRight className="w-5 h-5" />
                  </div>
                </div>
              </Link>
            </div>

            {/* Mascot Character on Right (3 Cols) */}
            <div className="lg:col-span-3 flex items-center justify-center relative">
              <div className="relative w-36 h-36 sm:w-44 sm:h-44 animate-float flex items-center justify-center">
                {/* Mascot Glow Aura */}
                <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/30 to-cyan-400/30 rounded-full blur-2xl -z-10" />
                {!mascotError ? (
                  <Image
                    src="/images/mascot.png"
                    alt="มาสคอตน้องหยดน้ำผู้พิชิตเบาหวาน"
                    width={180}
                    height={180}
                    priority
                    onError={() => setMascotError(true)}
                    className="object-contain drop-shadow-[0_15px_25px_rgba(168,85,247,0.4)]"
                  />
                ) : (
                  /* Cute Vector Mascot Fallback */
                  <div className="relative w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center drop-shadow-[0_15px_25px_rgba(6,182,212,0.45)]">
                    <svg viewBox="0 0 200 220" className="w-full h-full">
                      <defs>
                        <linearGradient id="waterDropGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#38bdf8" />
                          <stop offset="50%" stopColor="#06b6d4" />
                          <stop offset="100%" stopColor="#2563eb" />
                        </linearGradient>
                        <linearGradient id="crownGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#fde047" />
                          <stop offset="100%" stopColor="#eab308" />
                        </linearGradient>
                        <radialGradient id="highlightGrad" cx="30%" cy="30%" r="40%">
                          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
                          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                        </radialGradient>
                      </defs>
                      {/* Crown */}
                      <path
                        d="M80,35 L88,15 L100,28 L112,15 L120,35 Z"
                        fill="url(#crownGrad)"
                        stroke="#ca8a04"
                        strokeWidth="2"
                        strokeLinejoin="round"
                      />
                      <circle cx="88" cy="15" r="3" fill="#fef08a" />
                      <circle cx="100" cy="28" r="3" fill="#fef08a" />
                      <circle cx="112" cy="15" r="3" fill="#fef08a" />

                      {/* Drop Body */}
                      <path
                        d="M100,25 C100,25 40,110 40,150 C40,185 67,210 100,210 C133,210 160,185 160,150 C160,110 100,25 100,25 Z"
                        fill="url(#waterDropGrad)"
                      />
                      {/* Body Highlight */}
                      <ellipse cx="78" cy="120" rx="14" ry="24" transform="rotate(-25 78 120)" fill="url(#highlightGrad)" />

                      {/* Eyes */}
                      <ellipse cx="82" cy="145" rx="7" ry="10" fill="#0f172a" />
                      <ellipse cx="118" cy="145" rx="7" ry="10" fill="#0f172a" />
                      {/* Eye Highlights */}
                      <circle cx="80" cy="142" r="3.5" fill="#ffffff" />
                      <circle cx="84" cy="148" r="1.5" fill="#ffffff" />
                      <circle cx="116" cy="142" r="3.5" fill="#ffffff" />
                      <circle cx="120" cy="148" r="1.5" fill="#ffffff" />

                      {/* Rosy Cheeks */}
                      <circle cx="70" cy="158" r="7" fill="#fb7185" opacity="0.6" />
                      <circle cx="130" cy="158" r="7" fill="#fb7185" opacity="0.6" />

                      {/* Happy Smile */}
                      <path
                        d="M92,156 Q100,166 108,156"
                        fill="none"
                        stroke="#0f172a"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />

                      {/* Sparkles */}
                      <path
                        d="M150,85 Q158,85 158,77 Q158,85 166,85 Q158,85 158,93 Q158,85 150,85 Z"
                        fill="#fef08a"
                      />
                    </svg>
                  </div>
                )}
              </div>
            </div>

          </div>
        </section>

      </div>

      {/* ================= MODALS ================= */}
      {/* How to Play Modal */}
      <HowToPlayModal isOpen={isHowToPlayOpen} onClose={() => setIsHowToPlayOpen(false)} />

      {/* Blood Sugar Guide Modal */}
      <BloodSugarGuideModal isOpen={isBloodSugarModalOpen} onClose={() => setIsBloodSugarModalOpen(false)} />

      {/* Holistic Health Care Guide Modal */}
      <HealthCareGuideModal isOpen={isHealthCareModalOpen} onClose={() => setIsHealthCareModalOpen(false)} />

      {/* Diabetes Knowledge Modal */}
      <DiabetesKnowledgeModal isOpen={isDiabetesKnowledgeModalOpen} onClose={() => setIsDiabetesKnowledgeModalOpen(false)} />

      {/* Server Connection Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md bg-[#0d1130] border border-indigo-500/30 rounded-3xl p-6 shadow-2xl space-y-5 text-left text-slate-100">
            <button
              onClick={() => setIsSettingsOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-indigo-900/60 pb-3">
              <div className="p-2.5 rounded-2xl bg-indigo-950/80 text-cyan-400 border border-indigo-500/30">
                <Server className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">ตั้งค่า Socket Server URL</h3>
                <p className="text-xs text-slate-400">ระบุ URL สำหรับเชื่อมต่อระบบห้องเล่นเกม</p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-300">
                <span>สถานะปัจจุบัน:</span>
                <span
                  className={`font-semibold px-2.5 py-0.5 rounded-full border ${
                    isConnected
                      ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40'
                      : 'bg-rose-950/60 text-rose-300 border-rose-500/40'
                  }`}
                >
                  {isConnected ? '🟢 เชื่อมต่อแล้ว' : '🔴 ไม่ได้เชื่อมต่อ'}
                </span>
              </div>
              {activeServerUrl && (
                <div className="text-slate-400 truncate">
                  Active Endpoint: <code className="text-cyan-300 bg-slate-900 px-1.5 py-0.5 rounded font-mono">{activeServerUrl}</code>
                </div>
              )}
            </div>

            <form onSubmit={handleSaveUrl} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Server Socket.IO URL
                </label>
                <input
                  type="url"
                  placeholder="https://your-backend.onrender.com"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-900/90 border border-indigo-900/80 rounded-xl text-slate-100 placeholder-slate-500 focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs sm:text-sm font-mono"
                />
                <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
                  * หากรันบนเครื่องตัวเอง ระบบจะเชื่อมต่อกับ Localhost ให้อัตโนมัติ
                </p>
              </div>

              {saveSuccess && (
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs font-medium">
                  <Check className="w-4 h-4" />
                  <span>บันทึกตั้งค่าเรียบร้อยแล้ว กำลังเชื่อมต่อ...</span>
                </div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition-all cursor-pointer"
                >
                  บันทึกและเชื่อมต่อ
                </button>
                <button
                  type="button"
                  onClick={handleResetUrl}
                  className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                  title="รีเซ็ตกลับเป็นค่าเริ่มต้น"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>รีเซ็ต</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer Info */}
      <footer className="relative z-10 text-[11px] text-slate-500 text-center font-light pt-2">
        ภารกิจพิชิตเบาหวาน &copy; 2026 — Diabetes Conquest Mission
      </footer>
    </main>
  );
}


