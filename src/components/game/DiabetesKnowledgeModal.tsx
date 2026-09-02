'use client';

import React from 'react';
import {
  X,
  BookOpen,
  AlertTriangle,
  Table,
  HeartCrack,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Syringe,
  Baby,
  Eye,
  Pill,
  Stethoscope,
  Info,
  Scale,
  Brain,
} from 'lucide-react';

interface DiabetesKnowledgeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DiabetesKnowledgeModal({ isOpen, onClose }: DiabetesKnowledgeModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-slate-950/75 backdrop-blur-sm animate-fade-in overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-[#0f172a] border border-slate-700/70 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-left text-slate-200 animate-scale-in my-auto"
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
            <div className="p-2.5 rounded-2xl bg-indigo-500/15 text-indigo-400 border border-indigo-500/30">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-800 text-xs font-semibold text-indigo-300 border border-slate-700">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                คู่มือการแพทย์ & สาระน่ารู้
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">
                ความรู้เรื่องโรคเบาหวาน (Diabetes Mellitus)
              </h2>
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed mt-2">
            <strong className="text-white">โรคเบาหวาน</strong> เป็นภาวะที่ระดับน้ำตาลในเลือดสูงกว่าปกติเรื้อรัง เกิดจากความผิดปกติของฮอร์โมน <strong className="text-indigo-300">"อินซูลิน"</strong> ที่สร้างจากตับอ่อน เมื่ออินซูลินขาดหรือทำงานได้ไม่เต็มที่ เซลล์จึงไม่สามารถดึงน้ำตาลไปใช้เป็นพลังงานได้ตามปกติ
          </p>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 sm:space-y-5 bg-[#0b1120] text-slate-200">
          {/* Section 1: Types of Diabetes */}
          <div className="bg-[#1e293b]/70 p-5 rounded-2xl border border-slate-700/60 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-indigo-950/80 text-indigo-400 border border-indigo-500/30">
                <Syringe className="w-5 h-5" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                1. ประเภทของโรคเบาหวาน
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm leading-relaxed">
              {/* Type 1 */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-700/60 space-y-1.5">
                <div className="font-bold text-sky-300 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
                  <span>เบาหวานชนิดที่ 1 (Type 1)</span>
                </div>
                <p className="text-slate-300 text-xs sm:text-sm">
                  เกิดจากภูมิคุ้มกันทำลายเซลล์ตับอ่อน ทำให้สร้างอินซูลินไม่ได้เลย มักพบในเด็กหรือวัยรุ่น ต้องรักษาด้วยการฉีดอินซูลินเป็นหลัก
                </p>
              </div>

              {/* Type 2 */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-700/60 space-y-1.5">
                <div className="font-bold text-teal-300 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-400" />
                  <span>เบาหวานชนิดที่ 2 (Type 2)</span>
                </div>
                <p className="text-slate-300 text-xs sm:text-sm">
                  <strong className="text-teal-200">พบบ่อยที่สุด (&gt;90% ของผู้ป่วย)</strong> เกิดจากภาวะดื้ออินซูลิน สัมพันธ์กับพันธุกรรม อายุ น้ำหนักเกิน และพฤติกรรมการกิน
                </p>
              </div>

              {/* Gestational */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-700/60 space-y-1.5">
                <div className="font-bold text-pink-300 flex items-center gap-2">
                  <Baby className="w-4 h-4 text-pink-400" />
                  <span>เบาหวานขณะตั้งครรภ์</span>
                </div>
                <p className="text-slate-300 text-xs sm:text-sm">
                  เกิดจากฮอร์โมนจากรกต้านการทำงานของอินซูลิน มักหายได้เองหลังคลอด แต่จะเพิ่มความเสี่ยงเป็นเบาหวานชนิดที่ 2 ในอนาคต
                </p>
              </div>

              {/* Other causes */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-700/60 space-y-1.5">
                <div className="font-bold text-amber-300 flex items-center gap-2">
                  <Info className="w-4 h-4 text-amber-400" />
                  <span>เบาหวานจากสาเหตุอื่น</span>
                </div>
                <p className="text-slate-300 text-xs sm:text-sm">
                  เช่น โรคของตับอ่อน การใช้ยาสเตียรอยด์เป็นเวลานาน หรือความผิดปกติทางพันธุกรรมเฉพาะ
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Symptoms */}
          <div className="bg-[#1e293b]/70 p-5 rounded-2xl border border-slate-700/60 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-950/80 text-amber-400 border border-amber-500/30">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  2. อาการเตือนที่ควรสังเกต
                </h3>
                <p className="text-xs sm:text-sm text-slate-400">
                  หากระดับน้ำตาลในเลือดสูงต่อเนื่อง มักเริ่มแสดงอาการเด่นชัดดังนี้:
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm sm:text-base text-slate-300">
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-900/90 border border-slate-700/60">
                <CheckCircle2 className="w-5 h-5 text-amber-400 mt-0.5 shrink-0" />
                <div>
                  <strong className="text-white">ปัสสาวะบ่อยผิดปกติ:</strong> โดยเฉพาะต้องตื่นมาปัสสาวะตอนกลางคืนหลายรอบ
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-900/90 border border-slate-700/60">
                <CheckCircle2 className="w-5 h-5 text-amber-400 mt-0.5 shrink-0" />
                <div>
                  <strong className="text-white">กระหายน้ำบ่อย คอแห้ง:</strong> หิวน้ำตลอดเวลา ดื่มน้ำมากผิดปกติ
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-900/90 border border-slate-700/60">
                <CheckCircle2 className="w-5 h-5 text-amber-400 mt-0.5 shrink-0" />
                <div>
                  <strong className="text-white">หิวบ่อย น้ำหนักลดฮวบ:</strong> กินจุแต่น้ำหนักลด เพราะเซลล์ขาดพลังงาน
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-900/90 border border-slate-700/60">
                <CheckCircle2 className="w-5 h-5 text-amber-400 mt-0.5 shrink-0" />
                <div>
                  <strong className="text-white">อ่อนเพลีย เหนื่อยง่าย:</strong> ไม่มีเรี่ยวแรง ร่างกายนำน้ำตาลไปใช้ไม่ได้
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-900/90 border border-slate-700/60">
                <CheckCircle2 className="w-5 h-5 text-amber-400 mt-0.5 shrink-0" />
                <div>
                  <strong className="text-white">ตาพร่ามัว:</strong> มองเห็นไม่ชัด จากภาวะเลนส์ตาบวมน้ำตาล
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-900/90 border border-slate-700/60">
                <CheckCircle2 className="w-5 h-5 text-amber-400 mt-0.5 shrink-0" />
                <div>
                  <strong className="text-white">แผลหายช้า ติดเชื้อง่าย:</strong> ภูมิต้านทานลดลง แผลเรื้อรังโดยเฉพาะที่เท้า
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Diagnostic Table */}
          <div className="bg-[#1e293b]/70 p-5 rounded-2xl border border-slate-700/60 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-teal-950/80 text-teal-400 border border-teal-500/30">
                <Table className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  3. เกณฑ์การวินิจฉัยทางการแพทย์
                </h3>
                <p className="text-xs sm:text-sm text-slate-400">
                  เกณฑ์มาตรฐานระดับน้ำตาลในเลือดสำหรับการวินิจฉัย
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-700/70">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-slate-200 font-bold border-b border-slate-700">
                    <th className="p-3">วิธีการตรวจ</th>
                    <th className="p-3 text-teal-300">ค่าปกติ</th>
                    <th className="p-3 text-amber-300">กลุ่มเสี่ยง (Pre-diabetes)</th>
                    <th className="p-3 text-rose-300">วินิจฉัยเบาหวาน</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  <tr className="hover:bg-slate-800/50">
                    <td className="p-3 font-medium text-white">น้ำตาลหลังอดอาหาร 8 ชม. (FPG)</td>
                    <td className="p-3 text-teal-300">&lt; 100 mg/dL</td>
                    <td className="p-3 text-amber-300">100 – 125 mg/dL</td>
                    <td className="p-3 font-bold text-rose-300">≥ 126 mg/dL</td>
                  </tr>
                  <tr className="hover:bg-slate-800/50">
                    <td className="p-3 font-medium text-white">น้ำตาลสะสม (HbA1c)</td>
                    <td className="p-3 text-teal-300">&lt; 5.7%</td>
                    <td className="p-3 text-amber-300">5.7% – 6.4%</td>
                    <td className="p-3 font-bold text-rose-300">≥ 6.5%</td>
                  </tr>
                  <tr className="hover:bg-slate-800/50">
                    <td className="p-3 font-medium text-white">ตรวจหลังดื่มกลูโคส 2 ชม. (OGTT)</td>
                    <td className="p-3 text-teal-300">&lt; 140 mg/dL</td>
                    <td className="p-3 text-amber-300">140 – 199 mg/dL</td>
                    <td className="p-3 font-bold text-rose-300">≥ 200 mg/dL</td>
                  </tr>
                  <tr className="hover:bg-slate-800/50">
                    <td className="p-3 font-medium text-white">น้ำตาลสุ่มตรวจ (มีอาการชัดเจน)</td>
                    <td className="p-3 text-slate-500">-</td>
                    <td className="p-3 text-slate-500">-</td>
                    <td className="p-3 font-bold text-rose-300">≥ 200 mg/dL</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 4: Complications */}
          <div className="bg-[#1e293b]/70 p-5 rounded-2xl border border-slate-700/60 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-rose-950/80 text-rose-400 border border-rose-500/30">
                <HeartCrack className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  4. ภาวะแทรกซ้อนอันตรายหากคุมน้ำตาลไม่ได้
                </h3>
                <p className="text-xs sm:text-sm text-slate-400">
                  น้ำตาลที่สูงต่อเนื่องทำลายหลอดเลือดและเส้นประสาททั่วร่างกาย:
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm leading-relaxed">
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-700/60 space-y-2">
                <h4 className="font-bold text-rose-300 flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-rose-400" />
                  <span>หลอดเลือดขนาดเล็ก (Microvascular)</span>
                </h4>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-300">
                  <li>• <strong className="text-white">เบาหวานขึ้นจอตา:</strong> หลอดเลือดในตาเปราะแตก อาจทำให้สูญเสียการมองเห็น</li>
                  <li>• <strong className="text-white">เบาหวานลงไต:</strong> ไตเสื่อม รั่วโปรตีน เสี่ยงต่อไตวายเรื้อรัง</li>
                  <li>• <strong className="text-white">ปลายประสาทเสื่อม:</strong> ชาเท้า ไม่รู้ตัวเมื่อมีแผล เสี่ยงต่อการติดเชื้อรุนแรง</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-700/60 space-y-2">
                <h4 className="font-bold text-purple-300 flex items-center gap-1.5">
                  <Brain className="w-4 h-4 text-purple-400" />
                  <span>หลอดเลือดขนาดใหญ่ (Macrovascular)</span>
                </h4>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-300">
                  <li>• <strong className="text-white">โรคหลอดเลือดหัวใจ:</strong> กล้ามเนื้อหัวใจขาดเลือด หลอดเลือดหัวใจตีบ</li>
                  <li>• <strong className="text-white">โรคหลอดเลือดสมอง:</strong> อัมพฤกษ์ อัมพาต จากเส้นเลือดสมองตีบหรือแตก</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Section 5: Pillars of Care */}
          <div className="bg-[#1e293b]/70 p-5 rounded-2xl border border-slate-700/60 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-teal-950/80 text-teal-400 border border-teal-500/30">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                5. เสาหลักการรักษาและควบคุมโรค
              </h3>
            </div>

            <div className="space-y-2.5 text-sm sm:text-base leading-relaxed text-slate-300">
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-900/90 border border-slate-700/60">
                <Scale className="w-5 h-5 text-teal-400 mt-0.5 shrink-0" />
                <div>
                  <strong className="text-teal-200">ปรับพฤติกรรมการกินและออกกำลังกาย: </strong>
                  คุมอาหารด้วยสูตร 2:1:1 ออกกำลังกายสม่ำเสมอ และรักษาน้ำหนักตัวในเกณฑ์สุขภาพ
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-900/90 border border-slate-700/60">
                <Pill className="w-5 h-5 text-sky-400 mt-0.5 shrink-0" />
                <div>
                  <strong className="text-sky-200">การใช้ยาตามแพทย์สั่ง: </strong>
                  รับประทานยาหรือฉีดอินซูลินให้ตรงเวลาสม่ำเสมอ ห้ามหยุดหรือปรับขนาดยาเอง
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-900/90 border border-slate-700/60">
                <Stethoscope className="w-5 h-5 text-indigo-400 mt-0.5 shrink-0" />
                <div>
                  <strong className="text-indigo-200">การตรวจติดตามสม่ำเสมอ: </strong>
                  เจาะค่าน้ำตาลปลายนิ้วตามคำแนะนำ และพบแพทย์ตรวจเช็กสุขภาพประจำปีอย่างต่อเนื่อง
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 bg-slate-900 border-t border-slate-800 flex items-center justify-between gap-3 flex-shrink-0">
          <span className="text-xs sm:text-sm text-slate-400 hidden sm:inline">
            📘 ความรู้คือพลังที่สำคัญที่สุดในการป้องกันและรับมือกับเบาหวาน
          </span>
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-slate-950 font-bold text-sm shadow-md transition-all ml-auto cursor-pointer"
          >
            เข้าใจแล้ว & ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
}
