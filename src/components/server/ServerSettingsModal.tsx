'use client';

import React, { useState } from 'react';
import { useSocket } from '@/lib/socketContext';
import { Button } from '@/components/ui/button';
import { Wifi, WifiOff, Settings, Server, RotateCcw, X, Check } from 'lucide-react';

interface ServerSettingsModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  triggerButton?: boolean;
}

export function ServerSettingsModal({
  isOpen: externalIsOpen,
  onClose: externalOnClose,
  triggerButton = true,
}: ServerSettingsModalProps) {
  const { isConnected, activeServerUrl, customSocketUrl, setCustomSocketUrl, resetSocketUrl } = useSocket();
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const cleanCustomUrl = customSocketUrl && !customSocketUrl.includes('netlify.app') && !customSocketUrl.includes('vercel.app') ? customSocketUrl : '';
  const [inputUrl, setInputUrl] = useState(cleanCustomUrl);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const isModalOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;

  const handleOpen = () => {
    const cleanUrl = customSocketUrl && !customSocketUrl.includes('netlify.app') && !customSocketUrl.includes('vercel.app') ? customSocketUrl : (activeServerUrl || '');
    setInputUrl(cleanUrl);
    setSaveSuccess(false);
    if (externalIsOpen === undefined) {
      setInternalIsOpen(true);
    }
  };

  const handleClose = () => {
    if (externalOnClose) {
      externalOnClose();
    } else {
      setInternalIsOpen(false);
    }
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
    <>
      {triggerButton && (
        <button
          onClick={handleOpen}
          type="button"
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md border transition-all cursor-pointer ${
            isConnected
              ? 'bg-[#0f1838]/90 border-emerald-500/40 text-emerald-300 shadow-emerald-950/40 hover:border-emerald-400'
              : 'bg-[#1e1022]/90 border-rose-500/40 text-rose-300 shadow-rose-950/40 hover:border-rose-400'
          }`}
          title="ตั้งค่าการเชื่อมต่อ Server"
        >
          {isConnected ? (
            <>
              <Wifi className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span>🟢 Server พร้อม</span>
            </>
          ) : (
            <>
              <WifiOff className="w-3.5 h-3.5 text-rose-400" />
              <span>🔴 ยังไม่ได้เชื่อมต่อ</span>
            </>
          )}
          <Settings className="w-3.5 h-3.5 ml-0.5 opacity-70 hover:opacity-100" />
        </button>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md bg-[#0d1130] border border-indigo-500/30 rounded-3xl p-6 shadow-2xl space-y-5 text-left text-slate-100">
            <button
              onClick={handleClose}
              type="button"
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
                <div className="mt-2 text-[11px] text-slate-400 leading-relaxed bg-slate-900/60 p-2.5 rounded-xl border border-indigo-950 space-y-1">
                  <p>✨ <b>เชื่อมต่ออัตโนมัติ:</b> ระบบจะตรวจจับและเชื่อมต่อเซิร์ฟเวอร์ให้อัตโนมัติ</p>
                </div>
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
    </>
  );
}

