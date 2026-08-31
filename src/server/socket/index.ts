import { Server as HttpServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { serverGameEngine } from '../game/gameEngine';

export function initializeSocketServer(httpServer: HttpServer) {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
    path: '/socket.io/',
  });

  io.on('connection', (socket: Socket) => {
    console.log(`[Socket.IO Engine] Client connected: ${socket.id}`);

    // Helper to broadcast game:state & room:updated
    const broadcastGameState = (roomCode: string, game: any) => {
      io.to(roomCode).emit('game:state', game);
      io.to(roomCode).emit('room:updated', game);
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
        const result = await serverGameEngine.joinRoom(roomCode, playerName, socket.id);

        if (!result.success || !result.game || !result.player) {
          return emitError(callback, result.error || 'ไม่สามารถเข้าร่วมห้องได้');
        }

        socket.join(result.game.roomCode);
        broadcastGameState(result.game.roomCode, result.game);

        if (callback) {
          callback({
            success: true,
            roomCode: result.game.roomCode,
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
      const game = serverGameEngine.toggleReady(roomCode, playerId);
      if (game) {
        broadcastGameState(roomCode, game);
        if (callback) callback({ success: true, game });
      } else {
        emitError(callback, 'ไม่พบห้องเกม');
      }
    };

    // Event: room:set-max-rounds
    const handleSetMaxRounds = (
      { roomCode, hostPlayerId, maxRounds }: { roomCode: string; hostPlayerId: string; maxRounds: number },
      callback?: any
    ) => {
      const result = serverGameEngine.setMaxRounds(roomCode, hostPlayerId, maxRounds);
      if (!result.success || !result.game) {
        return emitError(callback, result.error || 'ไม่สามารถตั้งจำนวนรอบได้');
      }

      broadcastGameState(roomCode, result.game);
      if (callback) callback({ success: true, game: result.game });
    };

    // Event: game:start
    const handleGameStart = async (
      { roomCode, hostPlayerId }: { roomCode: string; hostPlayerId: string },
      callback?: any
    ) => {
      const result = await serverGameEngine.startGame(roomCode, hostPlayerId);
      if (!result.success || !result.game) {
        return emitError(callback, result.error || 'ไม่สามารถเริ่มเกมได้');
      }

      broadcastGameState(roomCode, result.game);
      io.to(roomCode).emit('game-started', { room: result.game, game: result.game });
      if (callback) callback({ success: true, game: result.game });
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
      const result = serverGameEngine.playCard(roomCode, playerId, cardId, targetPlayerId);
      if (!result.success || !result.game) {
        return emitError(callback, result.error || 'ไม่สามารถเล่นการ์ดได้');
      }

      broadcastGameState(roomCode, result.game);
      if (callback) callback({ success: true, game: result.game });
    };

    // Event: game:discard-card
    const handleDiscardCard = (
      { roomCode, playerId, cardId }: { roomCode: string; playerId: string; cardId: string },
      callback?: any
    ) => {
      const result = serverGameEngine.discardCard(roomCode, playerId, cardId);
      if (!result.success || !result.game) {
        return emitError(callback, result.error || 'ไม่สามารถทิ้งการ์ดได้');
      }

      broadcastGameState(roomCode, result.game);
      if (callback) callback({ success: true, game: result.game });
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
      const result = serverGameEngine.submitKnowledgeAnswer(roomCode, playerId, questionId, selectedIndex);
      if (!result.success || !result.game) {
        return emitError(callback, result.error || 'ไม่สามารถส่งคำตอบได้');
      }

      broadcastGameState(roomCode, result.game);
      if (callback) callback({ success: true, game: result.game, result: result.result });
    };

    // Event: knowledge:dismiss-quiz
    const handleKnowledgeDismiss = (
      { roomCode, playerId }: { roomCode: string; playerId: string },
      callback?: any
    ) => {
      const result = serverGameEngine.dismissActiveQuiz(roomCode, playerId);
      if (result.success && result.game) {
        broadcastGameState(roomCode, result.game);
        if (callback) callback({ success: true });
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
      const result = serverGameEngine.advanceGameTurn(roomCode, playerId, actionType);
      if (!result.success || !result.game) {
        return emitError(callback, result.error || 'ไม่สามารถดำเนินการเทิร์นได้');
      }

      broadcastGameState(roomCode, result.game);
      if (callback) callback({ success: true, game: result.game });
    };

    // Event: player:reconnect
    const handlePlayerReconnect = (
      { roomCode, playerId }: { roomCode: string; playerId: string },
      callback?: any
    ) => {
      const result = serverGameEngine.reconnectPlayer(roomCode, playerId, socket.id);
      if (result.success && result.game) {
        socket.join(roomCode);
        broadcastGameState(roomCode, result.game);
        if (callback) callback({ success: true, game: result.game, room: result.game });
      } else {
        emitError(callback, 'ไม่พบห้องหรือผู้เล่นในการเชื่อมต่อใหม่');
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
      const result = serverGameEngine.kickPlayer(roomCode, hostPlayerId, targetPlayerId);

      if (!result.success || !result.game) {
        return emitError(callback, result.error || 'ไม่สามารถเตะผู้เล่นได้');
      }

      if (result.kickedSocketId) {
        io.to(result.kickedSocketId).emit('kicked', { message: 'คุณถูก Host เตะออกจากห้อง' });
      }

      broadcastGameState(roomCode, result.game);
      if (callback) callback({ success: true });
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

    // Event: room:leave & player:disconnect
    const handleLeave = () => {
      const { roomCode, game, isRoomClosed } = serverGameEngine.leaveRoom(socket.id);
      if (roomCode) {
        socket.leave(roomCode);
        if (isRoomClosed) {
          io.to(roomCode).emit('room-closed', { message: 'Host ได้ออกจากห้อง ห้องถูกปิดแล้ว' });
        } else if (game) {
          broadcastGameState(roomCode, game);
        }
      }
    };

    socket.on('room:leave', handleLeave);
    socket.on('leave-room', handleLeave);
    socket.on('disconnect', () => {
      console.log(`[Socket.IO Engine] Client disconnected: ${socket.id}`);
      handleLeave();
    });
  });

  return io;
}
