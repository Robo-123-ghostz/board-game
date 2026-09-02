'use client';

export const dynamic = 'force-dynamic';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useSocket } from '@/lib/socketContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/types/game';
import { KnowledgeQuizModal } from '@/components/game/KnowledgeQuizModal';
import { HowToPlayModal } from '@/components/game/HowToPlayModal';
import { ServerSettingsModal } from '@/components/server/ServerSettingsModal';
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
  Bot,
  UserPlus,
  Settings,
  Loader2,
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
    addBot,
    startGame,
    playCard,
    discardCard,
    submitKnowledgeAnswer,
    dismissKnowledgeQuiz,
    sendGameAction,
    leaveRoom,
    reconnect,
  } = useSocket();

  const [copied, setCopied] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [kickedModal, setKickedModal] = useState(false);
  const [closedModal, setClosedModal] = useState(false);
  const [selectedTargetId, setSelectedTargetId] = useState<string>('');
  const [isMuted, setIsMuted] = useState(false);
  const [isActionBusy, setIsActionBusy] = useState(false);
  const [showLog, setShowLog] = useState(false); // Collapsible log for Mobile
  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState(false);
  const [isServerSettingsOpen, setIsServerSettingsOpen] = useState(false);
  const [playingCardId, setPlayingCardId] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isEndingTurn, setIsEndingTurn] = useState(false);
  const [optimisticDrawn, setOptimisticDrawn] = useState(false);
  const [optimisticPlayed, setOptimisticPlayed] = useState(false);
  const [optimisticTurnEnded, setOptimisticTurnEnded] = useState(false);

  const logEndRef = useRef<HTMLDivElement>(null);
  const prevRoundRef = useRef<number | null>(null);
  const prevStatusRef = useRef<string | null>(null);

  // Initialize sound mute state
  useEffect(() => {
    setIsMuted(soundManager.getIsMuted());
  }, []);

  // Reset optimistic flags and loading states when server advances turn or round
  useEffect(() => {
    setIsEndingTurn(false);
    setIsDrawing(false);
    setOptimisticDrawn(false);
    setOptimisticPlayed(false);
    setOptimisticTurnEnded(false);
  }, [gameState?.currentPlayerId, gameState?.currentRound]);

  // Current player info with 0ms optimistic updates
  const currentPlayer = gameState?.players?.find((p) => p.id === session?.playerId);
  const isHost = currentPlayer?.isHost || session?.isHost || false;
  const isMyTurn = gameState?.currentPlayerId === session?.playerId && !optimisticTurnEnded;
  const hasDrawn = isMyTurn && (gameState?.hasDrawn === true || gameState?.turnPhase !== 'DRAW' || optimisticDrawn);
  const hasPlayedCard = isMyTurn && (gameState?.hasPlayedCard === true || optimisticPlayed);
  const canDraw = isMyTurn && !hasDrawn && !isDrawing;
  const canPlayCard = isMyTurn && hasDrawn && !hasPlayedCard && !playingCardId;
  const canEndTurn = isMyTurn && hasDrawn && hasPlayedCard && !isEndingTurn;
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

  // Copy Room Code Only Handler
  const handleCopyRoomCode = async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!roomCode) return;
    try {
      await navigator.clipboard.writeText(roomCode);
    } catch {
      const el = document.createElement('textarea');
      el.value = roomCode;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopiedCode(true);
    soundManager.play('card_draw');
    setTimeout(() => setCopiedCode(false), 2000);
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

  // Play Card Handler with instant optimistic feedback
  const handlePlayCard = (cardId: string, cardPoints: number) => {
    if (playingCardId || !canPlayCard) return;
    setPlayingCardId(cardId);
    setOptimisticPlayed(true); // Instant 0ms!
    setErrorMessage('');
    soundManager.play(cardPoints >= 0 ? 'score_up' : 'score_down');
    playCard(cardId, selectedTargetId)
      .then((res) => {
        if (!res.success && res.error) {
          setOptimisticPlayed(false);
          setErrorMessage(res.error);
        }
      })
      .catch(() => {
        setOptimisticPlayed(false);
        setErrorMessage('เกิดข้อผิดพลาดในการลงการ์ด');
      })
      .finally(() => {
        setPlayingCardId(null);
      });
  };

  // Draw Card Handler with instant optimistic feedback
  const handleDrawCard = () => {
    if (isDrawing || !canDraw) return;
    setIsDrawing(true);
    setOptimisticDrawn(true); // Instant 0ms!
    setErrorMessage('');
    soundManager.play('card_draw');
    sendGameAction('DRAW')
      .then((res) => {
        if (!res.success && res.error) {
          setOptimisticDrawn(false);
          setErrorMessage(res.error);
        }
      })
      .catch(() => {
        setOptimisticDrawn(false);
        setErrorMessage('เกิดข้อผิดพลาดในการจั่วการ์ด');
      })
      .finally(() => {
        setIsDrawing(false);
      });
  };

  // End Turn Handler with instant optimistic feedback
  const handleEndTurn = () => {
    if (isEndingTurn || !canEndTurn) return;
    setIsEndingTurn(true);
    setOptimisticTurnEnded(true); // Instant 0ms!
    setErrorMessage('');
    soundManager.play('card_discard');
    sendGameAction('END_TURN')
      .then((res) => {
        if (!res.success && res.error) {
          setOptimisticTurnEnded(false);
          setErrorMessage(res.error);
        }
      })
      .catch(() => {
        setOptimisticTurnEnded(false);
        setErrorMessage('เกิดข้อผิดพลาดในการจบเทิร์น');
      })
      .finally(() => {
        setIsEndingTurn(false);
      });
  };

  // Debounced Action Wrapper (Spam protection)
  const executeDebouncedAction = (fn: () => void) => {
    if (isActionBusy) return;
    setIsActionBusy(true);
    fn();
    setTimeout(() => setIsActionBusy(false), 80);
  };

  // Computations
  const playerCount = gameState?.players?.length || 0;
  const minPlayers = 3;
  const maxPlayers = 6;
  const hasMinPlayers = playerCount >= minPlayers && playerCount <= maxPlayers;
  const allNonHostReady = gameState?.players?.length
    ? gameState.players.filter((p) => !p.isHost).every((p) => p.isReady)
    : false;
  const canStartGame = isHost && hasMinPlayers && allNonHostReady && gameState?.status === 'LOBBY';

  // Helper for Card Badge Color (High Contrast Light Mode)
  const getCardTypeColor = (type: string, points: number = 0) => {
    switch (type) {
      case 'FOOD':
        return points >= 0
          ? 'bg-emerald-600 text-white border-emerald-700 font-bold'
          : 'bg-rose-600 text-white border-rose-700 font-bold';
      case 'ACTIVITY':
        return 'bg-blue-600 text-white border-blue-700 font-bold';
      case 'MEDICINE':
        return 'bg-purple-600 text-white border-purple-700 font-bold';
      case 'KNOWLEDGE':
        return 'bg-indigo-600 text-white border-indigo-700 font-bold';
      case 'EVENT':
        return 'bg-amber-600 text-white border-amber-700 font-bold';
      case 'COMPLICATION':
        return 'bg-rose-600 text-white border-rose-700 font-bold';
      default:
        return 'bg-teal-600 text-white border-teal-700 font-bold';
    }
  };

  // Helper for Card Container Background & Border Color
  const getCardContainerStyle = (type: string, points: number = 0) => {
    switch (type) {
      case 'FOOD':
        return points >= 0
          ? 'glow-card-green text-white'
          : 'glow-card-rose text-white';
      case 'ACTIVITY':
        return 'glow-card-blue text-white';
      case 'MEDICINE':
        return 'glow-card-purple text-white';
      case 'KNOWLEDGE':
        return 'glow-card-amber text-white';
      case 'EVENT':
        return 'glow-card-orange text-white';
      case 'COMPLICATION':
        return 'glow-card-rose text-white';
      default:
        return 'glow-card-purple text-white';
    }
  };

  return (
    <main className="relative min-h-screen flex flex-col items-center justify-start p-2.5 sm:p-6 bg-[#090c20] text-slate-100 max-w-full overflow-x-hidden">
      {/* Background Radial Glows */}
      <div className="absolute top-0 left-1/3 w-[600px] h-[600px] bg-purple-900/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-10 w-[500px] h-[500px] bg-indigo-900/25 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute top-1/2 left-10 w-[450px] h-[450px] bg-teal-900/15 rounded-full blur-[120px] pointer-events-none" />

      {/* Decorative Floating Sparkles */}
      <div className="absolute top-14 left-[10%] text-purple-400/40 animate-twinkle pointer-events-none">✦</div>
      <div className="absolute top-32 right-[12%] text-amber-300/40 animate-twinkle pointer-events-none" style={{ animationDelay: '1s' }}>✦</div>
      <div className="absolute bottom-20 left-[15%] text-cyan-400/40 animate-twinkle pointer-events-none" style={{ animationDelay: '1.5s' }}>✦</div>

      {/* How To Play Modal */}
      <HowToPlayModal isOpen={isHowToPlayOpen} onClose={() => setIsHowToPlayOpen(false)} />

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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-[#0e1236] max-w-md w-full p-6 rounded-3xl border border-rose-500/50 space-y-4 text-center shadow-2xl">
            <ShieldAlert className="w-12 h-12 text-rose-400 mx-auto animate-bounce" />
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-[#0e1236] max-w-md w-full p-6 rounded-3xl border border-amber-500/50 space-y-4 text-center shadow-2xl">
            <XCircle className="w-12 h-12 text-amber-400 mx-auto" />
            <h3 className="text-xl font-bold text-amber-300">ห้องถูกปิดแล้ว</h3>
            <p className="text-sm text-slate-300">Host ได้ทำการปิดห้องหรือออกจากระบบแล้ว</p>
            <Button variant="secondary" className="w-full py-3" onClick={() => router.push('/')}>
              กลับสู่หน้าหลัก
            </Button>
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-4xl space-y-3 sm:space-y-5">

        {/* 1. COMPACT MOBILE HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4 rounded-2xl bg-[#0e1236]/90 border border-indigo-500/30 shadow-xl backdrop-blur-md">
          <div className="flex items-center gap-2">
            <h1 className="text-lg sm:text-2xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-300 bg-clip-text text-transparent">
              ภารกิจพิชิตเบาหวาน
            </h1>
            {gameState?.status === 'PLAYING' && (
              <span className="text-xs font-black px-2.5 py-0.5 rounded-lg bg-indigo-950/80 text-cyan-300 border border-indigo-500/40">
                R{gameState?.currentRound || 1}/{gameState?.maxRounds || 10}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Real-Time Mobile Connection Status Indicator */}
            <button
              type="button"
              onClick={() => {
                if (!isConnected) {
                  reconnect();
                } else {
                  setIsServerSettingsOpen(true);
                }
              }}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#090d26] border border-indigo-900/80 text-[11px] font-semibold hover:border-indigo-600 transition-all cursor-pointer"
              title={isConnected ? 'สถานะเซิร์ฟเวอร์ (คลิกเพื่อดูการตั้งค่า)' : 'คลิกเพื่อลองเชื่อมต่อใหม่'}
            >
              {isConnected ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-emerald-300 hidden sm:inline">🟢 เชื่อมต่อแล้ว</span>
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                  <span className="text-rose-400 font-bold">🔴 หลุดจาก Server (กดต่อใหม่)</span>
                </>
              )}
            </button>

            {/* How to Play Guide Button */}
            <button
              onClick={() => setIsHowToPlayOpen(true)}
              title="วิธีการเล่นเกม"
              className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-teal-300 hover:text-white flex items-center gap-1.5 text-xs font-semibold hover:bg-slate-800 transition-all cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-teal-400" />
              <span className="hidden sm:inline">วิธีเล่น</span>
            </button>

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
          <div className="p-3.5 rounded-2xl bg-rose-950/80 border-2 border-rose-500/80 text-rose-200 text-xs font-bold flex flex-wrap items-center justify-between gap-2 shadow-xl shadow-rose-950/60">
            <div className="flex items-center gap-2">
              <WifiOff className="w-4 h-4 text-rose-400 shrink-0 animate-bounce" />
              <span>การเชื่อมต่อขาดหาย กำลังพยายามเชื่อมต่อใหม่อัตโนมัติ...</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => reconnect()}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black shadow-md transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
                title="กดเพื่อสั่ง Reconnect ไปยังเซิร์ฟเวอร์ทันที"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>ลองเชื่อมต่อใหม่</span>
              </button>
              <button
                type="button"
                onClick={() => setIsServerSettingsOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5"
                title="ตรวจสอบหรือเปลี่ยน URL ของ Socket Server"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>ตั้งค่า Server</span>
              </button>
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
                    playerCount >= 3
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
                  <span>ต้องมีผู้เล่นอย่างน้อย 3 คน</span>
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
              <div className="p-3.5 sm:p-4 rounded-2xl bg-[#0e1236]/90 border border-indigo-500/30 space-y-2.5 shadow-xl">
                <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
                  <Sliders className="w-4 h-4 text-cyan-400" />
                  <span>รอบการแข่งขัน (Host Options)</span>
                </div>
                <div className="flex items-center justify-between gap-2 bg-[#090d26] p-2.5 rounded-xl border border-indigo-900/80">
                  <div className="text-xs text-slate-300 font-medium">รอบ:</div>
                  <div className="flex items-center gap-1.5">
                    {[7, 8, 9, 10].map((r) => (
                      <button
                        key={r}
                        onClick={() => setMaxRounds(r)}
                        className={`px-3 py-1 rounded-lg text-xs font-black transition-all border cursor-pointer ${
                          (gameState?.maxRounds || 10) === r
                            ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 border-cyan-400 shadow-md shadow-teal-500/40'
                            : 'bg-slate-900 text-slate-400 border-indigo-950 hover:text-white'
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
            <div className="p-4 sm:p-5 rounded-3xl border border-indigo-500/30 bg-[#0e1236]/90 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
                  <Share2 className="w-4 h-4 text-cyan-400" />
                  <span>วิธีเชิญผู้อื่นร่วมเล่น (Multiplayer Invite)</span>
                </div>
                <span className="text-[10px] bg-indigo-950 text-cyan-300 border border-indigo-500/40 px-2 py-0.5 rounded-full font-bold">
                  3 - 6 คน
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 bg-[#090d26] rounded-2xl border border-indigo-900/80">
                <div 
                  onClick={() => handleCopyRoomCode()}
                  title="คลิกเพื่อคัดลอกรหัสห้อง"
                  className="cursor-pointer group text-center sm:text-left space-y-0.5 px-3 py-1.5 rounded-xl hover:bg-indigo-950/80 transition-all border border-transparent hover:border-cyan-500/40"
                >
                  <div className="text-[10px] text-slate-400 font-medium flex items-center justify-center sm:justify-start gap-1">
                    <span>รหัสห้องสำหรับเข้าร่วม</span>
                    <span className="text-cyan-400/80 text-[9px] group-hover:text-cyan-300">(คลิกเพื่อคัดลอก)</span>
                  </div>
                  <div className="text-2xl font-mono font-black text-cyan-300 tracking-wider drop-shadow-sm flex items-center justify-center sm:justify-start gap-2">
                    <span>{roomCode}</span>
                    {copiedCode ? (
                      <Check className="w-4 h-4 text-emerald-400 inline animate-bounce" />
                    ) : (
                      <Copy className="w-4 h-4 text-slate-400 group-hover:text-cyan-300 transition-colors inline" />
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  {/* ปุ่มคัดลอกเฉพาะรหัสห้อง */}
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleCopyRoomCode()}
                    className="flex-1 sm:flex-initial gap-1.5 py-2.5 px-3.5 text-xs font-black bg-indigo-900/90 hover:bg-indigo-800 text-cyan-200 border border-cyan-500/40 shadow-sm"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span>คัดลอกรหัสแล้ว!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-cyan-300" />
                        <span>คัดลอกรหัสห้อง</span>
                      </>
                    )}
                  </Button>

                  {/* ปุ่มแชร์ / คัดลอกลิงก์ */}
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={handleShareRoom}
                    className="flex-1 sm:flex-initial gap-1.5 py-2.5 px-3.5 text-xs font-black bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 shadow-md shadow-teal-500/30"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-slate-950" />
                        <span>คัดลอกลิงก์แล้ว!</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-4 h-4" />
                        <span>แชร์ลิงก์</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <div className="text-[11px] text-slate-300 bg-indigo-950/40 p-2.5 rounded-xl border border-indigo-900/60 space-y-1">
                <div className="font-semibold text-cyan-300 flex items-center gap-1">
                  <span>💡 คำแนะนำการเข้าเล่น:</span>
                </div>
                <ul className="list-disc list-inside space-y-0.5 text-slate-400 text-[10.5px]">
                  <li>
                    <b>เล่นคนเดียว (Single Player):</b> กดปุ่ม <b>"+ เพิ่ม Bot 🤖"</b> ด้านล่างให้ครบ 3 คน แล้วกดเริ่มเกมได้ทันที!
                  </li>
                  <li>
                    <b>เล่นกับเพื่อน (Multiplayer):</b> แชร์รหัสห้องหรือลิงก์ให้เพื่อนเปิดบนมือถือหรือคอมพิวเตอร์
                  </li>
                </ul>
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-3xl bg-[#0e1236]/90 border border-indigo-500/30 space-y-3 shadow-xl">
              <h2 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                ผู้เล่นในห้องทั้งหมด ({playerCount}/{maxPlayers})
              </h2>

              <div className="grid grid-cols-1 gap-2">
                {gameState?.players?.map((p) => {
                  const isMe = p.id === session?.playerId;

                  return (
                    <div
                      key={p.id}
                      className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                        isMe
                          ? 'bg-teal-950/50 border-teal-500/50 shadow-md shadow-teal-950/40'
                          : p.isBot
                          ? 'bg-purple-950/40 border-purple-500/40 shadow-md shadow-purple-950/40'
                          : 'bg-[#090d26] border-indigo-900/80'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`w-9 h-9 rounded-full border flex items-center justify-center font-black text-xs ${
                          p.isBot
                            ? 'bg-purple-900/60 border-purple-400/50 text-purple-200 text-sm'
                            : 'bg-indigo-950 border-indigo-700 text-cyan-300'
                        }`}>
                          {p.isBot ? '🤖' : p.name.charAt(0)}
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-white">
                            <span>{p.name}</span>
                            {isMe && <span className="text-[10px] text-teal-400 font-normal">(คุณ)</span>}
                            {p.isHost && (
                              <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-1.5 py-0.2 rounded-full font-bold">
                                Host
                              </span>
                            )}
                            {p.isBot && (
                              <span className="text-[10px] bg-purple-500/20 text-purple-300 border border-purple-500/40 px-1.5 py-0.2 rounded-full font-bold">
                                BOT AI
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {p.isHost ? (
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                            ผู้สร้าง
                          </span>
                        ) : p.isReady ? (
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-xs shadow-emerald-500/20">
                            พร้อมแล้ว 🟢
                          </span>
                        ) : (
                          <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-900 text-slate-400 border border-slate-800">
                            ยังไม่พร้อม
                          </span>
                        )}

                        {isHost && !p.isHost && (
                          <button
                            onClick={() => handleKickPlayer(p.id)}
                            className="px-2.5 py-1 text-xs text-rose-400 hover:text-white hover:bg-rose-600/30 rounded-xl border border-rose-500/30 transition-colors cursor-pointer"
                          >
                            {p.isBot ? 'ลบ Bot' : 'เตะ'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ACTION CONTROLS */}
            <div className="pt-2 space-y-3">
              {/* Prominent Add Bot Button for Host when not full */}
              {isHost && playerCount < maxPlayers && (
                <button
                  type="button"
                  onClick={() => {
                    addBot(roomCode);
                    soundManager.play('score_up');
                  }}
                  className="w-full py-4 px-4 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-teal-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-lg shadow-purple-500/30 active:scale-[0.98] transition-all cursor-pointer border border-purple-400/40"
                  title="กดเพื่อเพิ่ม Bot เล่นด้วยกัน (สำหรับเล่นคนเดียว)"
                >
                  <Bot className="w-5 h-5 text-purple-200 animate-pulse" />
                  <span>+ เพิ่ม Bot 🤖 (เล่นคนเดียวได้ทันที)</span>
                </button>
              )}

              {isHost ? (
                <Button
                  size="lg"
                  variant="primary"
                  disabled={!canStartGame}
                  onClick={startGame}
                  className="w-full min-h-[54px] text-base font-black gap-2 bg-gradient-to-r from-teal-500 via-emerald-500 to-cyan-500 text-slate-950 shadow-lg shadow-teal-500/40"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>เริ่มเกม (Start Game)</span>
                </Button>
              ) : (
                <Button
                  size="lg"
                  variant={currentPlayer?.isReady ? 'outline' : 'primary'}
                  disabled={isActionBusy}
                  onClick={() => {
                    executeDebouncedAction(() => {
                      toggleReady();
                      soundManager.play('score_up');
                    });
                  }}
                  className={`w-full min-h-[54px] text-base font-black gap-2 transition-all ${
                    currentPlayer?.isReady
                      ? 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                      : 'bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 shadow-lg shadow-teal-500/30'
                  }`}
                >
                  {currentPlayer?.isReady ? (
                    <>
                      <UserX className="w-5 h-5" />
                      <span>ยกเลิกพร้อม</span>
                    </>
                  ) : (
                    <>
                      <UserCheck className="w-5 h-5" />
                      <span>กดพร้อมเล่น</span>
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        ) : gameState?.status === 'FINISHED' ? (
          /* VIEW MODE 3: GAME FINISHED */
          <div className="p-6 sm:p-8 rounded-3xl border-2 border-amber-400/80 bg-[#0e1236] shadow-2xl space-y-5 text-center text-slate-100">
            <Award className="w-14 h-14 text-amber-400 mx-auto animate-bounce" />
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              🏆 การแข่งขันสิ้นสุดแล้ว!
            </h2>

            {gameState.winnerName && (
              <div className="p-4 rounded-2xl bg-amber-950/40 border-2 border-amber-400 max-w-sm mx-auto shadow-lg shadow-amber-950/40">
                <div className="text-xs text-amber-300 font-black uppercase tracking-wider">
                  👑 {gameState.finalStandings && gameState.finalStandings.filter((s) => s.rank === 1).length > 1 ? 'WINNERS (อันดับ 1 ร่วมกัน)' : 'WINNER (อันดับ 1)'}
                </div>
                <div className="text-2xl font-black text-white mt-0.5">{gameState.winnerName}</div>
              </div>
            )}

            <div className="space-y-2 text-left">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                อันดับคะแนนสุดท้าย (Final Leaderboard)
              </h3>
                {gameState.finalStandings?.map((st) => (
                  <div
                    key={st.playerId}
                    className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-3.5 sm:p-4 rounded-2xl border gap-2.5 sm:gap-4 ${
                      st.rank === 1
                        ? 'bg-gradient-to-r from-amber-950/70 via-[#181338] to-amber-950/70 border-amber-400/90 shadow-lg shadow-amber-950/50'
                        : 'bg-[#090d26] border-indigo-900/80'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl font-black flex items-center justify-center text-sm shadow-md ${
                          st.rank === 1
                            ? 'bg-amber-400 text-slate-950 shadow-amber-500/40 ring-2 ring-amber-300'
                            : st.rank === 2
                            ? 'bg-slate-300 text-slate-950'
                            : st.rank === 3
                            ? 'bg-amber-700 text-white'
                            : 'bg-indigo-950 text-slate-400 border border-indigo-800'
                        }`}
                      >
                        #{st.rank}
                      </div>
                      <div>
                        <div className="font-bold text-white text-base flex items-center gap-1.5">
                          <span>{st.name}</span>
                          {st.rank === 1 && <span className="text-amber-400 text-sm">👑</span>}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          ส่วนต่างจากเป้าหมาย 100: <span className="text-slate-200 font-semibold">{st.distanceFrom100} แต้ม</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-indigo-900/50">
                      {/* คะแนนน้ำตาล / คะแนนรวม */}
                      <div className="px-3 py-1.5 rounded-xl bg-slate-950/70 border border-cyan-500/30 text-right">
                        <div className="text-[10px] text-slate-400 font-medium">ระดับคะแนน</div>
                        <div className="text-sm sm:text-base font-black text-cyan-300">{st.score} คะแนน</div>
                      </div>

                      {/* คะแนนโบนัสสะสมจากการตอบการ์ดความรู้ */}
                      <div className="px-3 py-1.5 rounded-xl bg-indigo-950/80 border border-indigo-500/40 text-right">
                        <div className="text-[10px] text-indigo-300 font-medium flex items-center gap-1 justify-end">
                          <BookOpen className="w-3 h-3 text-indigo-400" />
                          <span>โบนัสการ์ดความรู้</span>
                        </div>
                        <div className="text-sm sm:text-base font-black text-indigo-200">
                          +{st.knowledgePoints || 0} คะแนน
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            <button
              onClick={() => router.push('/')}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 font-black text-base shadow-lg shadow-teal-500/40 hover:from-teal-400 hover:to-cyan-400 transition-all cursor-pointer"
            >
              กลับสู่หน้าแรก
            </button>
          </div>
        ) : (
          /* VIEW MODE 2: GAME BOARD */
          <div className="space-y-3 sm:space-y-4">
            {/* 2. CURRENT TURN BANNER */}
            {isMyTurn ? (
              <div
                className={`p-4 rounded-3xl border-2 text-center shadow-xl space-y-1.5 transition-all ${
                  !hasDrawn
                    ? 'border-amber-400 bg-gradient-to-r from-amber-950/90 to-[#0e1236] text-amber-200 shadow-amber-950/50'
                    : 'border-emerald-400 bg-gradient-to-r from-emerald-950/90 to-[#0e1236] text-emerald-200 shadow-emerald-950/50'
                }`}
              >
                <div className="text-xl sm:text-2xl font-black text-white flex items-center justify-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
                  <span>🟢 ถึงตาคุณ (Your Turn)</span>
                </div>
                {!hasDrawn ? (
                  <p className="text-xs text-amber-300 font-bold flex items-center justify-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>กรุณากด &quot;🃏 จั่วการ์ด&quot; ก่อนเริ่มทำแอกชัน</span>
                  </p>
                ) : !hasPlayedCard ? (
                  <p className="text-xs text-cyan-300 font-bold flex items-center justify-center gap-1.5">
                    <Zap className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>จั่วการ์ดแล้ว ✅ ➔ กด &quot;⚡ เล่นการ์ด&quot; 1 ใบ เพื่อปรับเฉลี่ยคะแนนของตนเองสู่ 100</span>
                  </p>
                ) : (
                  <p className="text-xs text-emerald-300 font-semibold flex items-center justify-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>ลงเล่นการ์ดเรียบร้อยแล้ว ✅ ➔ กด &quot;🔄 จบเทิร์น&quot; เพื่อส่งต่อได้เลย</span>
                  </p>
                )}
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl border border-indigo-500/30 bg-[#0e1236]/90 shadow-md text-center">
                <div className="text-sm sm:text-base font-bold text-amber-300 flex items-center justify-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400 animate-spin" />
                  <span>⏳ รอ {activeTurnPlayer?.name || 'ผู้เล่นอื่น'} เล่น...</span>
                </div>
              </div>
            )}

            {/* 3. MY SCORE BOX */}
            {currentPlayer && (
              <div className="p-4 sm:p-5 rounded-3xl border-2 border-indigo-500/40 bg-gradient-to-r from-[#12163b] to-[#0d102e] shadow-2xl flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">คะแนนของฉัน</div>
                  <div className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-teal-300 tracking-tight mt-0.5">
                    {currentPlayer.score}
                  </div>
                </div>
                <div className="text-right space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-500/40 font-bold text-xs sm:text-sm shadow-sm">
                    <span>🎯 เป้าหมาย:</span>
                    <span className="text-base font-black underline decoration-2 text-cyan-300">100</span>
                  </div>
                  <div>
                    {Math.abs(currentPlayer.score - 100) === 0 ? (
                      <span className="inline-block font-black text-emerald-300 bg-emerald-950/60 border border-emerald-400 px-2.5 py-0.5 rounded-lg text-xs shadow-xs">
                        🌟 ตรงเป้าหมาย 100 พอดี! (±0)
                      </span>
                    ) : (
                      <span className="inline-block font-bold text-amber-300 bg-amber-950/60 border border-amber-400/60 px-2.5 py-0.5 rounded-lg text-xs">
                        ห่างจากเป้าหมาย: <b>±{Math.abs(currentPlayer.score - 100)}</b>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 4. COMPACT PLAYERS HUD */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-400 uppercase px-1">
                ผู้เล่นในห้อง ({playerCount} คน)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {gameState?.players?.map((p) => {
                  const isCurrentTurn = p.id === gameState?.currentPlayerId;
                  const isMe = p.id === session?.playerId;

                  return (
                    <div
                      key={p.id}
                      className={`p-2.5 rounded-xl border-2 flex items-center justify-between text-xs transition-all ${
                        isCurrentTurn
                          ? 'border-amber-400 bg-amber-950/50 shadow-md shadow-amber-950/40 text-amber-200'
                          : isMe
                          ? 'border-teal-500/60 bg-teal-950/40 text-teal-200'
                          : 'border-indigo-900/80 bg-[#090d26] text-slate-300 shadow-sm'
                      }`}
                    >
                      <div className="truncate pr-1">
                        <div className="font-bold text-white truncate flex items-center gap-1">
                          <span>{p.name}</span>
                          {p.isHost && <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                          {isMe && <span className="text-[10px] text-teal-400 font-semibold">(คุณ)</span>}
                        </div>
                        <div className="text-[11px] text-slate-400">{p.handCount || p.hand?.length || 0} ใบ</div>
                      </div>
                      <div className="font-black text-cyan-300 text-sm sm:text-base bg-slate-900 px-2 py-0.5 rounded-lg border border-indigo-900 shrink-0">
                        {p.score}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 5. MY HAND CARDS — 2 CARDS PER ROW MOBILE GRID */}
            <div className="p-3 sm:p-5 rounded-3xl border border-indigo-500/30 bg-[#0e1236]/90 shadow-2xl space-y-3">
              <div className="flex items-center justify-between border-b border-indigo-900/60 pb-2.5">
                <div className="flex items-center gap-1.5 text-sm font-bold text-white">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span>การ์ดในมือ ({currentPlayer?.hand?.length || 0} ใบ)</span>
                </div>
              </div>

              {/* 2-Column Mobile Card Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-3">
                {currentPlayer?.hand?.map((c: Card) => {
                  const pointsSign = c.points >= 0 ? `+${c.points}` : `${c.points}`;

                  return (
                    <div
                      key={c.id}
                      className={`p-3 rounded-2xl flex flex-col justify-between space-y-2.5 shadow-lg transition-transform hover:-translate-y-1 ${getCardContainerStyle(c.type, c.points)}`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-black/40 border border-white/20">
                            {c.type}
                          </span>
                          <span
                            className={`text-xs font-black px-2 py-0.5 rounded-lg border transition-all ${
                              c.points >= 0
                                ? 'bg-black/40 border-white/20 text-white'
                                : 'bg-red-950/80 border-red-500/60 text-red-500 shadow-[0_0_10px_rgba(239,68,68,0.35)]'
                            }`}
                          >
                            {pointsSign}
                          </span>
                        </div>

                        <div className="font-black text-white text-xs sm:text-sm leading-snug line-clamp-2 drop-shadow-sm">
                          {c.name}
                        </div>
                        <div className="text-[11px] text-white/85 leading-tight line-clamp-2">
                          {c.description}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-white/20">
                        {(() => {
                          const isPlayingThis = playingCardId === c.id;
                          return (
                            <button
                              disabled={!canPlayCard || isPlayingThis}
                              onClick={() => handlePlayCard(c.id, c.points)}
                              className={`w-full py-2.5 rounded-xl text-xs font-black gap-1.5 border flex items-center justify-center transition-all shadow-md ${
                                isPlayingThis
                                  ? 'bg-cyan-900/80 text-cyan-200 border-cyan-400 ring-2 ring-cyan-400 animate-pulse'
                                  : canPlayCard
                                  ? 'bg-slate-950/80 hover:bg-slate-900 text-white border-cyan-400/60 ring-1 ring-cyan-500/40 cursor-pointer active:scale-95'
                                  : 'bg-slate-950/40 text-slate-500 border-white/10 opacity-50 cursor-not-allowed'
                              }`}
                              title={
                                !isMyTurn
                                  ? 'รอให้ถึงเทิร์นของคุณก่อน'
                                  : !hasDrawn
                                  ? '⚠️ ต้องกดจั่วการ์ดก่อน จึงจะสามารถลงการ์ดได้'
                                  : hasPlayedCard
                                  ? 'คุณลงการ์ดในเทิร์นนี้แล้ว กรุณากดจบเทิร์น'
                                  : 'กดเพื่อลงเล่นการ์ดนี้ (ปรับระดับคะแนนตัวเอง)'
                              }
                            >
                              {isPlayingThis ? (
                                <>
                                  <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-300" />
                                  <span>กำลังลงการ์ด...</span>
                                </>
                              ) : (
                                <>
                                  <Zap className={`w-3.5 h-3.5 ${canPlayCard ? 'text-amber-300' : 'text-slate-500'}`} />
                                  <span>
                                    {canPlayCard
                                      ? '⚡ เล่นการ์ด'
                                      : !hasDrawn && isMyTurn
                                      ? '🔒 ต้องจั่วการ์ดก่อน'
                                      : '⚡ เล่นการ์ด'}
                                  </span>
                                </>
                              )}
                            </button>
                          );
                        })()}
                      </div>
                    </div>
                  );
                })}

                {(!currentPlayer?.hand || currentPlayer.hand.length === 0) && (
                  <div className="col-span-full p-4 text-center text-slate-400 text-xs italic bg-[#090d26] rounded-xl border border-indigo-900/80">
                    ไม่มีการ์ดในมือ
                  </div>
                )}
              </div>
            </div>

            {/* 6 & 7. ACTION BUTTONS */}
            <div className="p-4 sm:p-5 rounded-3xl border border-indigo-500/30 bg-[#0e1236]/90 shadow-2xl space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* 1. DRAW BUTTON */}
                <button
                  disabled={!canDraw || isDrawing}
                  onClick={() => handleDrawCard()}
                  className={`min-h-[54px] rounded-2xl text-base font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    isDrawing
                      ? 'bg-teal-900/80 text-teal-200 border border-teal-400 ring-2 ring-teal-400 animate-pulse'
                      : canDraw
                      ? 'bg-gradient-to-r from-teal-500 via-emerald-500 to-cyan-500 text-slate-950 shadow-lg shadow-teal-500/40 ring-2 ring-cyan-400 animate-pulse active:scale-98'
                      : hasDrawn
                      ? 'opacity-40 grayscale cursor-not-allowed bg-slate-900 text-slate-500 border border-slate-800'
                      : 'opacity-40 cursor-not-allowed bg-slate-900 text-slate-500'
                  }`}
                  title={hasDrawn ? 'คุณจั่วการ์ดในเทิร์นนี้เรียบร้อยแล้ว' : 'กดเพื่อจั่วการ์ด'}
                >
                  {isDrawing && isMyTurn ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin text-teal-300" />
                      <span>กำลังจั่วการ์ด...</span>
                    </>
                  ) : !isMyTurn ? (
                    <>
                      <Sparkles className="w-5 h-5 opacity-40" />
                      <span>🃏 จั่วการ์ด (รอถึงเทิร์น)</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      {hasDrawn ? (
                        <span>🃏 จั่วการ์ดแล้ว ✅</span>
                      ) : (
                        <span>🃏 จั่วการ์ด (กดเพื่อจั่ว)</span>
                      )}
                    </>
                  )}
                </button>

                {/* 2. END TURN / SKIP BUTTON */}
                <button
                  disabled={!canEndTurn || isEndingTurn || !isMyTurn}
                  onClick={() => handleEndTurn()}
                  className={`min-h-[54px] rounded-2xl text-base font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    isEndingTurn && isMyTurn
                      ? 'bg-purple-900/80 text-purple-200 border border-purple-400 ring-2 ring-purple-400 animate-pulse'
                      : !isMyTurn
                      ? 'opacity-60 cursor-not-allowed bg-[#0b0e2b] text-amber-300 border border-amber-500/30'
                      : canEndTurn
                      ? 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/40 ring-2 ring-purple-400 active:scale-98'
                      : 'opacity-40 grayscale cursor-not-allowed bg-slate-900 text-slate-500 border border-slate-800'
                  }`}
                  title={
                    !isMyTurn
                      ? `กำลังรอ ${activeTurnPlayer?.name || 'บอท'} เล่น...`
                      : !hasDrawn
                      ? 'ต้องจั่วการ์ดก่อน จึงจะสามารถจบเทิร์นได้'
                      : !hasPlayedCard
                      ? 'ต้องลงการ์ดอย่างน้อย 1 ใบก่อน จึงจะสามารถจบเทิร์นได้'
                      : 'จบเทิร์นและส่งต่อให้ผู้เล่นคนถัดไป'
                  }
                >
                  {isEndingTurn && isMyTurn ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin text-purple-300" />
                      <span>กำลังส่งต่อเทิร์น...</span>
                    </>
                  ) : !isMyTurn ? (
                    <>
                      <Clock className="w-5 h-5 text-amber-400 animate-pulse" />
                      <span>⏳ รอ {activeTurnPlayer?.name || 'บอท'} เล่น...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-5 h-5" />
                      {isMyTurn && !hasDrawn ? (
                        <span>🔄 จบเทิร์น (ต้องจั่วก่อน ⚠️)</span>
                      ) : isMyTurn && !hasPlayedCard ? (
                        <span>🔄 จบเทิร์น (ต้องลงการ์ดก่อน ⚠️)</span>
                      ) : (
                        <span>🔄 จบเทิร์น (End Turn)</span>
                      )}
                    </>
                  )}
                </button>
              </div>

              {/* Guide hint when not ready to end turn */}
              {isMyTurn && (!hasDrawn || !hasPlayedCard) && (
                <div className="text-xs text-amber-300 bg-amber-950/60 border border-amber-500/40 font-semibold text-center p-2.5 rounded-xl">
                  {!hasDrawn
                    ? '💡 กฎของเกม: คุณต้องกด "🃏 จั่วการ์ด" ก่อน'
                    : '💡 กฎของเกม: คุณต้องเลือกกด "⚡ เล่นการ์ด" อย่างน้อย 1 ใบก่อน จึงจะสามารถกดจบเทิร์นได้'}
                </div>
              )}
            </div>

            {/* 15. COLLAPSIBLE GAME LOG */}
            <div className="p-3.5 rounded-2xl bg-[#0e1236]/90 border border-indigo-500/30 space-y-2">
              <button
                onClick={() => setShowLog(!showLog)}
                className="w-full flex items-center justify-between text-xs font-semibold text-slate-400 cursor-pointer"
              >
                <span>บันทึกการเล่น (Game Log)</span>
                {showLog ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showLog && (
                <div className="h-28 overflow-y-auto space-y-1 pr-1 font-mono text-[10px] text-slate-300 scrollbar-thin">
                  {gameState?.gameLog?.map((log) => (
                    <div key={log.id} className="p-1.5 rounded-lg bg-[#090d26] border border-indigo-950 flex items-center justify-between">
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

      {/* 16. KNOWLEDGE QUIZ MODAL */}
      {activeQuiz && (
        <KnowledgeQuizModal
          quiz={activeQuiz}
          isMyQuiz={isMyQuiz}
          onSubmitAnswer={(questionId, selectedIndex) => {
            submitKnowledgeAnswer(questionId, selectedIndex);
          }}
          onDismiss={() => {
            dismissKnowledgeQuiz();
          }}
        />
      )}

      {/* 17. HOW TO PLAY MODAL */}
      <HowToPlayModal
        isOpen={isHowToPlayOpen}
        onClose={() => setIsHowToPlayOpen(false)}
      />

      {/* 18. SERVER SETTINGS MODAL */}
      <ServerSettingsModal
        isOpen={isServerSettingsOpen}
        onClose={() => setIsServerSettingsOpen(false)}
        triggerButton={false}
      />
    </main>
  );
}

