import { EnginePlayer, EngineGameState, LobbyPlayer, LobbyRoom } from '@/types/game';

export type { LobbyPlayer, LobbyRoom };

class RoomManager {
  private rooms: Map<string, LobbyRoom> = new Map();
  private socketToPlayer: Map<string, { roomCode: string; playerId: string }> = new Map();

  public generateCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    let attempts = 0;

    do {
      code = '';
      for (let i = 0; i < 5; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      attempts++;
    } while (this.rooms.has(code) && attempts < 100);

    return code;
  }

  public createRoom(hostName: string, socketId: string): { room: LobbyRoom; player: LobbyPlayer } {
    const code = this.generateCode();
    const playerId = `usr_${Math.random().toString(36).substring(2, 9)}`;

    const hostPlayer: LobbyPlayer = {
      id: playerId,
      socketId,
      name: hostName.trim(),
      score: 0,
      health: 100,
      bloodSugar: 100,
      knowledgePoints: 0,
      isHost: true,
      isReady: true,
      connected: true,
      hand: [],
      handCount: 0,
      joinedAt: new Date().toISOString(),
    };

    const newRoom: LobbyRoom = {
      code,
      name: `ห้องของ ${hostName}`,
      maxPlayers: 6,
      minPlayers: 3,
      status: 'LOBBY',
      hostId: playerId,
      players: [hostPlayer],
      createdAt: new Date().toISOString(),
    };

    this.rooms.set(code, newRoom);
    this.socketToPlayer.set(socketId, { roomCode: code, playerId });

    return { room: newRoom, player: hostPlayer };
  }

  public joinRoom(
    roomCode: string,
    playerName: string,
    socketId: string
  ): { success: boolean; error?: string; room?: LobbyRoom; player?: LobbyPlayer } {
    const code = roomCode.toUpperCase().trim();
    const room = this.rooms.get(code);

    if (!room) {
      return { success: false, error: 'ไม่พบห้องนี้' };
    }

    if (room.status !== 'LOBBY') {
      return { success: false, error: 'เกมเริ่มไปแล้ว' };
    }

    if (room.players.length >= room.maxPlayers) {
      return { success: false, error: 'ห้องเต็มแล้ว' };
    }

    const cleanName = playerName.trim();
    const nameExists = room.players.some(
      (p) => p.name.toLowerCase() === cleanName.toLowerCase()
    );

    if (nameExists) {
      return { success: false, error: 'ชื่อผู้เล่นนี้ถูกใช้แล้ว' };
    }

    const playerId = `usr_${Math.random().toString(36).substring(2, 9)}`;
    const newPlayer: LobbyPlayer = {
      id: playerId,
      socketId,
      name: cleanName,
      score: 0,
      health: 100,
      bloodSugar: 100,
      knowledgePoints: 0,
      isHost: false,
      isReady: false,
      connected: true,
      hand: [],
      handCount: 0,
      joinedAt: new Date().toISOString(),
    };

    room.players.push(newPlayer);
    this.socketToPlayer.set(socketId, { roomCode: code, playerId });

    return { success: true, room, player: newPlayer };
  }

  public reconnectPlayer(
    roomCode: string,
    playerId: string,
    newSocketId: string
  ): { success: boolean; room?: LobbyRoom; player?: LobbyPlayer } {
    const room = this.rooms.get(roomCode);
    if (!room) return { success: false };

    const player = room.players.find((p) => p.id === playerId);
    if (!player) return { success: false };

    player.socketId = newSocketId;
    player.connected = true;
    this.socketToPlayer.set(newSocketId, { roomCode, playerId });

    return { success: true, room, player };
  }

  public toggleReady(roomCode: string, playerId: string): LobbyRoom | null {
    const room = this.rooms.get(roomCode);
    if (!room) return null;

    const player = room.players.find((p) => p.id === playerId);
    if (player && !player.isHost) {
      player.isReady = !player.isReady;
    }

    return room;
  }

  public kickPlayer(
    roomCode: string,
    hostPlayerId: string,
    targetPlayerId: string
  ): { success: boolean; error?: string; room?: LobbyRoom; kickedSocketId?: string } {
    const room = this.rooms.get(roomCode);
    if (!room) return { success: false, error: 'ไม่พบห้องนี้' };

    if (room.hostId !== hostPlayerId) {
      return { success: false, error: 'เฉพาะ Host เท่านั้นที่สามารถเตะผู้เล่นได้' };
    }

    if (hostPlayerId === targetPlayerId) {
      return { success: false, error: 'Host ไม่สามารถเตะตัวเองได้' };
    }

    const targetIndex = room.players.findIndex((p) => p.id === targetPlayerId);
    if (targetIndex === -1) {
      return { success: false, error: 'ไม่พบผู้เล่นที่ต้องการเตะ' };
    }

    const [kickedPlayer] = room.players.splice(targetIndex, 1);
    if (kickedPlayer.socketId) {
      this.socketToPlayer.delete(kickedPlayer.socketId);
    }

    return { success: true, room, kickedSocketId: kickedPlayer.socketId };
  }

