'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { EngineGameState } from '@/types/game';

interface SessionData {
  roomCode: string;
  playerId: string;
  playerName: string;
  isHost: boolean;
}

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  activeServerUrl: string | null;
  customSocketUrl: string | null;
  session: SessionData | null;
  room: EngineGameState | null;
  gameState: EngineGameState | null;
  lastError: string | null;
  setSession: (session: SessionData | null) => void;
  setRoom: (room: EngineGameState | null) => void;
  setCustomSocketUrl: (url: string) => void;
  resetSocketUrl: () => void;
  createRoom: (playerName: string) => Promise<{ success: boolean; error?: string; roomCode?: string }>;
  joinRoom: (roomCode: string, playerName: string) => Promise<{ success: boolean; error?: string; roomCode?: string }>;
  toggleReady: () => void;
  setMaxRounds: (maxRounds: number) => void;
  addBot: (explicitRoomCode?: string) => void;
  startGame: () => void;
  playCard: (cardId: string, targetPlayerId?: string) => Promise<{ success: boolean; error?: string; game?: EngineGameState }>;
  discardCard: (cardId: string) => void;
  submitKnowledgeAnswer: (questionId: string, selectedIndex: number) => void;
  dismissKnowledgeQuiz: () => void;
  sendGameAction: (actionType: 'DRAW' | 'NEXT_PHASE' | 'END_TURN') => Promise<{ success: boolean; error?: string; game?: EngineGameState }>;
  leaveRoom: () => void;
  reconnect: () => void;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  isConnected: false,
  activeServerUrl: null,
  customSocketUrl: null,
  session: null,
  room: null,
  gameState: null,
  lastError: null,
  setSession: () => {},
  setRoom: () => {},
  setCustomSocketUrl: () => {},
  resetSocketUrl: () => {},
  createRoom: async () => ({ success: false }),
  joinRoom: async () => ({ success: false }),
  toggleReady: () => {},
  setMaxRounds: () => {},
  addBot: () => {},
  startGame: () => {},
  playCard: async () => ({ success: false }),
  discardCard: () => {},
  submitKnowledgeAnswer: () => {},
  dismissKnowledgeQuiz: () => {},
  sendGameAction: async () => ({ success: false }),
  leaveRoom: () => {},
  reconnect: () => {},
});

const getStoredCustomSocketUrl = (): string | null => {
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.localStorage.getItem('diabetes_game_socket_url');
    // Auto purge stale frontend URLs (netlify.app / vercel.app) that were saved as socket server URLs
    if (stored && (stored.includes('netlify.app') || stored.includes('vercel.app'))) {
      window.localStorage.removeItem('diabetes_game_socket_url');
      return null;
    }
    // If accessing via HTTPS (tunnel / cloud), clear and ignore stale HTTP localhost URLs to avoid mixed content errors
    if (stored && window.location.protocol === 'https:' && stored.startsWith('http:')) {
      window.localStorage.removeItem('diabetes_game_socket_url');
      return null;
    }
    return stored;
  } catch (e) {
    return null;
  }
};

/**
 * Dynamic Socket Server URLs Resolver
 * Resolves user custom URL, process.env.NEXT_PUBLIC_SOCKET_URL, or host IP fallback
 */
