'use client';

import React from 'react';
import {
  X,
  Heart,
  UtensilsCrossed,
  Activity,
  Moon,
  Smile,
  ShieldAlert,
  CheckCircle2,
  Sparkles,
  Droplets,
  Timer,
  Wind,
  Stethoscope,
} from 'lucide-react';

interface HealthCareGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HealthCareGuideModal({ isOpen, onClose }: HealthCareGuideModalProps) {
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
            <div className="p-2.5 rounded-2xl bg-rose-500/15 text-rose-400 border border-rose-500/30">
              <Heart className="w-6 h-6" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-800 text-xs font-semibold text-rose-300 border border-slate-700">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                คู่มือการรักษาสุขภาพแบบองค์รวม
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">
                5 เสาหลักการดูแลสุขภาพ
              </h2>
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed mt-2">
            การดูแลสุขภาพแบบองค์รวมให้แข็งแรงทั้งกายและใจในระยะยาว มีเสาหลักสำคัญ 5 ด้านที่สามารถค่อยๆ ปรับใช้ในชีวิตประจำวันได้ดังนี้:
          </p>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 sm:space-y-5 bg-[#0b1120] text-slate-200">
          {/* Pillar 1: Nutrition */}
          <div className="bg-[#1e293b]/70 p-5 rounded-2xl border border-slate-700/60 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-rose-950/80 text-rose-400 border border-rose-500/30">
                <UtensilsCrossed className="w-5 h-5" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                1. โภชนาการที่สมดุล
              </h3>
            </div>

            <div className="space-y-3 text-sm sm:text-base leading-relaxed text-slate-300">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-rose-400 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-white">เน้นอาหารจากธรรมชาติ: </strong>
                  ทานอาหารที่ผ่านการแปรรูปน้อย หลีกเลี่ยงอาหารกึ่งสำเร็จรูป ไส้กรอก อาหารแช่แข็ง หรือของทอดน้ำมันซ้ำ
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-rose-400 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-white">ควบคุม หวาน มัน เค็ม: </strong>
                  จำกัดน้ำตาลไม่เกิน 6 ช้อนชาต่อวัน ลดโซเดียมจากเครื่องปรุงและน้ำซุป และหลีกเลี่ยงไขมันทรานส์
                </div>
              </div>

              <div className="flex items-start gap-3 bg-slate-900/90 p-3.5 rounded-xl border border-slate-700/60">
                <Droplets className="w-5 h-5 text-rose-400 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-rose-200">ดื่มน้ำเปล่าให้เพียงพอ: </strong>
                  วันละ 1.5 – 2 ลิตร ช่วยให้ระบบไหลเวียนโลหิต ระบบขับถ่าย และการปรับสมดุลของเซลล์ทำงานได้เต็มประสิทธิภาพ
                </div>
              </div>
            </div>
          </div>

          {/* Pillar 2: Physical Activity */}
          <div className="bg-[#1e293b]/70 p-5 rounded-2xl border border-slate-700/60 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-950/80 text-amber-400 border border-amber-500/30">
                <Activity className="w-5 h-5" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                2. การเคลื่อนไหวร่างกาย
              </h3>
            </div>

            <div className="space-y-3 text-sm sm:text-base leading-relaxed text-slate-300">
              <div className="flex items-start gap-3">
                <Timer className="w-5 h-5 text-amber-400 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-white">อย่านั่งติดที่นานเกินไป: </strong>
                  ลุกขึ้นยืน ยืดเหยียด หรือเดินขยับร่างกายทุกๆ 1 ชั่วโมง เพื่อกระตุ้นการไหลเวียนโลหิตและเผาผลาญพลังงาน
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-amber-400 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-white">ออกกำลังกายสม่ำเสมอ: </strong>
                  ผสมผสานระหว่าง <strong className="text-amber-200">คาร์ดิโอ</strong> (เดินเร็ว วิ่ง ปั่นจักรยาน) อย่างน้อย 150 นาทีต่อสัปดาห์ และ <strong className="text-amber-200">เวทเทรนนิ่ง</strong> 2 วันต่อสัปดาห์เพื่อรักษามวลกล้ามเนื้อ
                </div>
              </div>
            </div>
          </div>

          {/* Pillar 3: Sleep Quality */}
          <div className="bg-[#1e293b]/70 p-5 rounded-2xl border border-slate-700/60 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-indigo-950/80 text-indigo-400 border border-indigo-500/30">
                <Moon className="w-5 h-5" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                3. คุณภาพการนอนหลับ
              </h3>
            </div>

            <div className="space-y-3 text-sm sm:text-base leading-relaxed text-slate-300">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-400 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-white">นอนหลับ 7–8 ชั่วโมงต่อคืน: </strong>
                  เข้านอนและตื่นนอนให้ตรงเวลาทุกวัน เพื่อสร้างนาฬิกาชีวิต (Circadian Rhythm) ที่สมดุล
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-indigo-400 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-white">เตรียมตัวก่อนนอน: </strong>
                  งดจ้องหน้าจอมือถือหรือคอมพิวเตอร์อย่างน้อย 30 นาที และหลีกเลี่ยงคาเฟอีนหลังบ่ายสอง เพื่อให้ร่างกายหลับได้ลึกขึ้น
                </div>
              </div>
            </div>
          </div>

          {/* Pillar 4: Mental Health & Stress */}
          <div className="bg-[#1e293b]/70 p-5 rounded-2xl border border-slate-700/60 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-teal-950/80 text-teal-400 border border-teal-500/30">
                <Smile className="w-5 h-5" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                4. สุขภาพจิตและการจัดการความเครียด
              </h3>
            </div>

            <div className="space-y-3 text-sm sm:text-base leading-relaxed text-slate-300">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-teal-400 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-white">จัดเวลาพักผ่อน: </strong>
                  แบ่งเวลาทำกิจกรรมที่ชอบ เช่น อ่านหนังสือ ฟังเพลง หรือทำงานอดิเรกที่ทำให้จิตใจสงบ
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Wind className="w-5 h-5 text-teal-400 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-white">ฝึกสติและการหายใจ: </strong>
                  หายใจเข้า-ออกลึกๆ ช้าๆ เมื่อรู้สึกตึงเครียด ช่วยลดการหลั่งฮอร์โมนความเครียดได้อย่างรวดเร็ว
                </div>
              </div>
            </div>
          </div>

          {/* Pillar 5: Prevention & Screening */}
          <div className="bg-[#1e293b]/70 p-5 rounded-2xl border border-slate-700/60 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-sky-950/80 text-sky-400 border border-sky-500/30">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                5. การป้องกันและคัดกรองโรค
              </h3>
            </div>

            <div className="space-y-3 text-sm sm:text-base leading-relaxed text-slate-300">
              <div className="flex items-start gap-3">
                <Stethoscope className="w-5 h-5 text-sky-400 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-white">ตรวจสุขภาพประจำปี: </strong>
                  ตรวจวัดความดันโลหิต ค่าน้ำตาล ค่าไขมันในเลือด และการทำงานของตับ/ไตอย่างสม่ำเสมอเพื่อเฝ้าระวังความเสี่ยง
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-sky-400 mt-0.5 flex-shrink-0" />
                <div>
                  <strong className="text-white">เลี่ยงพฤติกรรมเสี่ยง: </strong>
                  งดสูบบุหรี่ และจำกัดการดื่มเครื่องดื่มแอลกอฮอล์ เพื่อรักษาระบบหลอดเลือดและอวัยวะภายในให้แข็งแรง
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 bg-slate-900 border-t border-slate-800 flex items-center justify-between gap-3 flex-shrink-0">
          <span className="text-xs sm:text-sm text-slate-400 hidden sm:inline">
            💖 สุขภาพดีเริ่มต้นที่การดูแลตัวเองอย่างสม่ำเสมอในทุกๆ วัน
          </span>
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold text-sm shadow-md transition-all ml-auto cursor-pointer"
          >
            เข้าใจแล้ว & ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
}
