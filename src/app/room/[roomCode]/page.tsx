'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from '@/lib/socketContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/types/game';
import { KnowledgeQuizModal } from '@/components/game/KnowledgeQuizModal';
import { soundManager } from '@/lib/soundManager';
import {
  Copy,
  Check,
  Crown,
  UserCheck,
  UserX,
  Users,
  Play,
  LogOut,
  XCircle,
  AlertCircle,
  Sparkles,
  ShieldAlert,
  Trophy,
  Sliders,
  Award,
  Zap,
  Trash2,
  Clock,
  Target,
  RefreshCw,
  BookOpen,
  Volume2,
  VolumeX,
  Share2,
  ChevronDown,
  ChevronUp,
  Wifi,
  WifiOff,
} from 'lucide-react';

export default function RoomPage() {
  const router = useRouter();
  const params = useParams();
  const roomCode = ((params.roomCode || params.code) as string)?.toUpperCase();
  const {
    socket,
    isConnected,
    session,
    gameState,
    lastError,
    setSession,
    setRoom,
    toggleReady,
    setMaxRounds,
    startGame,
    playCard,
    discardCard,
    submitKnowledgeAnswer,
    dismissKnowledgeQuiz,
    sendGameAction,
    leaveRoom,
  } = useSocket();

  const [copied, setCopied] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [kickedModal, setKickedModal] = useState(false);
  const [closedModal, setClosedModal] = useState(false);
  const [selectedTargetId, setSelectedTargetId] = useState<string>('');
  const [isMuted, setIsMuted] = useState(false);
  const [isActionBusy, setIsActionBusy] = useState(false);
  const [showLog, setShowLog] = useState(false); // Collapsible log for Mobile

  const logEndRef = useRef<HTMLDivElement>(null);
  const prevRoundRef = useRef<number | null>(null);
  const prevStatusRef = useRef<string | null>(null);

  // Initialize sound mute state
  useEffect(() => {
    setIsMuted(soundManager.getIsMuted());
  }, []);

  // Current player info
  const currentPlayer = gameState?.players?.find((p) => p.id === session?.playerId);
  const isHost = currentPlayer?.isHost || session?.isHost || false;
  const isMyTurn = gameState?.currentPlayerId === session?.playerId;
  const activeTurnPlayer = gameState?.players?.find((p) => p.id === gameState?.currentPlayerId);
  const otherPlayers = gameState?.players?.filter((p) => p.id !== session?.playerId) || [];

  // Active quiz info
  const activeQuiz = gameState?.activeQuiz;
  const isMyQuiz = activeQuiz?.playerId === session?.playerId;

  // Sound triggers on state changes
  useEffect(() => {
    if (!gameState) return;

    if (prevStatusRef.current !== gameState.status) {
      if (gameState.status === 'PLAYING') {
        soundManager.play('game_start');
      } else if (gameState.status === 'FINISHED') {
        soundManager.play('winner');
      }
      prevStatusRef.current = gameState.status;
    }

    if (prevRoundRef.current !== null && prevRoundRef.current !== gameState.currentRound) {
      soundManager.play('round_start');
    }
    prevRoundRef.current = gameState.currentRound;
  }, [gameState]);

  // Default target player for targeted cards
  useEffect(() => {
    if (otherPlayers.length > 0 && !selectedTargetId) {
      setSelectedTargetId(otherPlayers[0].id);
    }
  }, [otherPlayers, selectedTargetId]);

  // Auto scroll logs to bottom when expanded
  useEffect(() => {
    if (showLog) {
      logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [gameState?.gameLog, showLog]);

  // Handle Socket Events
  useEffect(() => {
    if (!socket) return;

    const handleKicked = () => {
      setKickedModal(true);
      setSession(null);
      setRoom(null);
    };

    const handleRoomClosed = () => {
      setClosedModal(true);
      setSession(null);
      setRoom(null);
    };

    socket.on('kicked', handleKicked);
    socket.on('room-closed', handleRoomClosed);

    return () => {
      socket.off('kicked', handleKicked);
      socket.off('room-closed', handleRoomClosed);
    };
  }, [socket, setRoom, setSession]);

  // Sound Toggle Handler
  const handleToggleSound = () => {
    const muted = soundManager.toggleMute();
    setIsMuted(muted);
  };

  // Share / Copy Room Code Handler (Web Share API for Mobile)
  const handleShareRoom = async () => {
    if (!roomCode) return;
    const directJoinUrl = typeof window !== 'undefined' ? `${window.location.origin}/join?code=${roomCode}` : '';
    const shareData = {
      title: 'ภารกิจพิชิตเบาหวาน',
      text: `เข้าร่วมห้องเกมเบาหวาน รหัสห้อง: ${roomCode}`,
      url: directJoinUrl || window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {}
    }

    // Fallback to Clipboard Copy of Direct URL
    if (directJoinUrl) {
      navigator.clipboard.writeText(directJoinUrl);
    } else {
      navigator.clipboard.writeText(roomCode);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Kick Player
  const handleKickPlayer = (targetPlayerId: string) => {
    if (!socket || !roomCode || !session?.playerId) return;
    setErrorMessage('');
    socket.emit(
      'kick-player',
      { roomCode, hostPlayerId: session.playerId, targetPlayerId },
      (res: { success: boolean; error?: string }) => {
        if (!res.success && res.error) {
          setErrorMessage(res.error);
        }
      }
    );
  };

  // Debounced Action Wrapper (Spam protection)
  const executeDebouncedAction = (fn: () => void) => {
    if (isActionBusy) return;
    setIsActionBusy(true);
    fn();
    setTimeout(() => setIsActionBusy(false), 400);
  };

  // Computations
  const playerCount = gameState?.players?.length || 0;
  const minPlayers = 2;
  const maxPlayers = 6;
  const hasMinPlayers = playerCount >= minPlayers && playerCount <= maxPlayers;
  const allNonHostReady = gameState?.players?.length
    ? gameState.players.filter((p) => !p.isHost).every((p) => p.isReady)
    : false;
  const canStartGame = isHost && hasMinPlayers && allNonHostReady && gameState?.status === 'LOBBY';

  // Helper for Card Badge Color (Specific STEP 7 Color Styling Rules)
  const getCardTypeColor = (type: string, points: number = 0) => {
    switch (type) {
      case 'FOOD':
        return points >= 0
          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
          : 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      case 'ACTIVITY':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'MEDICINE':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      case 'KNOWLEDGE':
        return 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30';
      case 'EVENT':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'COMPLICATION':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      default:
        return 'bg-teal-500/20 text-teal-300 border-teal-500/30';
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-start p-2.5 sm:p-6 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black text-slate-100 max-w-full overflow-x-hidden">
      
      {/* Knowledge Quiz Modal */}
      {activeQuiz && (
        <KnowledgeQuizModal
          quiz={activeQuiz}
          isMyQuiz={isMyQuiz}
          onSubmitAnswer={(qId, sIdx) => {
            submitKnowledgeAnswer(qId, sIdx);
          }}
          onDismiss={() => {
            dismissKnowledgeQuiz();
          }}
        />
      )}

      {/* Kicked Modal */}
      {kickedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="glass-panel max-w-md w-full p-6 rounded-3xl border border-rose-500/50 space-y-4 text-center">
            <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto animate-bounce" />
            <h3 className="text-xl font-bold text-rose-300">คุณถูกเตะออกจากห้อง</h3>
            <p className="text-sm text-slate-300">Host ได้ทำการนำคุณออกจากห้องเกมนี้แล้ว</p>
            <Button variant="danger" className="w-full py-3" onClick={() => router.push('/')}>
              กลับสู่หน้าหลัก
            </Button>
          </div>
        </div>
      )}

      {/* Room Closed Modal */}
      {closedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="glass-panel max-w-md w-full p-6 rounded-3xl border border-amber-500/50 space-y-4 text-center">
            <XCircle className="w-12 h-12 text-amber-500 mx-auto" />
            <h3 className="text-xl font-bold text-amber-300">ห้องถูกปิดแล้ว</h3>
            <p className="text-sm text-slate-300">Host ได้ทำการปิดห้องหรือออกจากระบบแล้ว</p>
            <Button variant="secondary" className="w-full py-3" onClick={() => router.push('/')}>
              กลับสู่หน้าหลัก
            </Button>
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className="w-full max-w-4xl space-y-3 sm:space-y-5">

        {/* 1. COMPACT MOBILE HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-2 glass-panel p-3 rounded-2xl border border-teal-500/30">
          <div className="flex items-center gap-2">
            <h1 className="text-lg sm:text-2xl font-extrabold bg-gradient-to-r from-teal-300 via-emerald-300 to-sky-300 bg-clip-text text-transparent">
              ภารกิจพิชิตเบาหวาน
            </h1>
            {gameState?.status === 'PLAYING' && (
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-slate-900 text-teal-400 border border-slate-800">
                R{gameState?.currentRound || 1}/{gameState?.maxRounds || 10}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Real-Time Mobile Connection Status Indicator */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 text-[11px] font-semibold">
              {isConnected ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-emerald-300 hidden sm:inline">🟢 เชื่อมต่อแล้ว</span>
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                  <span className="text-rose-400 font-bold">🔴 หลุดจาก Server</span>
                </>
              )}
            </div>

            {/* Sound Toggle Button */}
            <button
              onClick={handleToggleSound}
              title={isMuted ? 'เปิดเสียง' : 'ปิดเสียง'}
              className="p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white flex items-center gap-1 text-xs font-semibold"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            </button>

            {/* Room Code Badge + Web Share API */}
            <div className="flex items-center gap-1.5 bg-slate-900 px-2.5 py-1 rounded-xl border border-slate-700">
              <span className="font-mono text-sm font-extrabold text-teal-300 tracking-wider">
                {roomCode}
              </span>
              <button
                onClick={handleShareRoom}
                title="แชร์ / คัดลอกรหัสห้อง"
                className="p-1 rounded bg-teal-500/10 hover:bg-teal-500/20 text-teal-400"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
              </button>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                leaveRoom();
                router.push('/');
              }}
              className="p-2 text-xs text-slate-400 hover:text-rose-400 border border-slate-800"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Connection Loss Warning Banner */}
        {!isConnected && (
          <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/50 text-rose-200 text-xs font-bold flex items-center justify-between animate-pulse">
            <div className="flex items-center gap-2">
              <WifiOff className="w-4 h-4 text-rose-400 shrink-0" />
              <span>การเชื่อมต่อขาดหาย กำลังพยายามเชื่อมต่อใหม่...</span>
            </div>
          </div>
        )}

        {/* Global Error Banner */}
        {(errorMessage || lastError) && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMessage || lastError}</span>
          </div>
        )}

        {/* VIEW MODE 1: LOBBY VIEW */}
        {gameState?.status === 'LOBBY' ? (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-1">
              <div className="flex items-center gap-2 text-slate-300 text-sm font-medium">
                <Users className="w-5 h-5 text-teal-400" />
                <span>ผู้เล่น:</span>
                <span
                  className={`font-bold text-base px-2.5 py-0.5 rounded-full ${
                    playerCount >= 2
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  }`}
                >
                  {playerCount} / {maxPlayers}
                </span>
              </div>

              {playerCount < minPlayers ? (
                <div className="text-xs text-amber-300 bg-amber-500/10 px-3 py-1.5 rounded-xl border border-amber-500/20 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
                  <span>ต้องมีผู้เล่นอย่างน้อย 2 คน</span>
                </div>
              ) : !allNonHostReady ? (
                <div className="text-xs text-amber-300 bg-amber-500/10 px-3 py-1.5 rounded-xl border border-amber-500/20 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
                  <span>ทุกคนต้องกดพร้อมก่อนเริ่มเกม</span>
                </div>
              ) : (
                <div className="text-xs text-emerald-300 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20 flex items-center gap-1.5 font-medium">
                  <Check className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>พร้อมแล้ว! Host สามารถกดเริ่มได้</span>
                </div>
              )}
            </div>

            {/* Host Options */}
            {isHost && (
              <div className="glass-panel p-3.5 rounded-2xl border border-teal-500/30 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-teal-300">
                  <Sliders className="w-4 h-4 text-teal-400" />
                  <span>รอบการแข่งขัน (Host Options)</span>
                </div>
                <div className="flex items-center justify-between gap-2 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                  <div className="text-xs text-slate-300 font-medium">รอบ:</div>
                  <div className="flex items-center gap-1.5">
                    {[7, 8, 9, 10].map((r) => (
                      <button
                        key={r}
                        onClick={() => setMaxRounds(r)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all border ${
                          (gameState?.maxRounds || 10) === r
                            ? 'bg-teal-500 text-white border-teal-400 shadow-md shadow-teal-500/30'
                            : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Multiplayer Invite Card */}
            <div className="glass-panel p-4 rounded-2xl border border-sky-500/30 bg-sky-950/20 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
                  <Share2 className="w-4 h-4 text-sky-400" />
                  <span>วิธีเชิญผู้อื่นร่วมเล่น (Multiplayer Invite)</span>
                </div>
                <span className="text-[10px] bg-sky-500/20 text-sky-300 border border-sky-500/30 px-2 py-0.5 rounded-full font-medium">
                  2 - 6 คน
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                <div className="text-center sm:text-left space-y-0.5">
                  <div className="text-[10px] text-slate-400">รหัสห้องสำหรับเข้าร่วม</div>
                  <div className="text-2xl font-mono font-black text-teal-300 tracking-wider">
                    {roomCode}
                  </div>
                </div>

                <Button
                  size="sm"
                  variant="primary"
                  onClick={handleShareRoom}
                  className="w-full sm:w-auto gap-2 py-2 px-4 text-xs font-bold"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-300" />
                      <span>คัดลอกลิงก์แล้ว!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4" />
                      <span>แชร์ / คัดลอกลิงก์เชิญเพื่อน</span>
                    </>
                  )}
                </Button>
              </div>

              <div className="text-[11px] text-slate-300 bg-slate-900/40 p-2.5 rounded-xl border border-slate-800/80 space-y-1">
                <div className="font-semibold text-sky-300 flex items-center gap-1">
                  <span>💡 คำแนะนำการเข้าเล่นหลายคน:</span>
                </div>
                <ul className="list-disc list-inside space-y-0.5 text-slate-400 text-[10.5px]">
                  <li>
                    <b>มือถือ / อุปกรณ์อื่นใน Wi-Fi เดียวกัน:</b> เปิดบราวเซอร์แล้วเข้า URL ที่ใช้ IP เครื่อง Host (เช่น <code className="text-teal-300 font-mono">http://{typeof window !== 'undefined' ? window.location.host : '...'}</code>) แล้วกรอกรหัสห้อง
                  </li>
                  <li>
                    <b>ทดสอบบนคอมพิวเตอร์เครื่องเดียวกัน:</b> เปิดแท็บใหม่ (หรือหน้าต่าง Incognito) แล้วกดเข้าห้องได้ทันที!
                  </li>
                </ul>
              </div>
            </div>

            <div className="glass-panel p-4 rounded-2xl border border-slate-800 space-y-2.5">
              <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                ผู้เล่นในห้องทั้งหมด
              </h2>

              <div className="grid grid-cols-1 gap-2">
                {gameState?.players?.map((p) => {
                  const isMe = p.id === session?.playerId;

                  return (
                    <div
                      key={p.id}
                      className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                        isMe
                          ? 'bg-teal-950/40 border-teal-500/40'
                          : 'bg-slate-900/60 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-teal-300 text-xs">
                          {p.name.charAt(0)}
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                            <span>{p.name}</span>
                            {isMe && <span className="text-[10px] text-teal-400 font-normal">(คุณ)</span>}
                            {p.isHost && (
                              <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-1.5 py-0.2 rounded-full">
                                Host
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {p.isHost ? (
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30">
                            ผู้สร้าง
                          </span>
                        ) : p.isReady ? (
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            พร้อมแล้ว
                          </span>
                        ) : (
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                            ยังไม่พร้อม
                          </span>
                        )}

                        {isHost && !p.isHost && (
                          <button
                            onClick={() => handleKickPlayer(p.id)}
                            className="px-2 py-0.5 text-xs text-rose-400 hover:bg-rose-500/10 rounded border border-rose-500/20"
                          >
                            เตะ
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-1">
              {isHost ? (
                <Button
                  size="lg"
                  variant="primary"
                  disabled={!canStartGame}
                  onClick={startGame}
                  className="w-full min-h-[52px] text-base font-bold gap-2 shadow-teal-500/30"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>เริ่มเกม (Start Game)</span>
                </Button>
              ) : (
                <Button
                  size="lg"
                  variant={currentPlayer?.isReady ? 'outline' : 'primary'}
                  onClick={toggleReady}
                  className="w-full min-h-[52px] text-base font-bold gap-2"
                >
                  {currentPlayer?.isReady ? (
                    <>
                      <UserX className="w-5 h-5" />
                      <span>ยกเลิกพร้อม</span>
                    </>
                  ) : (
                    <>
                      <UserCheck className="w-5 h-5" />
                      <span>พร้อมแล้ว</span>
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        ) : gameState?.status === 'FINISHED' ? (
          /* VIEW MODE 3: GAME FINISHED */
          <div className="glass-panel p-6 rounded-3xl border border-amber-500/50 shadow-2xl space-y-5 text-center">
            <Award className="w-14 h-14 text-amber-400 mx-auto animate-bounce" />
            <h2 className="text-2xl font-extrabold bg-gradient-to-r from-amber-300 to-teal-300 bg-clip-text text-transparent">
              🏆 การแข่งขันสิ้นสุดแล้ว!
            </h2>

            {gameState.winnerName && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 max-w-sm mx-auto">
                <div className="text-xs text-amber-300 font-semibold">👑 WINNER (อันดับ 1)</div>
                <div className="text-xl font-bold text-white mt-0.5">{gameState.winnerName}</div>
              </div>
            )}

            <div className="space-y-2 text-left">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                อันดับคะแนนสุดท้าย (Final Leaderboard)
              </h3>
              <div className="space-y-1.5">
                {gameState.finalStandings?.map((st) => (
                  <div
                    key={st.playerId}
                    className={`flex items-center justify-between p-3 rounded-xl border ${
                      st.rank === 1 ? 'bg-amber-500/15 border-amber-400/80' : 'bg-slate-900/60 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-amber-400 text-slate-950 font-bold flex items-center justify-center text-xs">
                        #{st.rank}
                      </div>
                      <span className="font-bold text-white text-sm">{st.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-base font-extrabold text-teal-300">{st.score} คะแนน</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Button size="lg" variant="primary" onClick={() => router.push('/')} className="w-full min-h-[52px] font-bold">
              กลับสู่หน้าแรก
            </Button>
          </div>
        ) : (
          /* VIEW MODE 2: REWORKED SIMPLIFIED GAME BOARD (2 CARDS PER ROW MOBILE GRID) */
          <div className="space-y-3 sm:space-y-4">
            
            {/* 2. CURRENT TURN BANNER */}
            {isMyTurn ? (
              <div className="glass-panel p-3.5 sm:p-4 rounded-2xl border-2 border-emerald-400 bg-emerald-950/40 text-center shadow-lg space-y-0.5">
                <div className="text-xl sm:text-2xl font-black text-emerald-300 flex items-center justify-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping shrink-0" />
                  <span>🟢 ถึงตาคุณ (Your Turn)</span>
                </div>
                <p className="text-xs text-emerald-200/90 font-medium">
                  กด &quot;🃏 จั่วการ์ด&quot; ➔ เลือกเล่นการ์ด ➔ กด &quot;🔄 จบเทิร์น&quot;
                </p>
              </div>
            ) : (
              <div className="glass-panel p-3 rounded-2xl border border-slate-800 bg-slate-900/80 text-center">
                <div className="text-sm sm:text-base font-bold text-amber-300 flex items-center justify-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400 animate-spin" />
                  <span>⏳ รอ {activeTurnPlayer?.name || 'ผู้เล่นอื่น'} เล่น...</span>
                </div>
              </div>
            )}

            {/* 3. MY SCORE BOX */}
            {currentPlayer && (
              <div className="glass-panel p-3 sm:p-4 rounded-2xl border border-teal-500/30 bg-slate-900/90 flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-slate-400 font-semibold uppercase">คะแนนของฉัน</div>
                  <div className="text-3xl font-extrabold text-teal-300">{currentPlayer.score}</div>
                </div>
                <div className="text-right text-xs text-slate-400">
                  เป้าหมาย: <b className="text-white">100</b><br />
                  ห่าง: <b className="text-amber-300">±{Math.abs(currentPlayer.score - 100)}</b>
                </div>
              </div>
            )}

            {/* 4. COMPACT PLAYERS HUD */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-400 uppercase px-1">
                ผู้เล่นในห้อง ({playerCount} คน)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {gameState?.players?.map((p) => {
                  const isCurrentTurn = p.id === gameState?.currentPlayerId;
                  const isMe = p.id === session?.playerId;

                  return (
                    <div
                      key={p.id}
                      className={`p-2 rounded-xl border flex items-center justify-between text-xs ${
                        isCurrentTurn
                          ? 'border-amber-400 bg-amber-500/10 ring-1 ring-amber-400/40'
                          : isMe
                          ? 'border-teal-500/40 bg-teal-950/20'
                          : 'border-slate-800 bg-slate-900/60'
                      }`}
                    >
                      <div className="truncate pr-1">
                        <div className="font-bold text-white truncate flex items-center gap-1">
                          <span>{p.name}</span>
                          {p.isHost && <Crown className="w-3 h-3 text-amber-400 shrink-0" />}
                        </div>
                        <div className="text-[10px] text-slate-400">{p.handCount || p.hand?.length || 0} ใบ</div>
                      </div>
                      <div className="font-extrabold text-teal-300 text-sm shrink-0">{p.score}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 5. MY HAND CARDS — 2 CARDS PER ROW MOBILE GRID */}
            <div className="glass-panel p-3 sm:p-4 rounded-2xl border border-teal-500/40 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-teal-300">
                  <Sparkles className="w-4 h-4 text-teal-400" />
                  <span>การ์ดในมือ ({currentPlayer?.hand?.length || 0} ใบ)</span>
                </div>

                {otherPlayers.length > 0 && (
                  <select
                    value={selectedTargetId}
                    onChange={(e) => setSelectedTargetId(e.target.value)}
                    className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-0.5 text-white text-[11px]"
                  >
                    {otherPlayers.map((op) => (
                      <option key={op.id} value={op.id}>
                        เป้าหมาย: {op.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* 2-Column Mobile Card Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3">
                {currentPlayer?.hand?.map((c: Card) => {
                  const pointsSign = c.points >= 0 ? `+${c.points}` : `${c.points}`;

                  return (
                    <div
                      key={c.id}
                      className="glass-card p-3 rounded-xl border border-slate-700/80 flex flex-col justify-between space-y-2 bg-slate-900/90 shadow-md"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${getCardTypeColor(c.type, c.points)}`}>
                            {c.type}
                          </span>
                          <span className={`text-[11px] font-extrabold ${c.points >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {pointsSign}
                          </span>
                        </div>

                        <div className="font-bold text-white text-xs leading-snug line-clamp-2">
                          {c.name}
                        </div>
                        <div className="text-[10px] text-slate-400 leading-tight line-clamp-2">
                          {c.description}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 pt-1.5 border-t border-slate-800">
                        <Button
                          size="sm"
                          variant="primary"
                          disabled={!isMyTurn || isActionBusy}
                          onClick={() =>
                            executeDebouncedAction(() => {
                              playCard(c.id, selectedTargetId);
                              soundManager.play(c.points >= 0 ? 'score_up' : 'score_down');
                            })
                          }
                          className="flex-1 py-1 text-[11px] font-bold gap-0.5"
                        >
                          <Zap className="w-3 h-3" />
                          <span>เล่น</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={!isMyTurn || isActionBusy}
                          onClick={() =>
                            executeDebouncedAction(() => {
                              discardCard(c.id);
                              soundManager.play('card_discard');
                            })
                          }
                          className="p-1 text-[11px] text-slate-400 hover:text-rose-400 border border-slate-800"
                          title="ทิ้ง"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  );
                })}

                {(!currentPlayer?.hand || currentPlayer.hand.length === 0) && (
                  <div className="col-span-full p-4 text-center text-slate-500 text-xs italic bg-slate-900/40 rounded-xl border border-slate-800">
                    ไม่มีการ์ดในมือ
                  </div>
                )}
              </div>
            </div>

            {/* 6 & 7. ACTION BUTTONS (MIN HEIGHT 52PX FOR MOBILE TOUCH) */}
            <div className="glass-panel p-3 rounded-2xl border border-teal-500/40">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Button
                  size="lg"
                  variant="primary"
                  disabled={!isMyTurn || isActionBusy}
                  onClick={() =>
                    executeDebouncedAction(() => {
                      sendGameAction('DRAW');
                      soundManager.play('card_draw');
                    })
                  }
                  className="min-h-[52px] text-base font-extrabold gap-2 shadow-teal-500/30"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>🃏 จั่วการ์ด</span>
                </Button>

                <Button
                  size="lg"
                  variant="secondary"
                  disabled={!isMyTurn || isActionBusy}
                  onClick={() =>
                    executeDebouncedAction(() => {
                      sendGameAction('END_TURN');
                      soundManager.play('card_discard');
                    })
                  }
                  className="min-h-[52px] text-base font-extrabold gap-2 shadow-sky-500/30"
                >
                  <RefreshCw className="w-5 h-5" />
                  <span>🔄 จบเทิร์น</span>
                </Button>
              </div>
            </div>

            {/* 15. COLLAPSIBLE GAME LOG */}
            <div className="glass-panel p-3 rounded-2xl border border-slate-800 space-y-2">
              <button
                onClick={() => setShowLog(!showLog)}
                className="w-full flex items-center justify-between text-xs font-semibold text-slate-400"
              >
                <span>บันทึกการเล่น (Game Log)</span>
                {showLog ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showLog && (
                <div className="h-28 overflow-y-auto space-y-1 pr-1 font-mono text-[10px] text-slate-400 scrollbar-thin">
                  {gameState?.gameLog?.map((log) => (
                    <div key={log.id} className="p-1 rounded bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
                      <span>{log.message}</span>
                      <span className="text-[8px] text-slate-500">{new Date(log.timestamp).toLocaleTimeString('th-TH')}</span>
                    </div>
                  ))}
                  <div ref={logEndRef} />
                </div>
              )}
            </div>

          </div>
        )}

      </div>
    </main>
  );
}