function getSocketServerUrls(customUrl?: string | null): string[] {
  const RENDER_BACKEND_URL = 'https://board-game-backend-ba8c.onrender.com';

  if (typeof window === 'undefined') {
    return [process.env.NEXT_PUBLIC_SOCKET_URL || RENDER_BACKEND_URL, 'http://localhost:3000', 'http://localhost:3001'];
  }

  const hostname = window.location.hostname;
  const protocol = window.location.protocol === 'https:' ? 'https:' : 'http:';
  const origin = window.location.origin;
  const envUrl = process.env.NEXT_PUBLIC_SOCKET_URL;

  const urls: string[] = [];

  // 1. Custom URL set by user (only use if valid backend URL and not frontend Netlify/Vercel URL)
  if (customUrl && customUrl.trim().length > 0) {
    const trimmed = customUrl.trim().replace(/\/+$/, '');
    const isFrontendUrl = trimmed.includes('netlify.app') || trimmed.includes('vercel.app');

    if (isFrontendUrl) {
      console.warn('[Socket Engine] Ignoring frontend URL configured as socket server URL.');
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem('diabetes_game_socket_url');
      }
    } else if (protocol === 'https:' && trimmed.startsWith('http:')) {
      console.warn('[Socket Engine] Ignoring HTTP custom socket URL on HTTPS page to avoid mixed content error.');
    } else {
      urls.push(trimmed);
    }
  }

  // 2. Localhost dev server (if running locally on localhost/127.0.0.1, connect to current origin first)
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    if (origin && !urls.includes(origin)) {
      urls.push(origin);
    }
  }

  // 3. Explicit Environment Variable if configured
  if (envUrl && envUrl.trim().length > 0) {
    const trimmedEnv = envUrl.trim().replace(/\/+$/, '');
    if (!(protocol === 'https:' && trimmedEnv.startsWith('http:')) && !urls.includes(trimmedEnv)) {
      urls.push(trimmedEnv);
    }
  }

  // 4. Default Production Backend URL on Render (Auto Connects on Netlify / Cloud)
  if (!urls.includes(RENDER_BACKEND_URL)) {
    urls.push(RENDER_BACKEND_URL);
  }

  // 5. Fallback same-origin URL for local HTTP
  if (origin && !urls.includes(origin) && protocol !== 'https:') {
    urls.push(origin);
  }

  return urls;
}

