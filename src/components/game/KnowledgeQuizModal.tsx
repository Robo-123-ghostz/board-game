'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ActiveQuizState } from '@/types/game';
import { Button } from '@/components/ui/button';
import { BookOpen, CheckCircle2, XCircle, HelpCircle, ArrowRight, Award } from 'lucide-react';

interface KnowledgeQuizModalProps {
  quiz: ActiveQuizState;
  isMyQuiz: boolean;
  onSubmitAnswer: (questionId: string, selectedIndex: number) => void;
  onDismiss: () => void;
}

export function KnowledgeQuizModal({
  quiz,
  isMyQuiz,
  onSubmitAnswer,
  onDismiss,
}: KnowledgeQuizModalProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const handleSubmit = () => {
    if (selectedIndex !== null && !quiz.submitted) {
      onSubmitAnswer(quiz.questionId, selectedIndex);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="max-w-xl w-full p-6 rounded-3xl border border-indigo-500/40 shadow-2xl space-y-5 bg-[#0d1130] text-slate-100"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-indigo-900/80 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                <BookOpen className="w-6 h-6 text-indigo-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <span>📚 การ์ดความรู้เบาหวาน</span>
                  <span className="text-xs bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 px-2.5 py-0.5 rounded-full font-bold">
                    ตอบถูก +5 คะแนน (ตอบผิด +0)
                  </span>
                </h3>
                <p className="text-xs text-slate-400">
                  {isMyQuiz ? 'เลือกคำตอบที่ถูกต้องเพื่อรับคะแนนโบนัส +5' : 'กำลังรอผู้เล่นในเทิร์นตอบคำถาม'}
                </p>
              </div>
            </div>
          </div>

          {/* Question Text */}
          <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300 uppercase tracking-wider">
              <HelpCircle className="w-4 h-4 text-indigo-400" />
              <span>คำถามความรู้:</span>
            </div>
            <p className="text-base font-bold text-white leading-relaxed">{quiz.question}</p>
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 gap-2.5">
            {quiz.options.map((opt, index) => {
              const label = String.fromCharCode(65 + index); // A, B, C, D
              const isSelected = selectedIndex === index;
              const isSubmitted = quiz.submitted;
              const isCorrectAnswer = isSubmitted && quiz.correctIndex === index;
              const isWrongSelection = isSubmitted && isSelected && !quiz.isCorrect;

              let buttonStyle =
                'bg-slate-900/60 border-slate-800 text-slate-200 hover:border-indigo-500/50';

              if (isSelected && !isSubmitted) {
                buttonStyle =
                  'bg-indigo-500/20 border-indigo-400 text-indigo-200 ring-2 ring-indigo-500/30 font-bold';
              }

              if (isSubmitted) {
                if (isCorrectAnswer) {
                  buttonStyle = 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold ring-2 ring-emerald-500/30';
                } else if (isWrongSelection) {
                  buttonStyle = 'bg-rose-500/20 border-rose-400 text-rose-300 font-bold';
                }
              }

              return (
                <button
                  key={index}
                  disabled={!isMyQuiz || isSubmitted}
                  onClick={() => setSelectedIndex(index)}
                  className={`flex items-center justify-between p-3.5 rounded-xl border text-left text-sm transition-all ${buttonStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs text-indigo-300 shrink-0">
                      {label}
                    </span>
                    <span>{opt}</span>
                  </div>

                  {isSubmitted && (
                    <div>
                      {isCorrectAnswer && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                      {isWrongSelection && <XCircle className="w-5 h-5 text-rose-400" />}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Post-Submission Result Feedback */}
          {quiz.submitted && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-3 pt-2"
            >
              {quiz.isCorrect ? (
                <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-400/80 text-emerald-300 flex items-start gap-3">
                  <Award className="w-7 h-7 text-emerald-400 shrink-0 mt-0.5 animate-bounce" />
                  <div>
                    <div className="font-extrabold text-base text-emerald-300">
                      🎉 ตอบถูกต้อง! (+5 คะแนน)
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {quiz.explanation}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-400/80 text-rose-300 flex items-start gap-3">
                  <XCircle className="w-7 h-7 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-extrabold text-base text-rose-300">
                      ❌ ยังไม่ถูกต้อง (+0 คะแนน ไม่ได้รับคะแนน)
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {quiz.explanation}
                    </p>
                  </div>
                </div>
              )}

              {isMyQuiz && (
                <Button
                  size="lg"
                  variant="primary"
                  onClick={onDismiss}
                  className="w-full py-3.5 font-bold gap-2 text-sm shadow-indigo-500/30"
                >
                  <span>กลับสู่เกม</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              )}
            </motion.div>
          )}

          {/* Submit Action Button */}
          {!quiz.submitted && isMyQuiz && (
            <Button
              size="lg"
              variant="primary"
              disabled={selectedIndex === null}
              onClick={handleSubmit}
              className="w-full py-3.5 font-bold gap-2 text-sm shadow-indigo-500/30"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>ส่งคำตอบ (Submit Answer)</span>
            </Button>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
