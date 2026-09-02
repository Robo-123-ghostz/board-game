'use client';

import React from 'react';
import {
  X,
  Activity,
  Utensils,
  Dumbbell,
  Moon,
  HeartPulse,
  CheckCircle2,
  Sparkles,
  Salad,
  Clock,
  Flame,
  Droplets,
} from 'lucide-react';

interface BloodSugarGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function BloodSugarGuideModal({ isOpen, onClose }: BloodSugarGuideModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-slate-950/75 backdrop-blur-sm animate-fade-in overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-[#0f172a] border border-slate-700/70 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-left text-slate-200 animate-scale-in my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="relative bg-slate-900/95 p-5 sm:p-6 flex-shrink-0 border-b border-slate-800">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all active:scale-95 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 rounded-2xl bg-teal-500/15 text-teal-400 border border-teal-500/30">
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-800 text-xs font-semibold text-teal-300 border border-slate-700">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                คู่มือสุขภาพ & การคุมน้ำตาล
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">
                การควบคุมระดับน้ำตาลในเลือด
              </h2>
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed mt-2">
            การควบคุมระดับน้ำตาลในเลือดให้ได้ผลดีและยั่งยืน หัวใจสำคัญอยู่ที่การปรับพฤติกรรมในชีวิตประจำวัน โดยแบ่งเป็น 4 หลักการสำคัญ ดังนี้:
          </p>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 sm:space-y-5 bg-[#0b1120] text-slate-200">
          {/* Card 1: Nutrition */}
          <div className="bg-[#1e293b]/70 p-5 rounded-2xl border border-slate-700/60 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-teal-950/80 text-teal-400 border border-teal-500/30">
                <Utensils className="w-5 h-5" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                1. ปรับหลักการกิน
              </h3>
            </div>

            <div className="space-y-3 text-sm sm:text-base leading-relaxed text-slate-300">
              {/* 2:1:1 Plate Rule */}
              <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-700/60 space-y-2">
                <p className="font-semibold text-teal-300 flex items-center gap-2">
                  <Salad className="w-5 h-5 text-teal-400 shrink-0" />
                  <span>ใช้สูตรจานสุขภาพ 2:1:1 ในแต่ละมื้อ:</span>
                </p>
                <ul className="space-y-2 pl-2 text-slate-200">
                  <li className="flex items-start gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-teal-400 mt-2 flex-shrink-0" />
                    <span><strong className="text-white">ผัก 2 ส่วน:</strong> เน้นผักใบเขียว ผักต้ม หรือสลัดผักน้ำใส</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400 mt-2 flex-shrink-0" />
                    <span><strong className="text-white">ข้าว-แป้ง 1 ส่วน:</strong> เลือกแบบไม่ขัดสี เช่น ข้าวกล้อง ขนมปังโฮลวีต ข้าวโอ๊ต</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-400 mt-2 flex-shrink-0" />
                    <span><strong className="text-white">เนื้อสัตว์ 1 ส่วน:</strong> เน้นโปรตีนไขมันต่ำ เช่น ปลา อกไก่ ไข่ขาว เต้าหู้</span>
                  </li>
                </ul>
              </div>

              {/* Hidden Sugar */}
              <div className="flex items-start gap-3 pt-1">
                <CheckCircle2 className="w-5 h-5 text-teal-400 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-white">ตัดน้ำตาลแฝง: </strong>
                  งดเครื่องดื่มรสหวาน น้ำอัดลม ชานม กาแฟใส่นมข้นหวาน และน้ำผลไม้แปรรูป (แนะนำทานผลไม้สดรสไม่หวานจัด เช่น ฝรั่ง หรือแอปเปิลเขียว แทน)
                </div>
              </div>

              {/* Eating Order */}
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-teal-400 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-white">ลำดับการกิน: </strong>
                  กินผักและโปรตีนก่อน แล้วค่อยตามด้วยแป้ง จะช่วยชะลอการดูดซึมน้ำตาลเข้าสู่กระแสเลือดได้ดีขึ้นอย่างชัดเจน
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Exercise */}
          <div className="bg-[#1e293b]/70 p-5 rounded-2xl border border-slate-700/60 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-sky-950/80 text-sky-400 border border-sky-500/30">
                <Dumbbell className="w-5 h-5" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                2. ขยับกายและออกกำลังกายอย่างสม่ำเสมอ
              </h3>
            </div>

            <div className="space-y-3 text-sm sm:text-base leading-relaxed text-slate-300">
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-sky-400 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-white">เวลาที่เหมาะสม: </strong>
                  อย่างน้อย 150 นาทีต่อสัปดาห์ (เช่น วันละ 30 นาที สัปดาห์ละ 5 วัน)
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Flame className="w-5 h-5 text-amber-400 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-white">รูปแบบที่แนะนำ: </strong>
                  ผสมผสานระหว่างคาร์ดิโอ (เดินเร็ว ปั่นจักรยาน ว่ายน้ำ) เพื่อเผาผลาญน้ำตาล และเวทเทรนนิ่งเพื่อเสริมสร้างกล้ามเนื้อ
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-teal-400 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-white">เคล็ดลับลดน้ำตาลพุ่ง: </strong>
                  เดินแกว่งแขนเบาๆ 10-15 นาทีหลังมื้ออาหาร ช่วยลดระดับน้ำตาลพุ่งสูง (Sugar Spike) ได้อย่างมีประสิทธิภาพ
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Sleep & Stress Management */}
          <div className="bg-[#1e293b]/70 p-5 rounded-2xl border border-slate-700/60 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-purple-950/80 text-purple-400 border border-purple-500/30">
                <Moon className="w-5 h-5" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                3. พักผ่อนและจัดการความเครียด
              </h3>
            </div>

            <div className="space-y-3 text-sm sm:text-base leading-relaxed text-slate-300">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-purple-400 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-white">การนอนหลับที่มีคุณภาพ: </strong>
                  นอนหลับให้สนิท 7-8 ชั่วโมงต่อวัน การนอนดึกหรือพักผ่อนไม่เพียงพอจะกระตุ้นฮอร์โมนคอร์ติซอล ทำให้ร่างกายดื้ออินซูลินและน้ำตาลในเลือดสูงขึ้น
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-purple-400 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-white">ผ่อนคลายจิตใจ: </strong>
                  ความเครียดส่งผลให้ตับปล่อยน้ำตาลสะสมเข้าสู่กระแสเลือด แนะนำให้ฝึกหายใจลึกๆ นั่งสมาธิ หรือทำกิจกรรมคลายเครียดเป็นประจำ
                </div>
              </div>
            </div>
          </div>

          {/* Card 4: Glucose Targets */}
          <div className="bg-[#1e293b]/70 p-5 rounded-2xl border border-slate-700/60 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-rose-950/80 text-rose-400 border border-rose-500/30">
                <HeartPulse className="w-5 h-5" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                4. เกณฑ์การตรวจและติดตามค่าน้ำตาล
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {/* HbA1c */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-700/70 flex flex-col justify-between">
                <div className="flex items-center gap-1.5 text-rose-300 font-semibold text-xs mb-1">
                  <Droplets className="w-4 h-4 text-rose-400" />
                  <span>น้ำตาลสะสม (HbA1c)</span>
                </div>
                <div className="text-2xl font-bold text-white my-1">
                  &lt; 7.0%
                </div>
                <p className="text-xs text-slate-400 leading-normal">
                  เกณฑ์เป้าหมายทั่วไปสำหรับผู้ดูแลสุขภาพ
                </p>
              </div>

              {/* Fasting Blood Sugar */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-700/70 flex flex-col justify-between">
                <div className="flex items-center gap-1.5 text-sky-300 font-semibold text-xs mb-1">
                  <Clock className="w-4 h-4 text-sky-400" />
                  <span>อดอาหาร 8 ชม.</span>
                </div>
                <div className="text-2xl font-bold text-white my-1">
                  80 – 130 <span className="text-xs font-normal text-slate-400">mg/dL</span>
                </div>
                <p className="text-xs text-slate-400 leading-normal">
                  ระดับน้ำตาลปกติก่อนมื้ออาหารเช้า
                </p>
              </div>

              {/* Postprandial */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-700/70 flex flex-col justify-between">
                <div className="flex items-center gap-1.5 text-amber-300 font-semibold text-xs mb-1">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span>หลังอาหาร 2 ชม.</span>
                </div>
                <div className="text-2xl font-bold text-white my-1">
                  &lt; 180 <span className="text-xs font-normal text-slate-400">mg/dL</span>
                </div>
                <p className="text-xs text-slate-400 leading-normal">
                  ระดับน้ำตาลเป้าหมายหลังทานอาหาร
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 bg-slate-900 border-t border-slate-800 flex items-center justify-between gap-3 flex-shrink-0">
          <span className="text-xs sm:text-sm text-slate-400 hidden sm:inline">
            💡 นำหลักการนี้ไปใช้วางแผนการเล่นการ์ดในเกมเพื่อคว้าเป้าหมาย 100 คะแนน!
          </span>
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm shadow-md transition-all ml-auto cursor-pointer"
          >
            เข้าใจแล้ว & ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
}