  public leaveRoom(
    socketId: string
  ): { roomCode?: string; room?: LobbyRoom; isRoomClosed?: boolean; leftPlayerId?: string } {
    const info = this.socketToPlayer.get(socketId);
    if (!info) return {};

    const { roomCode, playerId } = info;
    this.socketToPlayer.delete(socketId);

    const room = this.rooms.get(roomCode);
    if (!room) return {};

    const playerIndex = room.players.findIndex((p) => p.id === playerId);
    if (playerIndex === -1) return { roomCode, room };

    const leavingPlayer = room.players[playerIndex];

    if (leavingPlayer.isHost) {
      this.rooms.delete(roomCode);
      return { roomCode, isRoomClosed: true, leftPlayerId: playerId };
    }

    room.players.splice(playerIndex, 1);
    return { roomCode, room, isRoomClosed: false, leftPlayerId: playerId };
  }

  public startGame(
    roomCode: string,
    hostPlayerId: string
  ): { success: boolean; error?: string; room?: LobbyRoom } {
    const room = this.rooms.get(roomCode);
    if (!room) return { success: false, error: 'ไม่พบห้องนี้' };

    if (room.hostId !== hostPlayerId) {
      return { success: false, error: 'เฉพาะ Host เท่านั้นที่เริ่มเกมได้' };
    }

    if (room.players.length < room.minPlayers) {
      return { success: false, error: 'ต้องมีผู้เล่นอย่างน้อย 3 คน' };
    }

    const unreadyPlayer = room.players.find((p) => !p.isHost && !p.isReady);
    if (unreadyPlayer) {
      return { success: false, error: `ผู้เล่น ${unreadyPlayer.name} ยังไม่ได้กดพร้อม` };
    }

    room.status = 'PLAYING';
    return { success: true, room };
  }

  public closeRoom(roomCode: string, hostPlayerId: string): { success: boolean; error?: string } {
    const room = this.rooms.get(roomCode);
    if (!room) return { success: false, error: 'ไม่พบห้องนี้' };

    if (room.hostId !== hostPlayerId) {
      return { success: false, error: 'เฉพาะ Host เท่านั้นที่ปิดห้องได้' };
    }

    this.rooms.delete(roomCode);
    return { success: true };
  }

  public addBot(
    roomCode: string,
    hostPlayerId: string
  ): { success: boolean; error?: string; room?: LobbyRoom; bot?: LobbyPlayer } {
    const room = this.rooms.get(roomCode.toUpperCase().trim());
    if (!room) return { success: false, error: 'ไม่พบห้องนี้' };

    if (room.hostId !== hostPlayerId) {
      return { success: false, error: 'เฉพาะ Host เท่านั้นที่สามารถเพิ่ม Bot ได้' };
    }

    if (room.players.length >= room.maxPlayers) {
      return { success: false, error: `ห้องเต็มแล้ว (สูงสุด ${room.maxPlayers} คน)` };
    }

    const BOT_NAMES = [
      'บอทน้องหมอ 🤖',
      'บอทน้องพยาบาล 💉',
      'บอทนักโภชนาการ 🥗',
      'บอทเทรนเนอร์ 🏃',
      'บอทเภสัชกร 💊',
      'บอทผู้ดูแลสุขภาพ 🩺',
    ];

    const existingNames = new Set(room.players.map((p) => p.name));
    const availableName = BOT_NAMES.find((n) => !existingNames.has(n)) || `บอท AI ${room.players.length + 1} 🤖`;

    const botId = `bot-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 4)}`;
    const botPlayer: LobbyPlayer = {
      id: botId,
      socketId: `socket-${botId}`,
      name: availableName,
      score: 100,
      health: 100,
      bloodSugar: 100,
      knowledgePoints: 0,
      isHost: false,
      isReady: true,
      isBot: true,
      connected: true,
      hand: [],
      handCount: 0,
      joinedAt: new Date().toISOString(),
    };

    room.players.push(botPlayer);
    return { success: true, room, bot: botPlayer };
  }

  public getRoom(roomCode: string): LobbyRoom | undefined {
    return this.rooms.get(roomCode.toUpperCase().trim());
  }

  public getPlayerBySocket(socketId: string) {
    return this.socketToPlayer.get(socketId);
  }
}

export const roomManager = new RoomManager();

