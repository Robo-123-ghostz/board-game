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
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300 hover:bg-rose-500/20'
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
              <span>🔴 ยังไม่ได้เชื่อมต่อ Server</span>
            </>
          )}
          <Settings className="w-3.5 h-3.5 ml-0.5 opacity-70 hover:opacity-100" />
        </button>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5 text-left">
            <button
              onClick={handleClose}
              type="button"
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
                  className={`font-semibold px-2.5 py-0.5 rounded-md border ${
                    isConnected
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                      : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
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
                  placeholder="https://your-backend.onrender.com"
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500 text-xs sm:text-sm font-mono"
                />
                <div className="mt-2 text-[11px] text-slate-400 leading-relaxed bg-slate-950/60 p-2.5 rounded-lg border border-slate-800 space-y-1">
                  <p>✨ <b>เชื่อมต่ออัตโนมัติ:</b> ระบบจะตรวจจับและเชื่อมต่อเซิร์ฟเวอร์ให้อัตโนมัติ (Origin / Port 3001)</p>
                  <p>💡 <b>หากใช้งานผ่าน Cloud (Netlify/Vercel):</b> หาก Backend อยู่บน Cloud ให้กรอก URL HTTPS ของ Backend ที่นี่</p>
                </div>
              </div>

              {saveSuccess && (
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs">
                  <Check className="w-4 h-4" />
                  <span>บันทึกตั้งค่าเรียบร้อยแล้ว กำลังเชื่อมต่อ...</span>
                </div>
              )}

              <div className="flex items-center gap-2 pt-1">
                <Button type="submit" variant="primary" size="sm" className="flex-1 text-xs py-2.5 font-semibold">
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
    </>
  );
}
