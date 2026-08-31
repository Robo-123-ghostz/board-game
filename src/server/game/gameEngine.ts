import { Card, EngineGameState, EnginePlayer, FinalStanding, LogEntry, TurnPhase } from '@/types/game';
import { createStarterDeck, drawCardFromDeck } from './cardDeck';
import { getRandomKnowledgeQuestionPayload, evaluateKnowledgeAnswer } from './knowledgeStore';
import { prisma } from '@/lib/prisma';

class ServerGameEngine {
  private games: Map<string, EngineGameState> = new Map();
  private socketToPlayer: Map<string, { roomCode: string; playerId: string }> = new Map();

  /**
   * Generate unique 5-character room code
   */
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
    } while (this.games.has(code) && attempts < 100);

    return code;
  }

  /**
   * Create a new room with host and save to MySQL via Prisma
   */
  public async createRoom(hostName: string, socketId: string): Promise<{ game: EngineGameState; player: EnginePlayer }> {
    const roomCode = this.generateCode();
    const playerId = `usr_${Math.random().toString(36).substring(2, 9)}`;

    const hostPlayer: EnginePlayer = {
      id: playerId,
      socketId,
      name: hostName.trim(),
      score: 100, // Starts at 100 points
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

    const initialLog: LogEntry = {
      id: `log_${Date.now()}_1`,
      message: `ห้อง ${roomCode} ถูกสร้างขึ้นโดย ${hostName}`,
      timestamp: new Date().toISOString(),
      type: 'SYSTEM',
    };

    const newGame: EngineGameState = {
      roomCode,
      status: 'LOBBY',
      players: [hostPlayer],
      currentPlayerId: null,
      currentRound: 0,
      maxRounds: 10, // Default 10 rounds
      deck: [],
      deckCount: 0,
      discardPile: [],
      turnPhase: 'WAITING',
      gameLog: [initialLog],
      updatedAt: new Date().toISOString(),
    };

    this.games.set(roomCode, newGame);
    this.socketToPlayer.set(socketId, { roomCode, playerId });

    // Persist to MySQL via Prisma
    try {
      await prisma.room.create({
        data: {
          code: roomCode,
          name: `ห้องของ ${hostName.trim()}`,
          hostId: playerId,
          maxPlayers: 6,
          status: 'LOBBY',
          players: {
            create: {
              id: playerId,
              socketId,
              name: hostName.trim(),
              isHost: true,
              status: 'READY',
              health: 100,
              bloodSugar: 100,
              knowledgePoints: 0,
            },
          },
        },
      });
      console.log(`[Prisma DB] Successfully inserted Room ${roomCode} and Host ${hostName.trim()} into MySQL!`);
    } catch (dbErr) {
      console.error('[Prisma DB Error] Failed to insert room into MySQL:', dbErr);
    }

    return { game: newGame, player: hostPlayer };
  }

  /**
   * Set Max Rounds (7, 8, 9, or 10 rounds) - Host only
   */
  public setMaxRounds(
    roomCode: string,
    hostPlayerId: string,
    maxRounds: number
  ): { success: boolean; error?: string; game?: EngineGameState } {
    const code = roomCode.toUpperCase().trim();
    const game = this.games.get(code);

    if (!game) return { success: false, error: 'ไม่พบห้องนี้' };

    const host = game.players.find((p) => p.id === hostPlayerId);
    if (!host || !host.isHost) {
      return { success: false, error: 'เฉพาะ Host เท่านั้นที่สามารถตั้งจำนวนรอบได้' };
    }

    if (![7, 8, 9, 10].includes(maxRounds)) {
      return { success: false, error: 'เลือกจำนวนรอบได้เฉพาะ 7, 8, 9 หรือ 10 รอบ' };
    }

    game.maxRounds = maxRounds;
    game.gameLog.push({
      id: `log_${Date.now()}_rounds`,
      message: `Host ตั้งจำนวนรอบการแข่งขันเป็น ${maxRounds} รอบ`,
      timestamp: new Date().toISOString(),
      type: 'SYSTEM',
    });
    game.updatedAt = new Date().toISOString();

    return { success: true, game };
  }

  /**
   * Join an existing room
   */
  public async joinRoom(
    roomCode: string,
    playerName: string,
    socketId: string
  ): Promise<{ success: boolean; error?: string; game?: EngineGameState; player?: EnginePlayer }> {
    const code = roomCode.toUpperCase().trim();
    const game = this.games.get(code);

    if (!game) {
      return { success: false, error: 'ไม่พบห้องนี้' };
    }

    if (game.status !== 'LOBBY') {
      return { success: false, error: 'เกมเริ่มไปแล้ว' };
    }

    if (game.players.length >= 6) {
      return { success: false, error: 'ห้องเต็มแล้ว (สูงสุด 6 คน)' };
    }

    const cleanName = playerName.trim();
    const nameExists = game.players.some(
      (p) => p.name.toLowerCase() === cleanName.toLowerCase()
    );

    if (nameExists) {
      return { success: false, error: 'ชื่อผู้เล่นนี้ถูกใช้แล้ว' };
    }

    const playerId = `usr_${Math.random().toString(36).substring(2, 9)}`;
    const newPlayer: EnginePlayer = {
      id: playerId,
      socketId,
      name: cleanName,
      score: 100, // Starts at 100 points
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

    game.players.push(newPlayer);
    game.gameLog.push({
      id: `log_${Date.now()}_${Math.random()}`,
      message: `${cleanName} ได้เข้าร่วมห้องแล้ว`,
      timestamp: new Date().toISOString(),
      type: 'INFO',
    });
    game.updatedAt = new Date().toISOString();

    this.socketToPlayer.set(socketId, { roomCode: code, playerId });

    // Persist player to MySQL via Prisma
    try {
      const dbRoom = await prisma.room.findUnique({ where: { code } });
      if (dbRoom) {
        await prisma.player.create({
          data: {
            id: playerId,
            socketId,
            name: cleanName,
            isHost: false,
            status: 'IDLE',
            health: 100,
            bloodSugar: 100,
            knowledgePoints: 0,
            roomId: dbRoom.id,
          },
        });
        console.log(`[Prisma DB] Successfully inserted Player ${cleanName} into Room ${code} in MySQL!`);
      }
    } catch (dbErr) {
      console.error('[Prisma DB Error] Failed to insert player into MySQL:', dbErr);
    }

    return { success: true, game, player: newPlayer };
  }

  /**
   * Toggle player ready status
   */
  public toggleReady(roomCode: string, playerId: string): EngineGameState | null {
    const code = roomCode.toUpperCase().trim();
    const game = this.games.get(code);
    if (!game) return null;

    const player = game.players.find((p) => p.id === playerId);
    if (player && !player.isHost) {
      player.isReady = !player.isReady;
      game.gameLog.push({
        id: `log_${Date.now()}_${Math.random()}`,
        message: `${player.name} ${player.isReady ? 'พร้อมแล้ว 🟢' : 'ยังไม่พร้อม 🔴'}`,
        timestamp: new Date().toISOString(),
        type: 'INFO',
      });
      game.updatedAt = new Date().toISOString();
    }

    return game;
  }

  /**
   * Kick player (Host only)
   */
  public kickPlayer(
    roomCode: string,
    hostPlayerId: string,
    targetPlayerId: string
  ): { success: boolean; error?: string; game?: EngineGameState; kickedSocketId?: string } {
    const code = roomCode.toUpperCase().trim();
    const game = this.games.get(code);
    if (!game) return { success: false, error: 'ไม่พบห้องนี้' };

    const host = game.players.find((p) => p.id === hostPlayerId);
    if (!host || !host.isHost) {
      return { success: false, error: 'เฉพาะ Host เท่านั้นที่สามารถเตะผู้เล่นได้' };
    }

    const targetIndex = game.players.findIndex((p) => p.id === targetPlayerId);
    if (targetIndex === -1) {
      return { success: false, error: 'ไม่พบผู้เล่นที่ต้องการเตะ' };
    }

    const [kicked] = game.players.splice(targetIndex, 1);
    if (kicked.socketId) {
      this.socketToPlayer.delete(kicked.socketId);
    }

    game.gameLog.push({
      id: `log_${Date.now()}_${Math.random()}`,
      message: `${kicked.name} ถูก Host เตะออกจากห้อง`,
      timestamp: new Date().toISOString(),
      type: 'WARNING',
    });
    game.updatedAt = new Date().toISOString();

    return { success: true, game, kickedSocketId: kicked.socketId };
  }

  /**
   * Start Game (Host only, min 3 players, max 6, all ready)
   * Initial Deal: 4 Cards per player, 100 Score per player
   */
  public async startGame(
    roomCode: string,
    hostPlayerId: string
  ): Promise<{ success: boolean; error?: string; game?: EngineGameState }> {
    const code = roomCode.toUpperCase().trim();
    const game = this.games.get(code);

    if (!game) return { success: false, error: 'ไม่พบห้องนี้' };

    const host = game.players.find((p) => p.id === hostPlayerId);
    if (!host || !host.isHost) {
      return { success: false, error: 'เฉพาะผู้สร้างห้องเท่านั้นที่เริ่มเกมได้' };
    }

    if (game.players.length < 3) {
      return { success: false, error: 'ต้องมีผู้เล่นอย่างน้อย 3 คน' };
    }

    if (game.players.length > 6) {
      return { success: false, error: 'จำนวนผู้เล่นเกิน 6 คน' };
    }

    if (game.status !== 'LOBBY') {
      return { success: false, error: 'เกมเริ่มไปแล้ว' };
    }

    const unreadyPlayer = game.players.find((p) => !p.isHost && !p.isReady);
    if (unreadyPlayer) {
      return { success: false, error: 'ผู้เล่นทุกคนต้องกดพร้อมก่อนเริ่มเกม' };
    }

    // Create & Shuffle Starter Deck (Fisher-Yates shuffled)
    const fullDeck = createStarterDeck();

    // Deal 4 cards to each player from shuffled deck & set score = 100
    game.players.forEach((player) => {
      player.score = 100;
      player.health = 100;
      player.bloodSugar = 100;
      player.knowledgePoints = 0;
      player.isReady = true;
      player.hand = fullDeck.splice(0, 4); // Deal 4 cards
      player.handCount = player.hand.length;

      console.log(
        `[INITIAL DEAL] Player: ${player.name} Cards: ${player.hand.map((c) => c.id).join(', ')}`
      );
    });

    game.deck = fullDeck;
    game.deckCount = fullDeck.length;
    game.discardPile = [];

    // Run Server-side No Duplicate Card Validation
    this.validateNoDuplicateCards(game);

    // Authoritative State Initialization
    game.status = 'PLAYING';
    game.currentRound = 1;
    game.currentPlayerId = game.players[0].id;
    game.turnPhase = 'DRAW';

    game.gameLog.push({
      id: `log_${Date.now()}_start`,
      message: `🎮 เริ่มเกมแล้ว! ผู้เล่นทุกคนเริ่มด้วย 100 คะแนน และได้รับการ์ดเริ่มต้นคนละ 4 ใบ (แข่ง ${game.maxRounds} รอบ)`,
      timestamp: new Date().toISOString(),
      type: 'SYSTEM',
    });
    game.updatedAt = new Date().toISOString();

    // Persist Game start to MySQL via Prisma
    try {
      const dbRoom = await prisma.room.findUnique({ where: { code } });
      if (dbRoom) {
        await prisma.room.update({
          where: { id: dbRoom.id },
          data: { status: 'PLAYING' },
        });
        await prisma.game.create({
          data: {
            roomId: dbRoom.id,
            status: 'IN_PROGRESS',
            turnNumber: 1,
            turnTimeLimit: 30,
            currentTurnPlayerId: game.currentPlayerId,
            logs: {
              create: {
                message: `🎮 เริ่มเกมแล้ว! ผู้เล่นทุกคนเริ่มด้วย 100 คะแนน และได้รับการ์ดเริ่มต้นคนละ 4 ใบ (แข่ง ${game.maxRounds} รอบ)`,
                type: 'SYSTEM',
              },
            },
          },
        });
        console.log(`[Prisma DB] Successfully inserted Game record to MySQL for Room ${code}!`);
      }
    } catch (dbErr) {
      console.error('[Prisma DB Error] Failed to insert Game into MySQL:', dbErr);
    }

    return { success: true, game };
  }

  /**
   * Server-side No Duplicate Cards Validation
   * Ensures every Card ID exists in exactly ONE location across the entire room
   */
  public validateNoDuplicateCards(game: EngineGameState): boolean {
    const seen = new Set<string>();

    for (const card of game.deck) {
      if (seen.has(card.id)) {
        console.error(`[CRITICAL CARD ERROR] Duplicate card ID detected in deck: ${card.id}`);
        throw new Error(`Duplicate card detected: ${card.id}`);
      }
      seen.add(card.id);
    }

    for (const player of game.players) {
      for (const card of player.hand) {
        if (seen.has(card.id)) {
          console.error(
            `[CRITICAL CARD ERROR] Duplicate card ID detected in player ${player.name}'s hand: ${card.id}`
          );
          throw new Error(`Duplicate card detected: ${card.id}`);
        }
        seen.add(card.id);
      }
    }

    for (const card of game.discardPile ?? []) {
      if (seen.has(card.id)) {
        console.error(`[CRITICAL CARD ERROR] Duplicate card ID detected in discard pile: ${card.id}`);
        throw new Error(`Duplicate card detected: ${card.id}`);
      }
      seen.add(card.id);
    }

    console.log(`[VALIDATION] Duplicate cards: 0 (Total active cards across room: ${seen.size})`);
    return true;
  }

  /**
   * Draw Card (Server Authoritative)
   */
  public drawCard(
    roomCode: string,
    playerId: string
  ): { success: boolean; error?: string; game?: EngineGameState; drawnCard?: Card } {
    const code = roomCode.toUpperCase().trim();
    const game = this.games.get(code);

    if (!game || game.status !== 'PLAYING') {
      return { success: false, error: 'เกมยังไม่เริ่มต้น' };
    }

    if (game.currentPlayerId !== playerId) {
      return { success: false, error: 'ยังไม่ถึงเทิร์นของคุณ' };
    }

    if (game.turnPhase !== 'DRAW') {
      return { success: false, error: 'ไม่ได้อยู่ในช่วงจั่วการ์ด (DRAW)' };
    }

    const player = game.players.find((p) => p.id === playerId);
    if (!player) return { success: false, error: 'ไม่พบข้อมูลผู้เล่น' };

    // Draw from Deck with automatic reshuffle if deck empty
    const { drawnCard, newDeck, newDiscardPile, reshuffled } = drawCardFromDeck(
      game.deck,
      game.discardPile
    );

    if (reshuffled) {
      game.gameLog.push({
        id: `log_${Date.now()}_reshuffle`,
        message: '🔄 กองการ์ดหมด! ทำการสับกองการ์ดทิ้งกลับเข้าสู่กองการ์ดหลักเรียบร้อย',
        timestamp: new Date().toISOString(),
        type: 'SYSTEM',
      });
    }

    if (!drawnCard) {
      return { success: false, error: 'ไม่สามารถจั่วการ์ดได้ กองการ์ดหมด' };
    }

    game.deck = newDeck;
    game.deckCount = newDeck.length;
    game.discardPile = newDiscardPile;

    player.hand.push(drawnCard);
    player.handCount = player.hand.length;

    // Check if drawn card is a KNOWLEDGE card ➔ Trigger Knowledge Quiz!
    if (drawnCard.type === 'KNOWLEDGE') {
      const qPayload = getRandomKnowledgeQuestionPayload();
      game.activeQuiz = {
        playerId: player.id,
        questionId: qPayload.questionId,
        question: qPayload.question,
        options: qPayload.options,
        pointsBonus: qPayload.pointsBonus,
      };
    }

    game.turnPhase = 'ACTION';
    game.gameLog.push({
      id: `log_${Date.now()}_draw`,
      message: `${player.name} จั่วการ์ด 1 ใบ${drawnCard.type === 'KNOWLEDGE' ? ' (การ์ดความรู้! 📚)' : ''}`,
      timestamp: new Date().toISOString(),
      type: 'ACTION',
    });
    game.updatedAt = new Date().toISOString();

    console.log(
      `[DRAW] Player: ${player.name} Card: ${drawnCard.id} Remaining deck: ${game.deckCount}`
    );
    this.validateNoDuplicateCards(game);

    return { success: true, game, drawnCard };
  }

  /**
   * Play Card (Data-Driven Effects, Server Authoritative Score Update)
   */
  public playCard(
    roomCode: string,
    playerId: string,
    cardId: string,
    targetPlayerId?: string
  ): { success: boolean; error?: string; game?: EngineGameState } {
    const code = roomCode.toUpperCase().trim();
    const game = this.games.get(code);

    if (!game || game.status !== 'PLAYING') {
      return { success: false, error: 'เกมยังไม่เริ่มต้น' };
    }

    if (game.currentPlayerId !== playerId) {
      return { success: false, error: 'ยังไม่ถึงเทิร์นของคุณ' };
    }

    if (game.turnPhase !== 'ACTION') {
      return { success: false, error: 'ต้องอยู่ในช่วง ACTION เพื่อเล่นการ์ด' };
    }

    const player = game.players.find((p) => p.id === playerId);
    if (!player) return { success: false, error: 'ไม่พบผู้เล่น' };

    const cardIndex = player.hand.findIndex((c) => c.id === cardId);
    if (cardIndex === -1) {
      return { success: false, error: 'ไม่พบการ์ดใบนี้ในมือของคุณ' };
    }

    const [playedCard] = player.hand.splice(cardIndex, 1);
    player.handCount = player.hand.length;

    // If KNOWLEDGE card played ➔ Trigger Knowledge Quiz!
    if (playedCard.type === 'KNOWLEDGE') {
      const qPayload = getRandomKnowledgeQuestionPayload();
      game.activeQuiz = {
        playerId: player.id,
        questionId: qPayload.questionId,
        question: qPayload.question,
        options: qPayload.options,
        pointsBonus: qPayload.pointsBonus,
      };
    }

    // Apply Data-Driven Card Effect
    const targetType = playedCard.effect?.target || 'SELF';
    const pointsDelta = playedCard.points;

    if (targetType === 'ALL') {
      // Effect affects all players in the room
      game.players.forEach((p) => {
        p.score += pointsDelta;
      });
      const deltaSign = pointsDelta >= 0 ? `+${pointsDelta}` : `${pointsDelta}`;
      game.gameLog.push({
        id: `log_${Date.now()}_play`,
        message: `${player.name} เล่นการ์ด [${playedCard.name}] (ประเภท ${playedCard.type}) ➔ ส่งผลต่อทุกคน (${deltaSign} คะแนน)`,
        timestamp: new Date().toISOString(),
        type: 'ACTION',
      });
    } else if (targetType === 'OTHER' && targetPlayerId) {
      const targetPlayer = game.players.find((p) => p.id === targetPlayerId);
      if (targetPlayer) {
        targetPlayer.score += pointsDelta;
        const deltaSign = pointsDelta >= 0 ? `+${pointsDelta}` : `${pointsDelta}`;
        game.gameLog.push({
          id: `log_${Date.now()}_play`,
          message: `${player.name} เล่นการ์ด [${playedCard.name}] ใส่ ${targetPlayer.name} ➔ คะแนน (${deltaSign}) ➔ คะแนนใหม่: ${targetPlayer.score}`,
          timestamp: new Date().toISOString(),
          type: 'ACTION',
        });
      }
    } else {
      // Default: SELF
      player.score += pointsDelta;
      const deltaSign = pointsDelta >= 0 ? `+${pointsDelta}` : `${pointsDelta}`;
      game.gameLog.push({
        id: `log_${Date.now()}_play`,
        message: `${player.name} เล่นการ์ด [${playedCard.name}] (${deltaSign} คะแนน) ➔ คะแนนใหม่: ${player.score}`,
        timestamp: new Date().toISOString(),
        type: 'ACTION',
      });
    }

    // Move played card to discard pile
    game.discardPile.push(playedCard);

    // Auto advance phase to DISCARD or ALLOW END_TURN
    game.turnPhase = 'DISCARD';
    game.updatedAt = new Date().toISOString();

    console.log(`[PLAY] Player: ${player.name} Card: ${playedCard.id}`);
    this.validateNoDuplicateCards(game);

    return { success: true, game };
  }

  /**
   * Discard Card (Server Authoritative)
   */
  public discardCard(
    roomCode: string,
    playerId: string,
    cardId: string
  ): { success: boolean; error?: string; game?: EngineGameState } {
    const code = roomCode.toUpperCase().trim();
    const game = this.games.get(code);

    if (!game || game.status !== 'PLAYING') {
      return { success: false, error: 'เกมยังไม่เริ่มต้น' };
    }

    if (game.currentPlayerId !== playerId) {
      return { success: false, error: 'ยังไม่ถึงเทิร์นของคุณ' };
    }

    const player = game.players.find((p) => p.id === playerId);
    if (!player) return { success: false, error: 'ไม่พบผู้เล่น' };

    const cardIndex = player.hand.findIndex((c) => c.id === cardId);
    if (cardIndex === -1) {
      return { success: false, error: 'ไม่พบการ์ดใบนี้ในมือ' };
    }

    const [discardedCard] = player.hand.splice(cardIndex, 1);
    player.handCount = player.hand.length;

    game.discardPile.push(discardedCard);

    game.gameLog.push({
      id: `log_${Date.now()}_discard`,
      message: `${player.name} ทิ้งการ์ด [${discardedCard.name}] 1 ใบ`,
      timestamp: new Date().toISOString(),
      type: 'INFO',
    });
    game.updatedAt = new Date().toISOString();

    console.log(`[DISCARD] Player: ${player.name} Card: ${discardedCard.id}`);
    this.validateNoDuplicateCards(game);

    return { success: true, game };
  }

  /**
   * End Turn & Advance to Next Player / Next Round / Game Finish (Server Authoritative)
   */
  public endTurn(
    roomCode: string,
    playerId: string
  ): { success: boolean; error?: string; game?: EngineGameState } {
    const code = roomCode.toUpperCase().trim();
    const game = this.games.get(code);

    if (!game || game.status !== 'PLAYING') {
      return { success: false, error: 'เกมยังไม่เริ่มต้น' };
    }

    if (game.currentPlayerId !== playerId) {
      return { success: false, error: 'ยังไม่ถึงเทิร์นของคุณ' };
    }

    const currentPlayer = game.players.find((p) => p.id === playerId);
    const activePlayers = game.players.filter((p) => p.connected);

    if (activePlayers.length === 0) {
      return { success: false, error: 'ไม่มีผู้เล่นที่เชื่อมต่ออยู่' };
    }

    const currentIndex = game.players.findIndex((p) => p.id === playerId);
    let nextIndex = (currentIndex + 1) % game.players.length;

    // Skip offline players if any
    while (!game.players[nextIndex].connected && nextIndex !== currentIndex) {
      nextIndex = (nextIndex + 1) % game.players.length;
    }

    // Wrap around to player 0 ➔ Next Round
    if (nextIndex === 0) {
      game.currentRound += 1;
    }

    // Check Game Finished (Round > MaxRounds)
    if (game.currentRound > game.maxRounds) {
      return this.finishGame(game);
    }

    const nextPlayer = game.players[nextIndex];
    game.currentPlayerId = nextPlayer.id;
    game.turnPhase = 'DRAW';

    game.gameLog.push({
      id: `log_${Date.now()}_endturn`,
      message: `${currentPlayer?.name} จบเทิร์น ➔ ส่งต่อให้ ${nextPlayer.name} (รอบที่ ${game.currentRound} / ${game.maxRounds})`,
      timestamp: new Date().toISOString(),
      type: 'SYSTEM',
    });

    game.updatedAt = new Date().toISOString();
    return { success: true, game };
  }

  /**
   * Submit Knowledge Quiz Answer (Server Authoritative Verification)
   */
  public submitKnowledgeAnswer(
    roomCode: string,
    playerId: string,
    questionId: string,
    selectedIndex: number
  ): { success: boolean; error?: string; game?: EngineGameState; result?: any } {
    const code = roomCode.toUpperCase().trim();
    const game = this.games.get(code);

    if (!game || game.status !== 'PLAYING') {
      return { success: false, error: 'เกมยังไม่เริ่มต้น' };
    }

    if (!game.activeQuiz || game.activeQuiz.playerId !== playerId) {
      return { success: false, error: 'ไม่มี Quiz ที่ต้องตอบสำหรับคุณในขณะนี้' };
    }

    const player = game.players.find((p) => p.id === playerId);
    if (!player) return { success: false, error: 'ไม่พบผู้เล่น' };

    const evalResult = evaluateKnowledgeAnswer(questionId, selectedIndex, game.activeQuiz.options);

    if (evalResult.isCorrect) {
      player.score += evalResult.pointsBonus;
      game.gameLog.push({
        id: `log_${Date.now()}_quiz`,
        message: `🎉 ${player.name} ตอบการ์ดความรู้ถูกต้อง! (+${evalResult.pointsBonus} คะแนน) ➔ คะแนนใหม่: ${player.score}`,
        timestamp: new Date().toISOString(),
        type: 'ACTION',
      });
    } else {
      game.gameLog.push({
        id: `log_${Date.now()}_quiz`,
        message: `❌ ${player.name} ตอบการ์ดความรู้ยังไม่ถูกต้อง (+0 คะแนน)`,
        timestamp: new Date().toISOString(),
        type: 'INFO',
      });
    }

    // Attach evaluation output to activeQuiz for post-quiz review display
    game.activeQuiz.submitted = true;
    game.activeQuiz.isCorrect = evalResult.isCorrect;
    game.activeQuiz.correctIndex = evalResult.correctIndex;
    game.activeQuiz.explanation = evalResult.explanation;
    game.updatedAt = new Date().toISOString();

    return {
      success: true,
      game,
      result: {
        isCorrect: evalResult.isCorrect,
        correctIndex: evalResult.correctIndex,
        explanation: evalResult.explanation,
        pointsAwarded: evalResult.pointsBonus,
      },
    };
  }

  /**
   * Dismiss Active Quiz modal
   */
  public dismissActiveQuiz(roomCode: string, playerId: string): { success: boolean; game?: EngineGameState } {
    const code = roomCode.toUpperCase().trim();
    const game = this.games.get(code);

    if (game && game.activeQuiz && game.activeQuiz.playerId === playerId) {
      game.activeQuiz = null;
      game.updatedAt = new Date().toISOString();
      return { success: true, game };
    }

    return { success: false };
  }

  /**
   * Advance Game Turn (Unified Handler for DRAW, NEXT_PHASE, END_TURN)
   */
  public advanceGameTurn(
    roomCode: string,
    playerId: string,
    actionType: 'DRAW' | 'NEXT_PHASE' | 'END_TURN'
  ): { success: boolean; error?: string; game?: EngineGameState } {
    if (actionType === 'DRAW') {
      return this.drawCard(roomCode, playerId);
    } else if (actionType === 'END_TURN') {
      return this.endTurn(roomCode, playerId);
    } else if (actionType === 'NEXT_PHASE') {
      const code = roomCode.toUpperCase().trim();
      const game = this.games.get(code);
      if (!game || game.status !== 'PLAYING') return { success: false, error: 'เกมยังไม่เริ่มต้น' };
      if (game.currentPlayerId !== playerId) return { success: false, error: 'ยังไม่ถึงเทิร์นของคุณ' };

      const phaseOrder: TurnPhase[] = ['DRAW', 'ACTION', 'DISCARD', 'KNOWLEDGE', 'WAITING'];
      const currentIndex = phaseOrder.indexOf(game.turnPhase);
      if (currentIndex >= 0 && currentIndex < phaseOrder.length - 1) {
        game.turnPhase = phaseOrder[currentIndex + 1];
        game.gameLog.push({
          id: `log_${Date.now()}_phase`,
          message: `เปลี่ยนช่วงเป็น ${game.turnPhase}`,
          timestamp: new Date().toISOString(),
          type: 'INFO',
        });
        game.updatedAt = new Date().toISOString();
      }
      return { success: true, game };
    }

    return { success: false, error: 'ไม่พบประเภทแอกชัน' };
  }

  /**
   * Finish Game & Calculate Winner based on Math.abs(score - 100)
   */
  public finishGame(game: EngineGameState): { success: boolean; game: EngineGameState } {
    game.status = 'FINISHED';
    game.turnPhase = 'WAITING';

    // Calculate distanceFrom100 for each player
    const standings: FinalStanding[] = game.players.map((p) => {
      const distance = Math.abs(p.score - 100);
      return {
        playerId: p.id,
        name: p.name,
        score: p.score,
        distanceFrom100: distance,
        rank: 1,
        isWinner: false,
      };
    });

    // Sort by distanceFrom100 ascending (closest to 100 wins)
    standings.sort((a, b) => a.distanceFrom100 - b.distanceFrom100);

    // Assign ranks
    standings.forEach((s, idx) => {
      s.rank = idx + 1;
      if (idx === 0) s.isWinner = true;
    });

    const winner = standings[0];
    game.winnerId = winner?.playerId;
    game.winnerName = winner?.name;
    game.finalStandings = standings;

    game.gameLog.push({
      id: `log_${Date.now()}_finish`,
      message: `🏆 การแข่งขันจบลงแล้ว! ผู้ชนะเลิศคือ ${winner.name} (คะแนน: ${winner.score}, ส่วนต่างจาก 100 คือ ${winner.distanceFrom100})`,
      timestamp: new Date().toISOString(),
      type: 'SYSTEM',
    });
    game.updatedAt = new Date().toISOString();

    return { success: true, game };
  }

  /**
   * Reconnect existing player
   */
  public reconnectPlayer(
    roomCode: string,
    playerId: string,
    newSocketId: string
  ): { success: boolean; game?: EngineGameState; player?: EnginePlayer } {
    const code = roomCode.toUpperCase().trim();
    const game = this.games.get(code);
    if (!game) return { success: false };

    const player = game.players.find((p) => p.id === playerId);
    if (!player) return { success: false };

    player.socketId = newSocketId;
    player.connected = true;
    this.socketToPlayer.set(newSocketId, { roomCode: game.roomCode, playerId });

    game.gameLog.push({
      id: `log_${Date.now()}_reconnect`,
      message: `${player.name} เชื่อมต่อกลับเข้าสู่ห้องแล้ว 🟢`,
      timestamp: new Date().toISOString(),
      type: 'INFO',
    });
    game.updatedAt = new Date().toISOString();

    return { success: true, game, player };
  }

  /**
   * Disconnect player (Soft disconnect)
   */
  public handleDisconnect(
    socketId: string
  ): { roomCode?: string; game?: EngineGameState; isRoomClosed?: boolean } {
    const info = this.socketToPlayer.get(socketId);
    if (!info) return {};

    const { roomCode, playerId } = info;
    this.socketToPlayer.delete(socketId);

    const game = this.games.get(roomCode);
    if (!game) return {};

    const player = game.players.find((p) => p.id === playerId);
    if (!player) return { roomCode, game };

    player.connected = false;

    game.gameLog.push({
      id: `log_${Date.now()}_dc`,
      message: `${player.name} การเชื่อมต่อขัดข้อง (Offline) 🔴`,
      timestamp: new Date().toISOString(),
      type: 'WARNING',
    });

    const hasConnected = game.players.some((p) => p.connected);
    if (!hasConnected) {
      this.games.delete(roomCode);
      return { roomCode, isRoomClosed: true };
    }

    game.updatedAt = new Date().toISOString();
    return { roomCode, game };
  }

  /**
   * Voluntary leave room
   */
  public leaveRoom(
    socketId: string
  ): { roomCode?: string; game?: EngineGameState; isRoomClosed?: boolean } {
    const info = this.socketToPlayer.get(socketId);
    if (!info) return {};

    const { roomCode, playerId } = info;
    this.socketToPlayer.delete(socketId);

    const game = this.games.get(roomCode);
    if (!game) return {};

    const playerIndex = game.players.findIndex((p) => p.id === playerId);
    if (playerIndex === -1) return { roomCode, game };

    const [removedPlayer] = game.players.splice(playerIndex, 1);

    game.gameLog.push({
      id: `log_${Date.now()}_leave`,
      message: `${removedPlayer.name} ออกจากห้องแล้ว`,
      timestamp: new Date().toISOString(),
      type: 'INFO',
    });

    if (removedPlayer.isHost) {
      const nextHost = game.players.find((p) => p.connected);
      if (nextHost) {
        nextHost.isHost = true;
        nextHost.isReady = true;
        game.gameLog.push({
          id: `log_${Date.now()}_hosttransfer`,
          message: `👑 โอนสิทธิ์ Host ให้กับ ${nextHost.name}`,
          timestamp: new Date().toISOString(),
          type: 'SYSTEM',
        });
      } else {
        this.games.delete(roomCode);
        return { roomCode, isRoomClosed: true };
      }
    }

    if (game.players.length === 0) {
      this.games.delete(roomCode);
      return { roomCode, isRoomClosed: true };
    }

    game.updatedAt = new Date().toISOString();
    return { roomCode, game };
  }

  /**
   * Get game state by room code
   */
  public getGame(roomCode: string): EngineGameState | undefined {
    return this.games.get(roomCode.toUpperCase().trim());
  }
}

export const serverGameEngine = new ServerGameEngine();
