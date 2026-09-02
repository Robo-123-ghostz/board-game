'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import {
  BookOpen,
  X,
  Heart,
  Activity,
  Award,
  Apple,
  Dumbbell,
  Pill,
  HelpCircle,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  Trophy,
  Users,
  CheckCircle2,
  HeartPulse,
  Utensils,
  Moon,
  Droplets,
  Salad,
  Clock,
  UtensilsCrossed,
  Smile,
  ShieldAlert,
  Timer,
  Wind,
  Stethoscope,
  Syringe,
  Baby,
  HeartCrack,
  Table,
  Brain,
  Scale,
  Flame,
} from 'lucide-react';

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type TabType = 'overview' | 'sugarGuide' | 'healthGuide' | 'diabetesGuide' | 'cards' | 'turn' | 'rules';

export function HowToPlayModal({ isOpen, onClose }: HowToPlayModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-sm animate-fade-in">
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 15 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-2xl bg-[#0f172a] border border-slate-700/70 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-slate-200"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/95">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                  <span>คู่มือและวิธีการเล่นเกม</span>
                  <span className="text-[11px] bg-slate-800 text-teal-300 border border-slate-700 font-semibold px-2 py-0.5 rounded-full">
                    ภารกิจพิชิตเบาหวาน
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-400">กฎ กติกา และคำแนะนำการเล่นบอร์ดเกม</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1.5 px-4 pt-3 pb-2 border-b border-slate-800 bg-slate-900/90 overflow-x-auto text-xs sm:text-sm scrollbar-none">
            <button
              onClick={() => setActiveTab('overview')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-semibold transition-all shrink-0 cursor-pointer ${
                activeTab === 'overview'
                  ? 'bg-slate-800 text-teal-300 border border-teal-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>ภาพรวม & กติกา</span>
            </button>

            <button
              onClick={() => setActiveTab('turn')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-semibold transition-all shrink-0 cursor-pointer ${
                activeTab === 'turn'
                  ? 'bg-slate-800 text-teal-300 border border-teal-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Activity className="w-4 h-4 text-teal-400" />
              <span>วิธีเล่นในแต่ละรอบ</span>
            </button>

            <button
              onClick={() => setActiveTab('cards')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-semibold transition-all shrink-0 cursor-pointer ${
                activeTab === 'cards'
                  ? 'bg-slate-800 text-purple-300 border border-purple-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>ประเภทการ์ด (6 ประเภท)</span>
            </button>

            <button
              onClick={() => setActiveTab('rules')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-semibold transition-all shrink-0 cursor-pointer ${
                activeTab === 'rules'
                  ? 'bg-slate-800 text-amber-300 border border-amber-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>เกณฑ์ตัดสินแพ้-ชนะ</span>
            </button>

            <button
              onClick={() => setActiveTab('sugarGuide')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-semibold transition-all shrink-0 cursor-pointer ${
                activeTab === 'sugarGuide'
                  ? 'bg-slate-800 text-sky-300 border border-sky-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <HeartPulse className="w-4 h-4 text-sky-400" />
              <span>คุมน้ำตาล</span>
            </button>

            <button
              onClick={() => setActiveTab('healthGuide')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-semibold transition-all shrink-0 cursor-pointer ${
                activeTab === 'healthGuide'
                  ? 'bg-slate-800 text-rose-300 border border-rose-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Heart className="w-4 h-4 text-rose-400" />
              <span>รักษาสุขภาพ</span>
            </button>

            <button
              onClick={() => setActiveTab('diabetesGuide')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-semibold transition-all shrink-0 cursor-pointer ${
                activeTab === 'diabetesGuide'
                  ? 'bg-slate-800 text-indigo-300 border border-indigo-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <BookOpen className="w-4 h-4 text-indigo-400" />
              <span>ความรู้เบาหวาน</span>
            </button>
          </div>

          {/* Tab Content Area (Scrollable) */}
          <div className="p-5 sm:p-6 overflow-y-auto space-y-4 sm:space-y-5 text-slate-200 text-sm sm:text-base leading-relaxed bg-[#0b1120]">
            {/* 1. OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-4 animate-fade-in">
                {/* Header Banner */}
                <div className="p-5 rounded-2xl bg-[#1e293b]/70 border border-slate-700/60 flex items-start gap-3.5 shadow-sm">
                  <Sparkles className="w-6 h-6 text-teal-400 shrink-0 mt-1" />
                  <div className="space-y-1">
                    <h3 className="font-bold text-white text-base sm:text-lg">
                      วิธีการเล่นเกม & เป้าหมายหลัก
                    </h3>
                    <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                      ผู้เล่นทุกคนจะได้รับแต้มคะแนนเริ่มต้นคนละ <strong className="text-teal-300">100 คะแนน</strong> โดยเป้าหมายของเกมคือการบริหารจัดการการ์ดในมือ เพื่อรักษาระดับคะแนนให้อยู่ <strong className="text-amber-300">ใกล้เคียง 100 มากที่สุด</strong> เมื่อเล่นครบ 7 - 10 รอบ ผู้ที่ใกล้ 100 ที่สุดจะเป็นผู้ชนะ!
                    </p>
                  </div>
                </div>

                {/* 4 Feature Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-700/60 flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-teal-950/80 text-teal-400 border border-teal-500/30 shrink-0">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-white text-sm sm:text-base">จำนวนผู้เล่น</div>
                      <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                        ใช้ผู้เล่น <strong className="text-white">3 – 6 คน</strong> (หรือสามารถเล่นร่วมกับบอท AI ได้)
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-700/60 flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-cyan-950/80 text-cyan-400 border border-cyan-500/30 shrink-0">
                      <Activity className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-white text-sm sm:text-base">คะแนนเริ่มต้น</div>
                      <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                        ทุกคนจะมีแต้มคะแนนของตัวเองเริ่มต้นคนละ <strong className="text-cyan-300 font-bold">100 คะแนน</strong>
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-700/60 flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-purple-950/80 text-purple-400 border border-purple-500/30 shrink-0">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-white text-sm sm:text-base">การแจกไพ่เริ่มต้น</div>
                      <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                        เมื่อเริ่มเกม ให้ทุกคนจั่วไพ่ขึ้นมาคนละ <strong className="text-purple-300 font-bold">4 ใบ</strong>
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-700/60 flex items-start gap-3">
                    <div className="p-2.5 rounded-xl bg-amber-950/80 text-amber-400 border border-amber-500/30 shrink-0">
                      <Timer className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-white text-sm sm:text-base">รอบการแข่งขัน</div>
                      <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                        เกมจะเล่นทั้งหมด <strong className="text-amber-300 font-bold">7 – 10 รอบ</strong>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Deck explanation */}
                <div className="p-4 rounded-2xl bg-[#1e293b]/70 border border-slate-700/60 space-y-2">
                  <div className="font-bold text-white flex items-center gap-2 text-sm sm:text-base">
                    <Sparkles className="w-5 h-5 text-amber-400" />
                    <span>ระบบกองไพ่ในเกม</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    จะแบ่งไพ่ออกเป็น <strong>2 กอง</strong> คือ <strong className="text-teal-300">กองไพ่จั่ว</strong> (สำหรับจั่วการ์ดใหม่เข้ามือ) และ <strong className="text-rose-300">กองไพ่ทิ้ง</strong> (สำหรับการ์ดที่เล่นแล้วหรือทิ้ง) โดยในแต่ละรอบ ผู้เล่นหนึ่งคนจะจั่วไพ่ขึ้นมา 1 ใบ และทิ้ง/เล่น 1 ใบในมือ
                  </p>
                </div>
              </div>
            )}

            {/* 2. TURN FLOW TAB */}
            {activeTab === 'turn' && (
              <div className="space-y-4 animate-fade-in">
                <div className="p-4 rounded-2xl bg-[#1e293b]/70 border border-slate-700/60">
                  <h3 className="font-bold text-white text-base mb-1">
                    ขั้นตอนการเล่นในแต่ละรอบ (Turn Sequence)
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300">
                    ในแต่ละรอบการเล่น ผู้เล่นแต่ละคนจะดำเนินตามลำดับขั้นตอนดังนี้:
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-900/90 border border-slate-700/60">
                    <div className="w-8 h-8 rounded-full bg-teal-500 text-slate-950 font-bold flex items-center justify-center shrink-0 text-sm">
                      1
                    </div>
                    <div className="space-y-1">
                      <div className="font-bold text-white text-sm sm:text-base">จั่วไพ่ขึ้นมา 1 ใบ</div>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        เมื่อถึงรอบของตัวเอง ให้กดปุ่ม <strong>&quot;🃏 จั่วการ์ด&quot;</strong> เพื่อจั่วไพ่ขึ้นมา 1 ใบจากกองไพ่จั่วเข้าสู่มือ
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-900/90 border border-slate-700/60">
                    <div className="w-8 h-8 rounded-full bg-teal-500 text-slate-950 font-bold flex items-center justify-center shrink-0 text-sm">
                      2
                    </div>
                    <div className="space-y-1">
                      <div className="font-bold text-white text-sm sm:text-base">ทิ้งหรือลงเล่นไพ่ 1 ใบในมือ</div>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        เลือกไพ่ในมือ 1 ใบเพื่อลงเล่นหรือทิ้งลงกองไพ่ทิ้ง โดยผลของการ์ดจะช่วยเพิ่มหรือลดคะแนนของตัวเอง ให้ขยับเข้าใกล้เป้าหมาย 100 คะแนน
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-900/90 border border-slate-700/60">
                    <div className="w-8 h-8 rounded-full bg-amber-500 text-slate-950 font-bold flex items-center justify-center shrink-0 text-sm">
                      3
                    </div>
                    <div className="space-y-1">
                      <div className="font-bold text-white text-sm sm:text-base flex items-center gap-2">
                        <span>ตอบคำถามเมื่อเจอการ์ดความรู้</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-500/40">
                          กฎพิเศษ
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        ถ้าจั่วขึ้นมาหรือเล่นแล้วเจอการ์ดความรู้:
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                        <div className="p-2.5 rounded-xl bg-teal-950/60 border border-teal-500/40 text-xs sm:text-sm">
                          <strong className="text-teal-300">✅ ตอบถูก:</strong> ได้รับโบนัส <strong className="text-white">+5 คะแนน</strong>
                        </div>
                        <div className="p-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-xs sm:text-sm">
                          <strong className="text-slate-300">❌ ตอบไม่ถูก:</strong> ไม่ได้บวกคะแนน (ไม่เสียคะแนน)
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-900/90 border border-slate-700/60">
                    <div className="w-8 h-8 rounded-full bg-teal-500 text-slate-950 font-bold flex items-center justify-center shrink-0 text-sm">
                      4
                    </div>
                    <div className="space-y-1">
                      <div className="font-bold text-white text-sm sm:text-base">กดจบเทิร์นส่งต่อผู้เล่นถัดไป</div>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        เมื่อจัดการไพ่ในมือเสร็จสิ้น ให้กดปุ่ม <strong>&quot;🔄 จบเทิร์น&quot;</strong> เพื่อส่งต่อรอบการเล่นไปยังผู้เล่นคนถัดไปตามลำดับ
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 3. CARDS TAB (6 TYPES) */}
            {activeTab === 'cards' && (
              <div className="space-y-4 animate-fade-in">
                <div className="p-4 rounded-2xl bg-[#1e293b]/70 border border-slate-700/60">
                  <h3 className="font-bold text-white text-base mb-1">
                    ประเภทการ์ดในเกม (แบ่งออกเป็น 6 ประเภท)
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300">
                    การ์ดแต่ละประเภทมีหน้าที่และผลต่อคะแนนสุขภาพของผู้เล่นที่แตกต่างกัน:
                  </p>
                </div>

                <div className="space-y-3">
                  {/* 1. Food */}
                  <div className="p-4 rounded-2xl border border-slate-700/60 bg-slate-900/90 flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-emerald-950/80 text-emerald-400 border border-emerald-500/30 shrink-0">
                      <Apple className="w-5 h-5" />
                    </div>
                    <div className="space-y-1 text-xs sm:text-sm">
                      <div className="font-bold text-white text-sm sm:text-base flex items-center gap-2">
                        <span>1. การ์ดอาหาร (Food)</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed">
                        จะมีการ์ดอาหารที่ดีต่อสุขภาพและไม่ดีต่อสุขภาพ เพื่อเพิ่มและลดคะแนน (เช่น ผักใบเขียวช่วยคุมน้ำตาล ส่วนของหวานหรือแป้งสูงจะเพิ่มคะแนนน้ำตาล)
                      </p>
                    </div>
                  </div>

                  {/* 2. Activity */}
                  <div className="p-4 rounded-2xl border border-slate-700/60 bg-slate-900/90 flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-blue-950/80 text-blue-400 border border-blue-500/30 shrink-0">
                      <Dumbbell className="w-5 h-5" />
                    </div>
                    <div className="space-y-1 text-xs sm:text-sm">
                      <div className="font-bold text-white text-sm sm:text-base flex items-center gap-2">
                        <span>2. การ์ดกิจกรรม (Activity)</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed">
                        การ์ดกิจกรรมทางกายที่จะช่วยเพิ่มคะแนนสุขภาพ เช่น เดินเร็ว วิ่ง ปั่นจักรยาน โยคะ ช่วยเผาผลาญพลังงานและเสริมสร้างความแข็งแรง
                      </p>
                    </div>
                  </div>

                  {/* 3. Medicine & Treatment */}
                  <div className="p-4 rounded-2xl border border-slate-700/60 bg-slate-900/90 flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-purple-950/80 text-purple-400 border border-purple-500/30 shrink-0">
                      <Pill className="w-5 h-5" />
                    </div>
                    <div className="space-y-1 text-xs sm:text-sm">
                      <div className="font-bold text-white text-sm sm:text-base flex items-center gap-2">
                        <span>3. การ์ดยาและการรักษา (Medicine & Treatment)</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed">
                        การ์ดดูแลตนเองถูกวิธีเพิ่มคะแนน / ผิดวิธีลดคะแนน (เช่น รับประทานยาตรงเวลาช่วยเพิ่มคะแนน ทานยาไม่ตรงเวลาหรือหยุดยาเองจะลดคะแนน)
                      </p>
                    </div>
                  </div>

                  {/* 4. Knowledge */}
                  <div className="p-4 rounded-2xl border border-slate-700/60 bg-slate-900/90 flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-indigo-950/80 text-indigo-400 border border-indigo-500/30 shrink-0">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div className="space-y-1 text-xs sm:text-sm">
                      <div className="font-bold text-white text-sm sm:text-base flex items-center gap-2">
                        <span>4. การ์ดความรู้ (Knowledge)</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed">
                        คำถามความรู้เรื่องเบาหวานและการดูแลสุขภาพ <strong>ตอบถูกได้รับคะแนน (+5 คะแนน) ตอบผิดไม่เสียคะแนน</strong>
                      </p>
                    </div>
                  </div>

                  {/* 5. Event */}
                  <div className="p-4 rounded-2xl border border-slate-700/60 bg-slate-900/90 flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-amber-950/80 text-amber-400 border border-amber-500/30 shrink-0">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div className="space-y-1 text-xs sm:text-sm">
                      <div className="font-bold text-white text-sm sm:text-base flex items-center gap-2">
                        <span>5. การ์ดเหตุการณ์ (Event)</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed">
                        เหตุการณ์ไม่ดีต่อสุขภาพลดคะแนน / เหตุการณ์ที่ดีต่อสุขภาพเพิ่มคะแนน (เช่น ไปตรวจสุขภาพประจำปี, เครียดจากการทำงาน หรือพักผ่อนเพียงพอ)
                      </p>
                    </div>
                  </div>

                  {/* 6. Complication */}
                  <div className="p-4 rounded-2xl border border-slate-700/60 bg-slate-900/90 flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-rose-950/80 text-rose-400 border border-rose-500/30 shrink-0">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div className="space-y-1 text-xs sm:text-sm">
                      <div className="font-bold text-white text-sm sm:text-base">
                        <span className="text-rose-300">6. การ์ดภาวะแทรกซ้อน (Complication)</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed">
                        ภาวะแทรกซ้อนจากเบาหวาน เช่น เบาหวานขึ้นตา ไตเสื่อม หรือแผลเรื้อรัง ส่งผลให้ลดคะแนนสุขภาพของผู้เล่น
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. RULES & SCORING TAB */}
            {activeTab === 'rules' && (
              <div className="space-y-4 animate-fade-in">
                <div className="p-5 rounded-2xl bg-[#1e293b]/70 border border-slate-700/60 space-y-2">
                  <div className="font-bold text-amber-300 flex items-center gap-2 text-base sm:text-lg">
                    <Timer className="w-5 h-5 text-amber-400" />
                    <span>จำนวนรอบการแข่งขัน</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    เราจะเล่นเกมทั้งหมด <strong className="text-white text-base">7 – 10 รอบ</strong> เมื่อผู้เล่นทุกคนเล่นครบตามรอบที่กำหนด การแข่งขันจะสิ้นสุดลงและเข้าสู่การตัดสินคะแนน
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-[#1e293b]/70 border border-slate-700/60 space-y-3">
                  <div className="font-bold text-teal-300 flex items-center gap-2 text-base sm:text-lg">
                    <Trophy className="w-5 h-5 text-teal-400" />
                    <span>เกณฑ์การให้คะแนน & การตัดสินผู้ชนะ</span>
                  </div>

                  <div className="space-y-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                    <div className="p-4 rounded-xl bg-slate-900/90 border border-teal-500/40 flex items-start gap-3">
                      <Sparkles className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-white text-sm sm:text-base">🏆 ผู้ชนะเลิศ: </strong>
                        ผู้ที่มีคะแนน <strong className="text-teal-300">ใกล้เคียง 100 มากที่สุด</strong> จะเป็นผู้ชนะ
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-900/90 border border-amber-500/40 flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-white text-sm sm:text-base">⚖️ หากคะแนนเท่ากัน: </strong>
                        หากมีผู้เล่นที่ได้คะแนนเท่ากัน <strong className="text-amber-300">อันดับจะเท่ากัน</strong> (เช่น ครองอันดับ 1 ร่วมกัน) และหากคะแนนในกลุ่มเท่ากัน จะตัดสินหาคนที่คะแนนห่างจาก 100 มากที่สุดเป็นผู้แพ้
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-700/60 flex items-center gap-3 text-xs sm:text-sm text-slate-300">
                  <CheckCircle2 className="w-5 h-5 text-teal-400 shrink-0" />
                  <span>วางแผนใช้การ์ดอาหาร กิจกรรม ยา และตอบการ์ดความรู้เพื่อคุมแต้มให้อยู่ที่ 100 พอดี! 👑</span>
                </div>
              </div>
            )}

            {/* 5. SUGAR CONTROL GUIDE TAB */}
            {activeTab === 'sugarGuide' && (
              <div className="space-y-4 animate-fade-in">
                <div className="p-4 rounded-2xl bg-gradient-to-r from-teal-900/90 via-[#0a2f3f] to-[#0c1236] text-white border border-cyan-500/30 shadow-md">
                  <div className="flex items-center gap-2 mb-1.5">
                    <HeartPulse className="w-5 h-5 text-amber-300" />
                    <h3 className="font-bold text-base">4 หลักการสำคัญในการคุมน้ำตาลให้ได้ผลดีและยั่งยืน</h3>
                  </div>
                  <p className="text-xs text-cyan-100/80 leading-relaxed">
                    การควบคุมระดับน้ำตาลในเลือดให้ได้ผลดีและยั่งยืน หัวใจสำคัญอยู่ที่การปรับพฤติกรรมในชีวิตประจำวัน โดยแบ่งเป็น 4 หลักการสำคัญ ดังนี้
                  </p>
                </div>

                {/* Principle 1 */}
                <div className="p-4 rounded-2xl bg-[#0e1438] border border-emerald-500/30 shadow-sm space-y-2.5">
                  <div className="font-bold text-white flex items-center gap-2">
                    <Utensils className="w-5 h-5 text-emerald-400" />
                    <span>1. ปรับหลักการกิน</span>
                  </div>
                  <div className="space-y-2 text-xs sm:text-sm text-slate-300">
                    <div className="bg-[#06261c] p-3 rounded-xl border border-emerald-600/40">
                      <p className="font-semibold text-emerald-300 mb-1.5 flex items-center gap-1.5">
                        <Salad className="w-4 h-4 text-emerald-400" />
                        ใช้สูตรจานสุขภาพ 2:1:1 ในอาหารแต่ละมื้อ แบ่งสัดส่วนจานเป็น:
                      </p>
                      <ul className="space-y-1 pl-1 text-slate-200">
                        <li className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                          <span><b>ผัก 2 ส่วน:</b> เน้นผักใบเขียวเป็นหลัก</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                          <span><b>ข้าว-แป้ง 1 ส่วน:</b> เลือกแบบไม่ขัดสี เช่น ข้าวกล้อง ขนมปังโฮลวีต</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-rose-400 shrink-0" />
                          <span><b>เนื้อสัตว์ 1 ส่วน:</b> เน้นโปรตีนไขมันต่ำ เช่น ปลา อกไก่ ไข่ เต้าหู้</span>
                        </li>
                      </ul>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span><b>ตัดน้ำตาลแฝง:</b> งดเครื่องดื่มรสหวาน น้ำอัดลม ชานม กาแฟใส่นมข้นหวาน และน้ำผลไม้ (ให้กินผลไม้สดแทน แต่จำกัดปริมาณ เช่น กล้วย 1 ลูกเล็ก หรือแอปเปิล 1 ลูกต่อมื้อ)</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span><b>ลำดับการกิน:</b> กินผักและโปรตีนก่อน แล้วค่อยตามด้วยแป้ง จะช่วยชะลอการดูดซึมน้ำตาลเข้าสู่กระแสเลือดได้ดีขึ้น</span>
                    </div>
                  </div>
                </div>

                {/* Principle 2 */}
                <div className="p-4 rounded-2xl bg-[#0e1438] border border-blue-500/30 shadow-sm space-y-2.5">
                  <div className="font-bold text-white flex items-center gap-2">
                    <Dumbbell className="w-5 h-5 text-blue-400" />
                    <span>2. ขยับร่างกายสม่ำเสมอ</span>
                  </div>
                  <div className="space-y-1.5 text-xs sm:text-sm text-slate-300">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                      <span><b>คาร์ดิโอ:</b> เดินเร็ว ปั่นจักรยาน หรือว่ายน้ำ อย่างน้อย 150 นาทีต่อสัปดาห์ (แบ่งเป็น 30 นาที/วัน 5 วันต่อสัปดาห์)</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                      <span><b>เวทเทรนนิ่ง:</b> บริหารกล้ามเนื้อสัปดาห์ละ 2-3 วัน เพราะกล้ามเนื้อคือแหล่งกักเก็บและดึงน้ำตาลไปใช้ได้มากที่สุด</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                      <span><b>เดินหลังอาหาร:</b> การเดินเบาๆ ประมาณ 10–15 นาทีหลังมื้ออาหารช่วยลดภาวะน้ำตาลพุ่งสูง (Sugar Spike) ได้ชัดเจน</span>
                    </div>
                  </div>
                </div>

                {/* Principle 3 */}
                <div className="p-4 rounded-2xl bg-[#0e1438] border border-purple-500/30 shadow-sm space-y-2.5">
                  <div className="font-bold text-white flex items-center gap-2">
                    <Moon className="w-5 h-5 text-purple-400" />
                    <span>3. จัดการการนอนและความเครียด</span>
                  </div>
                  <div className="space-y-1.5 text-xs sm:text-sm text-slate-300">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                      <span><b>นอนหลับให้มีคุณภาพ 7–8 ชั่วโมงต่อคืน:</b> การนอนดึกหรือนอนน้อยจะกระตุ้นฮอร์โมนความเครียด (Cortisol) ทำให้ดื้ออินซูลินและน้ำตาลในเลือดสูงขึ้น</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                      <span><b>ลดความเครียด:</b> ความเครียดเรื้อรังส่งผลให้ตับปล่อยน้ำตาลออกมาในกระแสเลือดมากขึ้น</span>
                    </div>
                  </div>
                </div>

                {/* Principle 4 */}
                <div className="p-4 rounded-2xl bg-[#0e1438] border border-rose-500/30 shadow-sm space-y-2.5">
                  <div className="font-bold text-white flex items-center gap-2">
                    <HeartPulse className="w-5 h-5 text-rose-400" />
                    <span>4. เกณฑ์การตรวจและติดตามค่าน้ำตาล</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-2">
                    <div className="p-2.5 rounded-xl bg-[#090d26] border border-rose-500/40 text-xs">
                      <div className="font-bold text-rose-300 flex items-center gap-1">
                        <Droplets className="w-3.5 h-3.5 text-rose-400" />
                        <span>น้ำตาลสะสม (HbA1c)</span>
                      </div>
                      <div className="text-base font-black text-rose-400 my-0.5">&lt; 7.0%</div>
                      <p className="text-[10px] text-slate-400">เป้าหมายทั่วไป (หรือ &lt; 6.5% ระยะเริ่มต้น)</p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#090d26] border border-cyan-500/40 text-xs">
                      <div className="font-bold text-cyan-300 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-cyan-400" />
                        <span>อดอาหาร 8 ชม.</span>
                      </div>
                      <div className="text-base font-black text-cyan-400 my-0.5">80 – 130 mg/dL</div>
                      <p className="text-[10px] text-slate-400">ระดับน้ำตาลปกติก่อนอาหาร</p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#090d26] border border-amber-500/40 text-xs">
                      <div className="font-bold text-amber-300 flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 text-amber-400" />
                        <span>หลังอาหาร 2 ชม.</span>
                      </div>
                      <div className="text-base font-black text-amber-400 my-0.5">&lt; 180 mg/dL</div>
                      <p className="text-[10px] text-slate-400">เป้าหมายหลังรับประทานอาหาร</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 3. HOLISTIC HEALTH CARE GUIDE TAB */}
            {activeTab === 'healthGuide' && (
              <div className="space-y-4 animate-fade-in">
                <div className="p-4 rounded-2xl bg-gradient-to-r from-pink-950/90 via-[#2d0f2b] to-[#0c1236] text-white border border-pink-500/30 shadow-md">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Heart className="w-5 h-5 text-amber-300" />
                    <h3 className="font-bold text-base">5 เสาหลักการดูแลสุขภาพแบบองค์รวม</h3>
                  </div>
                  <p className="text-xs text-pink-100/80 leading-relaxed">
                    การดูแลสุขภาพแบบองค์รวมให้แข็งแรงทั้งกายและใจในระยะยาว มีเสาหลักสำคัญ 5 ด้านที่หมอแนะนำให้ค่อยๆ ปรับใช้ในชีวิตประจำวัน
                  </p>
                </div>

                {/* Pillar 1 */}
                <div className="p-4 rounded-2xl bg-[#0e1438] border border-rose-500/30 shadow-sm space-y-2.5">
                  <div className="font-bold text-white flex items-center gap-2">
                    <UtensilsCrossed className="w-5 h-5 text-rose-400" />
                    <span>1. โภชนาการที่สมดุล</span>
                  </div>
                  <div className="space-y-2 text-xs sm:text-sm text-slate-300">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <span><b>เน้นอาหารเป็นธรรมชาติ:</b> กินอาหารที่ผ่านการแปรรูปน้อย หลีกเลี่ยงอาหารสำเร็จรูป ไส้กรอก หรือของทอดน้ำมันซ้ำ</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <span><b>คุมหวาน มัน เค็ม:</b> ลดน้ำตาล (ไม่เกิน 6 ช้อนชา/วัน), ลดโซเดียมจากเครื่องปรุงและซุป, และเลี่ยงไขมันทรานส์</span>
                    </div>
                    <div className="flex items-start gap-2 bg-rose-950/40 p-2.5 rounded-xl border border-rose-500/30">
                      <Droplets className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <span><b>ดื่มน้ำเปล่าให้เพียงพอ:</b> วันละ 1.5 – 2 ลิตร ช่วยให้ระบบไหลเวียนโลหิต ระบบขับถ่าย และผิวพรรณทำงานได้ดี</span>
                    </div>
                  </div>
                </div>

                {/* Pillar 2 */}
                <div className="p-4 rounded-2xl bg-[#0e1438] border border-amber-500/30 shadow-sm space-y-2.5">
                  <div className="font-bold text-white flex items-center gap-2">
                    <Activity className="w-5 h-5 text-amber-400" />
                    <span>2. การเคลื่อนไหวร่างกาย</span>
                  </div>
                  <div className="space-y-2 text-xs sm:text-sm text-slate-300">
                    <div className="flex items-start gap-2">
                      <Timer className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span><b>อย่านั่งติดที่นานเกินไป:</b> ลุกยืดเส้นยืดสายทุกๆ 1 ชั่วโมง</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <span><b>ออกกำลังกายสม่ำเสมอ:</b> ผสมผสานระหว่าง <b>คาร์ดิโอ</b> (เดินเร็ว วิ่ง ปั่นจักรยาน) รวมอย่างน้อย 150 นาที/สัปดาห์ เพื่อความแข็งแรงของหัวใจและปอด และ <b>เวทเทรนนิ่ง</b> (บอดี้เวท ยกน้ำหนัก) 2 วัน/สัปดาห์ เพื่อรักษามวลกล้ามเนื้อและระบบเผาผลาญ</span>
                    </div>
                  </div>
                </div>

                {/* Pillar 3 */}
                <div className="p-4 rounded-2xl bg-[#0e1438] border border-indigo-500/30 shadow-sm space-y-2.5">
                  <div className="font-bold text-white flex items-center gap-2">
                    <Moon className="w-5 h-5 text-indigo-400" />
                    <span>3. คุณภาพการนอนหลับ</span>
                  </div>
                  <div className="space-y-2 text-xs sm:text-sm text-slate-300">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                      <span><b>นอนหลับ 7–8 ชั่วโมงต่อคืน:</b> เข้านอนและตื่นให้ตรงเวลาทุกวัน</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                      <span><b>เตรียมร่างกายก่อนนอน:</b> งดจ้องหน้าจอมือถือหรือคอมพิวเตอร์อย่างน้อย 30–60 นาทีก่อนนอน และหลีกเลี่ยงคาเฟอีนหลังช่วงบ่าย เพื่อให้หลับลึก ร่างกายได้ซ่อมแซมส่วนที่สึกหรอเต็มที่</span>
                    </div>
                  </div>
                </div>

                {/* Pillar 4 */}
                <div className="p-4 rounded-2xl bg-[#0e1438] border border-teal-500/30 shadow-sm space-y-2.5">
                  <div className="font-bold text-white flex items-center gap-2">
                    <Smile className="w-5 h-5 text-teal-400" />
                    <span>4. สุขภาพจิตและการจัดการความเครียด</span>
                  </div>
                  <div className="space-y-2 text-xs sm:text-sm text-slate-300">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                      <span><b>จัดเวลาพักผ่อน:</b> มีเวลาทำกิจกรรมที่ชอบ เช่น อ่านหนังสือ ฟังเพลง หรือทำงานอดิเรก</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Wind className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                      <span><b>ฝึกการหายใจหรือฝึกสติ:</b> หายใจเข้า-ออกลึกๆ ช้าๆ เมื่อรู้สึกตึงเครียด เพื่อลดการทำงานของระบบประสาทอัตโนมัติที่ตอบสนองต่อความเครียด</span>
                    </div>
                  </div>
                </div>

                {/* Pillar 5 */}
                <div className="p-4 rounded-2xl bg-[#0e1438] border border-sky-500/30 shadow-sm space-y-2.5">
                  <div className="font-bold text-white flex items-center gap-2">
                    <ShieldAlert className="w-5 h-5 text-sky-400" />
                    <span>5. การป้องกันและคัดกรองโรค</span>
                  </div>
                  <div className="space-y-2 text-xs sm:text-sm text-slate-300">
                    <div className="flex items-start gap-2">
                      <Stethoscope className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                      <span><b>ตรวจสุขภาพประจำปี:</b> ตรวจวัดความดันโลหิต ค่าน้ำตาล ค่าไขมันในเลือด และการทำงานของตับ/ไต เพื่อเฝ้าระวังความเสี่ยงตั้งแต่เนิ่นๆ</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                      <span><b>เลี่ยงพฤติกรรมทำลายสุขภาพ:</b> งดสูบบุหรี่ และจำกัดการดื่มเครื่องดื่มแอลกอฮอล์</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. DIABETES KNOWLEDGE TAB */}
            {activeTab === 'diabetesGuide' && (
              <div className="space-y-4 animate-fade-in">
                <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/90 via-[#161c47] to-[#0c1236] text-white border border-indigo-500/30 shadow-md">
                  <div className="flex items-center gap-2 mb-1.5">
                    <BookOpen className="w-5 h-5 text-amber-300" />
                    <h3 className="font-bold text-base">ความรู้เรื่องโรคเบาหวาน (Diabetes Mellitus)</h3>
                  </div>
                  <p className="text-xs text-indigo-100/80 leading-relaxed">
                    โรคเบาหวาน เป็นภาวะที่ร่างกายมีระดับน้ำตาลในเลือดสูงกว่าปกติอย่างต่อเนื่อง เกิดจากความผิดปกติของฮอร์โมน "อินซูลิน" ที่สร้างจากตับอ่อน ซึ่งทำหน้าที่นำน้ำตาลเข้าสู่เซลล์เพื่อใช้เป็นพลังงาน เมื่ออินซูลินขาดหรือทำงานได้ไม่เต็มที่ น้ำตาลจึงคั่งอยู่ในกระแสเลือด
                  </p>
                </div>

                {/* 1. Types */}
                <div className="p-4 rounded-2xl bg-[#0e1438] border border-indigo-500/30 shadow-sm space-y-2.5">
                  <div className="font-bold text-white flex items-center gap-2">
                    <Syringe className="w-5 h-5 text-indigo-400" />
                    <span>1. ประเภทของโรคเบาหวาน</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
                    <div className="p-2.5 rounded-xl bg-[#090d26] border border-sky-500/30">
                      <span className="font-bold text-sky-300">เบาหวานชนิดที่ 1:</span> ภูมิคุ้มกันทำลายตับอ่อน สร้างอินซูลินไม่ได้ มักพบในเด็ก/วัยรุ่น ต้องฉีดอินซูลิน
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#090d26] border border-teal-500/30">
                      <span className="font-bold text-teal-300">เบาหวานชนิดที่ 2:</span> พบบ่อยสุด (&gt;90%) ดื้ออินซูลิน ร่วมกับผลิตไม่พอ สัมพันธ์กับพันธุกรรมและพฤติกรรม
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#090d26] border border-pink-500/30">
                      <span className="font-bold text-pink-300">เบาหวานขณะตั้งครรภ์:</span> ฮอร์โมนรกต้านอินซูลิน มักหายหลังคลอดแต่เสี่ยงชนิดที่ 2 ในอนาคต
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#090d26] border border-amber-500/30">
                      <span className="font-bold text-amber-300">จากสาเหตุอื่น:</span> เช่น โรคตับอ่อน ยาสเตียรอยด์ หรือพันธุกรรมเฉพาะ
                    </div>
                  </div>
                </div>

                {/* 2. Warning Symptoms */}
                <div className="p-4 rounded-2xl bg-[#0e1438] border border-amber-500/30 shadow-sm space-y-2">
                  <div className="font-bold text-white flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-400" />
                    <span>2. อาการเตือนที่ควรสังเกต</span>
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-300">
                    <li className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                      <span><b>ปัสสาวะบ่อยผิดปกติ:</b> โดยเฉพาะกลางคืน</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                      <span><b>กระหายน้ำบ่อย คอแห้ง:</b> ดื่มน้ำจุ</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                      <span><b>หิวบ่อย กินจุแต่น้ำหนักลด</b></span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                      <span><b>อ่อนเพลีย เหนื่อยง่าย</b></span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                      <span><b>ตาพร่ามัว มองไม่ชัด</b></span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                      <span><b>แผลหายช้า ติดเชื้อง่าย ชาปลายมือเท้า</b></span>
                    </li>
                  </ul>
                </div>

                {/* 3. Diagnostic Criteria Table */}
                <div className="p-4 rounded-2xl bg-[#0e1438] border border-teal-500/30 shadow-sm space-y-2">
                  <div className="font-bold text-white flex items-center gap-2">
                    <Table className="w-5 h-5 text-teal-400" />
                    <span>3. เกณฑ์การวินิจฉัยทางการแพทย์</span>
                  </div>
                  <div className="overflow-x-auto text-[11px] rounded-xl border border-indigo-900/80">
                    <table className="w-full text-left border-collapse">
                      <tr className="bg-[#090d26] text-slate-300 font-bold border-b border-indigo-900">
                        <th className="p-2">ตรวจ</th>
                        <th className="p-2 text-emerald-300 bg-emerald-950/40">ปกติ</th>
                        <th className="p-2 text-amber-300 bg-amber-950/40">กลุ่มเสี่ยง</th>
                        <th className="p-2 text-rose-300 bg-rose-950/40">เป็นเบาหวาน</th>
                      </tr>
                      <tr className="border-b border-indigo-950 text-slate-300">
                        <td className="p-2 font-medium text-white">อดอาหาร ≥8 ชม. (FPG)</td>
                        <td className="p-2 text-emerald-400">&lt; 100</td>
                        <td className="p-2 text-amber-400">100-125</td>
                        <td className="p-2 font-black text-rose-400">≥ 126 mg/dL</td>
                      </tr>
                      <tr className="border-b border-indigo-950 text-slate-300">
                        <td className="p-2 font-medium text-white">น้ำตาลสะสม (HbA1c)</td>
                        <td className="p-2 text-emerald-400">&lt; 5.7%</td>
                        <td className="p-2 text-amber-400">5.7-6.4%</td>
                        <td className="p-2 font-black text-rose-400">≥ 6.5%</td>
                      </tr>
                      <tr className="text-slate-300">
                        <td className="p-2 font-medium text-white">หลังดื่มกลูโคส (OGTT)</td>
                        <td className="p-2 text-emerald-400">&lt; 140</td>
                        <td className="p-2 text-amber-400">140-199</td>
                        <td className="p-2 font-black text-rose-400">≥ 200 mg/dL</td>
                      </tr>
                    </table>
                  </div>
                </div>

                {/* 4. Complications */}
                <div className="p-4 rounded-2xl bg-[#0e1438] border border-rose-500/30 shadow-sm space-y-2">
                  <div className="font-bold text-white flex items-center gap-2">
                    <HeartCrack className="w-5 h-5 text-rose-400" />
                    <span>4. ภาวะแทรกซ้อนอันตรายหากคุมน้ำตาลไม่ได้</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
                    <div className="p-2.5 rounded-xl bg-[#260a16] border border-rose-500/30">
                      <b className="text-rose-300">หลอดเลือดเล็ก:</b> เบาหวานขึ้นจอตา (ตาบอด), เบาหวานลงไต (ไตวาย), ปลายประสาทเสื่อม (เสี่ยงตัดเท้า)
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#21092e] border border-purple-500/30">
                      <b className="text-purple-300">หลอดเลือดใหญ่:</b> หลอดเลือดหัวใจตีบ (หัวใจวาย), หลอดเลือดสมองตีบ/แตก (อัมพฤกษ์ อัมพาต)
                    </div>
                  </div>
                </div>

                {/* 5. Treatment Pillars */}
                <div className="p-4 rounded-2xl bg-[#0e1438] border border-emerald-500/30 shadow-sm space-y-2">
                  <div className="font-bold text-white flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    <span>5. เสาหลักในการรักษาและดูแลตัวเอง</span>
                  </div>
                  <ul className="text-xs text-slate-300 space-y-1">
                    <li>• <b className="text-emerald-300">ปรับพฤติกรรม:</b> คุมอาหารสูตร 2:1:1 ออกกำลังกายสม่ำเสมอ คุมน้ำหนัก</li>
                    <li>• <b className="text-sky-300">การใช้ยา:</b> ทานยาหรือฉีดอินซูลินตามแพทย์สั่ง ห้ามปรับยาเอง</li>
                    <li>• <b className="text-indigo-300">การตรวจติดตาม:</b> เจาะน้ำตาลปลายนิ้ว และตรวจสุขภาพประจำปีเช็กตา ไต หัวใจ เท้า</li>
                  </ul>
                </div>
              </div>
            )}

          </div>

          {/* Footer Action */}
          <div className="px-6 py-4 border-t border-slate-800 bg-slate-900 flex items-center justify-between">
            <div className="text-xs sm:text-sm text-slate-400">
              💡 แนะนำ: ชวนเพื่อนมาเล่นด้วยกันเพื่อความสนุกสนาน
            </div>
            <button
              onClick={onClose}
              className="py-2.5 px-6 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm shadow-md transition-all cursor-pointer"
            >
              เข้าใจแล้ว & ปิดหน้าต่าง
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

export default HowToPlayModal;