const getStoredSession = (): SessionData | null => {
  if (typeof window === 'undefined') return null;
  try {
    const sess = window.sessionStorage.getItem('diabetes_game_session');
    if (sess) return JSON.parse(sess);
    const localSess = window.localStorage.getItem('diabetes_game_session');
    return localSess ? JSON.parse(localSess) : null;
  } catch (e) {
    return null;
  }
};

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const [isMounted, setIsMounted] = useState(false);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [activeServerUrl, setActiveServerUrl] = useState<string | null>(null);
  const [customSocketUrl, setCustomSocketUrlState] = useState<string | null>(getStoredCustomSocketUrl());
  const [session, setSessionState] = useState<SessionData | null>(null);
  const [gameState, setGameState] = useState<EngineGameState | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);

  const setCustomSocketUrl = (newUrl: string) => {
    const trimmed = newUrl.trim();
    if (typeof window !== 'undefined') {
      if (trimmed) {
        window.localStorage.setItem('diabetes_game_socket_url', trimmed);
      } else {
        window.localStorage.removeItem('diabetes_game_socket_url');
      }
    }
    setCustomSocketUrlState(trimmed || null);
  };

  const resetSocketUrl = () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('diabetes_game_socket_url');
    }
    setCustomSocketUrlState(null);
  };

  useEffect(() => {
    setIsMounted(true);
    if (typeof window === 'undefined') return;

    const storedSess = getStoredSession();
    if (storedSess) {
      setSessionState(storedSess);
    }

    const serverUrls = getSocketServerUrls(customSocketUrl);
    let currentUrlIndex = 0;
    let socketInstance: Socket | null = null;

    const connectToUrl = (url: string) => {
      console.log('[Socket Engine] Connecting to server URL:', url);
      setActiveServerUrl(url);

      const isLocal = url.includes('localhost') || url.includes('127.0.0.1');
      const instance = io(url, {
        transports: ['websocket', 'polling'],
        autoConnect: true,
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 500,
        reconnectionDelayMax: 3000,
        timeout: 20000,
      });

      instance.on('connect', () => {
        console.log('[Client Engine] Connected to Socket.IO server:', instance.id, 'at', url);
        setIsConnected(true);
        setActiveServerUrl(url);
        setSocket(instance);

        const sess = getStoredSession();
        if (sess && sess.roomCode && sess.playerId) {
          instance.emit(
            'player:reconnect',
            { roomCode: sess.roomCode, playerId: sess.playerId },
            (res: { success: boolean; game?: EngineGameState }) => {
              if (res.success && res.game) {
                setGameState(res.game);
              }
            }
          );
        }
      });

      instance.on('disconnect', () => {
        console.warn('[Client Engine] Disconnected from Socket.IO server');
        setIsConnected(false);
      });

      instance.on('connect_error', (err) => {
        console.warn(`[Client Engine] Connection error to ${url}:`, err.message);
        setIsConnected(false);

        // Only switch to fallback URL if user is NOT currently inside an active game session!
        const sess = getStoredSession();
        const isInActiveRoom = Boolean(sess && sess.roomCode);

        if (!isInActiveRoom && currentUrlIndex < serverUrls.length - 1) {
          currentUrlIndex++;
          console.log('[Socket Engine] Attempting fallback URL:', serverUrls[currentUrlIndex]);
          instance.disconnect();
          socketInstance = connectToUrl(serverUrls[currentUrlIndex]);
          setSocket(socketInstance);
        }
      });

      instance.on('game:state', (updatedState: EngineGameState) => {
        console.log('[Client Engine] game:state updated:', updatedState);
        setGameState(updatedState);
        setLastError(null);
      });

      instance.on('room-updated', (updatedRoom: EngineGameState) => {
        setGameState(updatedRoom);
        setLastError(null);
      });

      instance.on('game:error', ({ message }: { message: string }) => {
        console.warn('[Client Engine] game:error:', message);
        setLastError(message);
      });

      return instance;
    };

    socketInstance = connectToUrl(serverUrls[0]);
    setSocket(socketInstance);

    return () => {
      if (socketInstance) {
        socketInstance.disconnect();
      }
    };
  }, [customSocketUrl]);

  const setSession = (newSession: SessionData | null) => {
    setSessionState(newSession);
    if (typeof window !== 'undefined') {
      if (newSession) {
        window.sessionStorage.setItem('diabetes_game_session', JSON.stringify(newSession));
        window.localStorage.setItem('diabetes_game_session', JSON.stringify(newSession));
      } else {
        window.sessionStorage.removeItem('diabetes_game_session');
        window.localStorage.removeItem('diabetes_game_session');
      }
    }
  };

  /**
   * Helper to ensure active socket connection before sending room actions.
   * If socket is disconnected, attempts reconnection and waits up to 2 seconds.
   */
  const ensureConnected = async (sock: Socket | null): Promise<boolean> => {
    if (!sock) return false;
    if (sock.connected) return true;

    return new Promise((resolve) => {
      const handleConnect = () => {
        cleanup();
        resolve(true);
      };
      const timer = setTimeout(() => {
        cleanup();
        resolve(sock.connected);
      }, 2500);

      const cleanup = () => {
        clearTimeout(timer);
        sock.off('connect', handleConnect);
      };

      sock.once('connect', handleConnect);
      sock.connect();
    });
  };

  const createRoom = async (playerName: string): Promise<{ success: boolean; error?: string; roomCode?: string }> => {
    const isReady = await ensureConnected(socket);
    if (!socket || !isReady) {
      return {
        success: false,
        error: 'ยังไม่ได้เชื่อมต่อกับ Socket Server (กรุณาตั้งค่า Server URL หรือเปิดใช้งาน Server)',
      };
    }

    if (typeof window !== 'undefined' && playerName.trim()) {
      window.localStorage.setItem('diabetes_last_player_name', playerName.trim());
    }

    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        resolve({ success: false, error: 'หมดเวลาการเชื่อมต่อ (Socket Server ไม่ตอบสนอง)' });
      }, 5000);

      socket.emit('room:create', { playerName }, (res: any) => {
        clearTimeout(timeout);
        if (res && res.success && res.roomCode && res.player) {
          setSession({
            roomCode: res.roomCode,
            playerId: res.player.id,
            playerName: res.player.name,
            isHost: true,
          });
          setGameState(res.game || res.room);
          resolve({ success: true, roomCode: res.roomCode });
        } else {
          resolve({ success: false, error: res?.error || 'ไม่สามารถสร้างห้องได้' });
        }
      });
    });
  };

  const joinRoom = async (roomCode: string, playerName: string): Promise<{ success: boolean; error?: string; roomCode?: string }> => {
    const isReady = await ensureConnected(socket);
    if (!socket || !isReady) {
      return {
        success: false,
        error: 'ยังไม่ได้เชื่อมต่อกับ Socket Server (กรุณาตั้งค่า Server URL หรือเปิดใช้งาน Server)',
      };
    }

    if (typeof window !== 'undefined' && playerName.trim()) {
      window.localStorage.setItem('diabetes_last_player_name', playerName.trim());
    }

    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        resolve({ success: false, error: 'หมดเวลาการเชื่อมต่อ (Socket Server ไม่ตอบสนอง)' });
      }, 5000);

      socket.emit('room:join', { roomCode, playerName }, (res: any) => {
        clearTimeout(timeout);
        if (res && res.success && res.roomCode && res.player) {
          setSession({
            roomCode: res.roomCode,
            playerId: res.player.id,
            playerName: res.player.name,
            isHost: false,
          });
          setGameState(res.game || res.room);
          resolve({ success: true, roomCode: res.roomCode });
        } else {
          resolve({ success: false, error: res?.error || 'ไม่สามารถเข้าร่วมห้องได้' });
        }
      });
    });
  };

  const toggleReady = () => {
    const roomCode = session?.roomCode || gameState?.roomCode;
    const playerId = session?.playerId || gameState?.players?.find((p) => p.socketId === socket?.id)?.id;
    if (!socket || !roomCode || !playerId) {
      console.warn('[Socket Engine] Cannot toggle ready: missing socket, roomCode, or playerId', {
        hasSocket: !!socket,
        roomCode,
        playerId,
      });
      return;
    }
    setLastError(null);
    socket.emit('player:ready', { roomCode, playerId }, (res: any) => {
      if (res && !res.success && res.error) {
        setLastError(res.error);
      }
    });
  };

  const setMaxRounds = (maxRounds: number) => {
    const roomCode = session?.roomCode || gameState?.roomCode;
    const hostPlayerId = session?.playerId || gameState?.players?.find((p) => p.isHost)?.id;
    if (!socket || !roomCode || !hostPlayerId) return;
    setLastError(null);
    socket.emit('room:set-max-rounds', { roomCode, hostPlayerId, maxRounds }, (res: any) => {
      if (res && !res.success && res.error) {
        setLastError(res.error);
      }
    });
  };

  const addBot = (explicitRoomCode?: string) => {
    const roomCode = explicitRoomCode || session?.roomCode || gameState?.roomCode;
    const hostPlayerId = session?.playerId || gameState?.players?.find((p) => p.isHost)?.id;
    if (!socket || !roomCode) {
      console.warn('[Socket Engine] Cannot add bot: missing socket or roomCode', {
        hasSocket: !!socket,
        roomCode,
        hostPlayerId,
      });
      return;
    }
    setLastError(null);
    socket.emit('room:add-bot', { roomCode, hostPlayerId }, (res: any) => {
      console.log('[Socket Engine] room:add-bot response:', res);
      if (res && res.success && res.game) {
        setGameState(res.game);
      } else if (res && !res.success && res.error) {
        setLastError(res.error);
      }
    });
  };

  const startGame = () => {
    const roomCode = session?.roomCode || gameState?.roomCode;
    const hostPlayerId = session?.playerId || gameState?.players?.find((p) => p.isHost)?.id;
    if (!socket || !roomCode || !hostPlayerId) return;
    setLastError(null);
    socket.emit('game:start', { roomCode, hostPlayerId }, (res: any) => {
      if (res && !res.success && res.error) {
        setLastError(res.error);
      }
    });
  };

  const playCard = (cardId: string, targetPlayerId?: string): Promise<{ success: boolean; error?: string; game?: EngineGameState }> => {
    if (!socket || !session?.roomCode || !session?.playerId) return Promise.resolve({ success: false, error: 'ยังไม่ได้เชื่อมต่อ' });
    setLastError(null);
    return new Promise((resolve) => {
      socket.emit(
        'game:play-card',
        {
          roomCode: session.roomCode,
          playerId: session.playerId,
          cardId,
          targetPlayerId,
        },
        (res: any) => {
          if (res && res.success && res.game) {
            setGameState(res.game);
            resolve({ success: true, game: res.game });
          } else {
            const err = res?.error || 'ไม่สามารถลงการ์ดได้';
            setLastError(err);
            resolve({ success: false, error: err });
          }
        }
      );
    });
  };

  const discardCard = (cardId: string) => {
    if (!socket || !session?.roomCode || !session?.playerId) return;
    setLastError(null);
    socket.emit('game:discard-card', {
      roomCode: session.roomCode,
      playerId: session.playerId,
      cardId,
    });
  };

  const submitKnowledgeAnswer = (questionId: string, selectedIndex: number) => {
    if (!socket || !session?.roomCode || !session?.playerId) return;
    setLastError(null);
    socket.emit('knowledge:submit-answer', {
      roomCode: session.roomCode,
      playerId: session.playerId,
      questionId,
      selectedIndex,
    });
  };

  const dismissKnowledgeQuiz = () => {
    if (!socket || !session?.roomCode || !session?.playerId) return;
    socket.emit('knowledge:dismiss-quiz', {
      roomCode: session.roomCode,
      playerId: session.playerId,
    });
  };

  const sendGameAction = (actionType: 'DRAW' | 'NEXT_PHASE' | 'END_TURN'): Promise<{ success: boolean; error?: string; game?: EngineGameState }> => {
    if (!socket || !session?.roomCode || !session?.playerId) return Promise.resolve({ success: false, error: 'ยังไม่ได้เชื่อมต่อ' });
    setLastError(null);
    return new Promise((resolve) => {
      socket.emit(
        'game:action',
        { roomCode: session.roomCode, playerId: session.playerId, actionType },
        (res: any) => {
          if (res && res.success && res.game) {
            setGameState(res.game);
            resolve({ success: true, game: res.game });
          } else {
            const err = res?.error || 'ไม่สามารถดำเนินการได้';
            setLastError(err);
            resolve({ success: false, error: err });
          }
        }
      );
    });
  };

  const leaveRoom = () => {
    if (socket) {
      socket.emit('room:leave');
    }
    setSession(null);
    setGameState(null);
  };

  const manualReconnect = () => {
    console.log('[Socket Engine] Manual reconnect requested');
    if (socket) {
      if (!socket.connected) {
        socket.connect();
      }
      const sess = getStoredSession();
      if (sess && sess.roomCode && sess.playerId) {
        socket.emit(
          'player:reconnect',
          { roomCode: sess.roomCode, playerId: sess.playerId },
          (res: { success: boolean; game?: EngineGameState; error?: string }) => {
            if (res && res.success && res.game) {
              setGameState(res.game);
              setLastError(null);
            } else if (res && res.error) {
              setLastError(res.error);
            }
          }
        );
      }
    }
  };

  if (!isMounted) {
    return <>{children}</>;
  }

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        activeServerUrl,
        customSocketUrl,
        session,
        room: gameState,
        gameState,
        lastError,
        setSession,
        setRoom: setGameState,
        setCustomSocketUrl,
        resetSocketUrl,
        createRoom,
        joinRoom,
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
        reconnect: manualReconnect,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export const useSocket = () => useContext(SocketContext);
export default SocketProvider;
