import { Server as HttpServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { serverGameEngine } from '../game/gameEngine';

// Global error handling to ensure server never crashes from unhandled DB/Socket errors
if (!global.__hasGlobalErrorHandlers) {
  global.__hasGlobalErrorHandlers = true;
  process.on('unhandledRejection', (reason) => {
    console.warn('[Global Safe Handler] Prevented crash on Unhandled Rejection:', reason);
  });
  process.on('uncaughtException', (err) => {
    console.error('[Global Safe Handler] Prevented crash on Uncaught Exception:', err);
  });
}

declare global {
  var __hasGlobalErrorHandlers: boolean | undefined;
}

export function initializeSocketServer(httpServer: HttpServer) {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
    path: '/socket.io/',
    pingInterval: 10000,
    pingTimeout: 25000,
    transports: ['websocket', 'polling'],
  });

  io.on('connection', (socket: Socket) => {
    console.log(`[Socket.IO Engine] Client connected: ${socket.id}`);

    // Helper to broadcast game:state & room:updated
    const broadcastGameState = (roomCode: string, game: any) => {
      const code = roomCode.toUpperCase().trim();
      io.to(code).emit('game:state', game);
      io.to(code).emit('room:updated', game);
      io.to(code).emit('room-updated', game);
      socket.emit('game:state', game);
      socket.emit('room:updated', game);
      socket.emit('room-updated', game);
    };

    // Helper to emit game:error
    const emitError = (callback: any, message: string) => {
      socket.emit('game:error', { message });
      if (callback) callback({ success: false, error: message });
    };

    // Event: room:create
    const handleRoomCreate = async ({ playerName }: { playerName: string }, callback?: any) => {
      try {
        if (!playerName || playerName.trim().length === 0) {
          return emitError(callback, 'กรุณากรอกชื่อผู้เล่น');
        }

        const { game, player } = await serverGameEngine.createRoom(playerName, socket.id);
        socket.join(game.roomCode);

        broadcastGameState(game.roomCode, game);

        if (callback) {
          callback({
            success: true,
            roomCode: game.roomCode,
            player,
            game,
            room: game,
          });
        }
      } catch (err: unknown) {
        emitError(callback, 'เกิดข้อผิดพลาดในการสร้างห้อง');
      }
    };

    // Event: room:join
    const handleRoomJoin = async (
      { roomCode, playerName }: { roomCode: string; playerName: string },
      callback?: any
    ) => {
      try {
        const code = roomCode.toUpperCase().trim();
        const result = await serverGameEngine.joinRoom(code, playerName, socket.id);

        if (!result.success || !result.game) {
          return emitError(callback, result.error || 'ไม่สามารถเข้าร่วมห้องได้');
        }

        socket.join(code);
        broadcastGameState(code, result.game);

        if (callback) {
          callback({
            success: true,
            roomCode: code,
            player: result.player,
            game: result.game,
            room: result.game,
          });
        }
      } catch (err: unknown) {
        emitError(callback, 'เกิดข้อผิดพลาดในการเข้าร่วมห้อง');
      }
    };

    // Event: player:ready
    const handlePlayerReady = (
      { roomCode, playerId }: { roomCode: string; playerId: string },
      callback?: any
    ) => {
      try {
        const code = roomCode.toUpperCase().trim();
        const updatedGame = serverGameEngine.toggleReady(code, playerId);
        if (updatedGame) {
          broadcastGameState(code, updatedGame);
          if (callback) callback({ success: true, game: updatedGame, room: updatedGame });
        } else {
          emitError(callback, 'ไม่พบห้องหรือผู้เล่น');
        }
      } catch (err: any) {
        console.error('[Socket.IO Engine] Error in player:ready:', err);
        emitError(callback, 'เกิดข้อผิดพลาดในการเปลี่ยนสถานะพร้อม');
      }
    };

    // Event: room:set-max-rounds
    const handleSetMaxRounds = (
      { roomCode, hostPlayerId, maxRounds }: { roomCode: string; hostPlayerId: string; maxRounds: number },
      callback?: any
    ) => {
      try {
        const code = roomCode.toUpperCase().trim();
        const result = serverGameEngine.setMaxRounds(code, hostPlayerId, maxRounds);
        if (!result.success || !result.game) {
          return emitError(callback, result.error || 'ไม่สามารถตั้งจำนวนรอบได้');
        }

        broadcastGameState(code, result.game);
        if (callback) callback({ success: true, game: result.game });
      } catch (err: any) {
        console.error('[Socket.IO Engine] Error in set-max-rounds:', err);
        emitError(callback, 'เกิดข้อผิดพลาดในการตั้งจำนวนรอบ');
      }
    };

    // Event: room:add-bot
    const handleRoomAddBot = async (
      { roomCode, hostPlayerId }: { roomCode: string; hostPlayerId: string },
      callback?: any
    ) => {
      try {
        console.log(`[Socket Server] Received room:add-bot for Room ${roomCode} from Host ${hostPlayerId}`);
        const code = roomCode.toUpperCase().trim();
        const result = await serverGameEngine.addBot(code, hostPlayerId);
        if (!result.success || !result.game) {
          console.warn(`[Socket Server] Failed to add bot:`, result.error);
          return emitError(callback, result.error || 'ไม่สามารถเพิ่ม Bot ได้');
        }

        broadcastGameState(code, result.game);
        if (callback) callback({ success: true, game: result.game, bot: result.bot });
      } catch (err: any) {
        console.error('[Socket.IO Engine] Error in add-bot:', err);
        emitError(callback, 'เกิดข้อผิดพลาดในการเพิ่ม Bot');
      }
    };

    // Event: game:start
    const handleGameStart = async (
      { roomCode, hostPlayerId }: { roomCode: string; hostPlayerId: string },
      callback?: any
    ) => {
      try {
        const result = await serverGameEngine.startGame(roomCode, hostPlayerId);
        if (!result.success || !result.game) {
          return emitError(callback, result.error || 'ไม่สามารถเริ่มเกมได้');
        }

        broadcastGameState(roomCode, result.game);
        io.to(roomCode).emit('game-started', { room: result.game, game: result.game });
        if (callback) callback({ success: true, game: result.game });

        // If initial player is bot, trigger bot turn
        const firstPlayer = result.game.players.find((p) => p.id === result.game?.currentPlayerId);
        if (firstPlayer && firstPlayer.isBot) {
          serverGameEngine.executeBotTurn(roomCode, firstPlayer.id, (g) => broadcastGameState(roomCode, g));
        }
      } catch (err: any) {
        console.error('[Socket.IO Engine] Error in game:start:', err);
        emitError(callback, 'เกิดข้อผิดพลาดในการเริ่มเกม');
      }
    };

    // Event: game:play-card
    const handlePlayCard = (
      {
        roomCode,
        playerId,
        cardId,
        targetPlayerId,
      }: { roomCode: string; playerId: string; cardId: string; targetPlayerId?: string },
      callback?: any
    ) => {
      try {
        const result = serverGameEngine.playCard(roomCode, playerId, cardId, targetPlayerId);
        if (!result.success || !result.game) {
          return emitError(callback, result.error || 'ไม่สามารถเล่นการ์ดได้');
        }

        broadcastGameState(roomCode, result.game);
        if (callback) callback({ success: true, game: result.game });
      } catch (err: any) {
        console.error('[Socket.IO Engine] Error in game:play-card:', err);
        emitError(callback, 'เกิดข้อผิดพลาดในการเล่นการ์ด');
      }
    };

    // Event: game:discard-card
    const handleDiscardCard = (
      { roomCode, playerId, cardId }: { roomCode: string; playerId: string; cardId: string },
      callback?: any
    ) => {
      try {
        const result = serverGameEngine.discardCard(roomCode, playerId, cardId);
        if (!result.success || !result.game) {
          return emitError(callback, result.error || 'ไม่สามารถทิ้งการ์ดได้');
        }

        broadcastGameState(roomCode, result.game);
        if (callback) callback({ success: true, game: result.game });
      } catch (err: any) {
        console.error('[Socket.IO Engine] Error in game:discard-card:', err);
        emitError(callback, 'เกิดข้อผิดพลาดในการทิ้งการ์ด');
      }
    };

    // Event: knowledge:submit-answer
    const handleKnowledgeSubmit = (
      {
        roomCode,
        playerId,
        questionId,
        selectedIndex,
      }: { roomCode: string; playerId: string; questionId: string; selectedIndex: number },
      callback?: any
    ) => {
      try {
        const result = serverGameEngine.submitKnowledgeAnswer(roomCode, playerId, questionId, selectedIndex);
        if (!result.success || !result.game) {
          return emitError(callback, result.error || 'ไม่สามารถส่งคำตอบได้');
        }

        broadcastGameState(roomCode, result.game);
        if (callback) callback({ success: true, game: result.game, result: result.result });
      } catch (err: any) {
        console.error('[Socket.IO Engine] Error in knowledge:submit-answer:', err);
        emitError(callback, 'เกิดข้อผิดพลาดในการส่งคำตอบ Quiz');
      }
    };

    // Event: knowledge:dismiss-quiz
    const handleKnowledgeDismiss = (
      { roomCode, playerId }: { roomCode: string; playerId: string },
      callback?: any
    ) => {
      try {
        const result = serverGameEngine.dismissActiveQuiz(roomCode, playerId);
        if (result.success && result.game) {
          broadcastGameState(roomCode, result.game);
          if (callback) callback({ success: true });
        }
      } catch (err: any) {
        console.error('[Socket.IO Engine] Error in knowledge:dismiss-quiz:', err);
      }
    };

    // Event: game:action (Turn / Phase Actions)
    const handleGameAction = (
      {
        roomCode,
        playerId,
        actionType,
      }: { roomCode: string; playerId: string; actionType: 'DRAW' | 'NEXT_PHASE' | 'END_TURN' },
      callback?: any
    ) => {
      try {
        const result = serverGameEngine.advanceGameTurn(roomCode, playerId, actionType);
        if (!result.success || !result.game) {
          return emitError(callback, result.error || 'ไม่สามารถดำเนินการเทิร์นได้');
        }

        broadcastGameState(roomCode, result.game);
        if (callback) callback({ success: true, game: result.game });

        if (actionType === 'END_TURN') {
          const nextPlayer = result.game.players.find((p) => p.id === result.game?.currentPlayerId);
          if (nextPlayer && nextPlayer.isBot && result.game.status === 'PLAYING') {
            serverGameEngine.executeBotTurn(roomCode, nextPlayer.id, (g) => broadcastGameState(roomCode, g));
          }
        }
      } catch (err: any) {
        console.error('[Socket.IO Engine] Error in game:action:', err);
        emitError(callback, 'เกิดข้อผิดพลาดในการเปลี่ยนเทิร์น');
      }
    };

    // Event: player:reconnect
    const handlePlayerReconnect = (
      { roomCode, playerId }: { roomCode: string; playerId: string },
      callback?: any
    ) => {
      try {
        const result = serverGameEngine.reconnectPlayer(roomCode, playerId, socket.id);
        if (result.success && result.game) {
          socket.join(roomCode);
          broadcastGameState(roomCode, result.game);
          if (callback) callback({ success: true, game: result.game, room: result.game });
        } else {
          emitError(callback, 'ไม่พบห้องหรือผู้เล่นในการเชื่อมต่อใหม่');
        }
      } catch (err: any) {
        console.error('[Socket.IO Engine] Error in player:reconnect:', err);
        emitError(callback, 'เกิดข้อผิดพลาดในการเชื่อมต่อกลับเข้าสู่ห้อง');
      }
    };

    // Event: kick-player
    const handleKickPlayer = (
      {
        roomCode,
        hostPlayerId,
        targetPlayerId,
      }: { roomCode: string; hostPlayerId: string; targetPlayerId: string },
      callback?: any
    ) => {
      try {
        const result = serverGameEngine.kickPlayer(roomCode, hostPlayerId, targetPlayerId);

        if (!result.success || !result.game) {
          return emitError(callback, result.error || 'ไม่สามารถเตะผู้เล่นได้');
        }

        if (result.kickedSocketId) {
          io.to(result.kickedSocketId).emit('kicked', { message: 'คุณถูก Host เตะออกจากห้อง' });
        }

        broadcastGameState(roomCode, result.game);
        if (callback) callback({ success: true });
      } catch (err: any) {
        console.error('[Socket.IO Engine] Error in kick-player:', err);
        emitError(callback, 'เกิดข้อผิดพลาดในการเตะผู้เล่น');
      }
    };

    // Register standardized and legacy socket listeners
    socket.on('room:create', handleRoomCreate);
    socket.on('create-room', handleRoomCreate);

    socket.on('room:join', handleRoomJoin);
    socket.on('join-room', handleRoomJoin);

    socket.on('player:ready', handlePlayerReady);
    socket.on('toggle-ready', handlePlayerReady);

    socket.on('room:set-max-rounds', handleSetMaxRounds);
    socket.on('set-max-rounds', handleSetMaxRounds);
    socket.on('room:add-bot', handleRoomAddBot);
    socket.on('add-bot', handleRoomAddBot);
    socket.on('game:start', handleGameStart);
    socket.on('start-game', handleGameStart);

    socket.on('game:play-card', handlePlayCard);
    socket.on('game:discard-card', handleDiscardCard);
    socket.on('knowledge:submit-answer', handleKnowledgeSubmit);
    socket.on('knowledge:dismiss-quiz', handleKnowledgeDismiss);
    socket.on('game:action', handleGameAction);

    socket.on('player:reconnect', handlePlayerReconnect);
    socket.on('reconnect-room', handlePlayerReconnect);

    socket.on('kick-player', handleKickPlayer);

    // Event: room:leave (Voluntary Leave)
    const handleLeave = () => {
      try {
        const { roomCode, game, isRoomClosed } = serverGameEngine.leaveRoom(socket.id);
        if (roomCode) {
          socket.leave(roomCode);
          if (isRoomClosed) {
            io.to(roomCode).emit('room-closed', { message: 'Host ได้ออกจากห้อง ห้องถูกปิดแล้ว' });
          } else if (game) {
            broadcastGameState(roomCode, game);
          }
        }
      } catch (err) {
        console.error('[Socket.IO Engine] Error in handleLeave:', err);
      }
    };

    // Event: socket disconnect (Network drop / soft disconnect with grace period)
    const handleDisconnect = () => {
      console.log(`[Socket.IO Engine] Client disconnected (network/soft): ${socket.id}`);
      try {
        const { roomCode, game, isRoomClosed } = serverGameEngine.handleDisconnect(socket.id);
        if (roomCode) {
          if (isRoomClosed) {
            io.to(roomCode).emit('room-closed', { message: 'ผู้เล่นออกจากห้องหมดแล้ว ห้องถูกปิด' });
          } else if (game) {
            broadcastGameState(roomCode, game);
          }
        }
      } catch (err) {
        console.error('[Socket.IO Engine] Error in handleDisconnect:', err);
      }
    };

    socket.on('room:leave', handleLeave);
    socket.on('leave-room', handleLeave);
    socket.on('disconnect', handleDisconnect);
  });

  return io;
}
