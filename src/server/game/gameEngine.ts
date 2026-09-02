import { Card, EngineGameState, EnginePlayer, FinalStanding, LogEntry, TurnPhase } from '@/types/game';
import { createStarterDeck, drawCardFromDeck, shuffleDeck } from './cardDeck';
import { getKnowledgeQuestionPayloadByCard, getRandomKnowledgeQuestionPayload, evaluateKnowledgeAnswer } from './knowledgeStore';
import { prisma } from '@/lib/prisma';

// ==========================================
// High-Performance Database Circuit Breaker
// ==========================================
const dbUrl = process.env.DATABASE_URL || '';
const isLocalhostDb = dbUrl.includes('localhost') || dbUrl.includes('127.0.0.1') || dbUrl === '';
const isCloudEnv =
  process.env.RENDER === 'true' ||
  process.env.RENDER_SERVICE_ID !== undefined ||
  (process.env.NODE_ENV === 'production' && isLocalhostDb);

// On Render Cloud with localhost MySQL: There is no MySQL server running inside Render container.
// Disabling Prisma completely prevents 100% of errors, failed TCP sockets, and runs at full RAM speed!
let isDbReachable: boolean | null = isCloudEnv && isLocalhostDb ? false : null;
let lastDbCheckTime = isCloudEnv && isLocalhostDb ? Infinity : 0;

if (isCloudEnv && isLocalhostDb) {
  console.log('[Server Engine] Cloud environment detected (No local MySQL). Running high-performance In-Memory Engine (0ms latency, zero database errors).');
}

function safeDbExecute(fn: () => Promise<any>, errorContext?: string) {
  // If database is disabled or unreachable, skip immediately in 0.000ms!
  // Do NOT create TCP sockets, do NOT invoke Prisma, do NOT print errors.
  if (isDbReachable === false) {
    if (lastDbCheckTime === Infinity) {
      return;
    }
    if (Date.now() - lastDbCheckTime < 120000) {
      return;
    }
  }

  try {
    fn()
      .then(() => {
        isDbReachable = true;
      })
      .catch((err: any) => {
        const msg = String(err?.message || err);
        if (msg.includes("Can't reach database server") || err?.name === 'PrismaClientInitializationError') {
          isDbReachable = false;
          lastDbCheckTime = Date.now();
        } else {
          console.warn(`[Prisma DB Non-Fatal${errorContext ? ' in ' + errorContext : ''}]:`, msg);
        }
      });
  } catch (err: any) {
    isDbReachable = false;
    lastDbCheckTime = Date.now();
  }
}

class ServerGameEngine {
  private games: Map<string, EngineGameState> = new Map();
  private socketToPlayer: Map<string, { roomCode: string; playerId: string }> = new Map();
  private roomCleanupTimers: Map<string, NodeJS.Timeout> = new Map();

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

    // Persist to MySQL via Prisma (Circuit Breaker protected)
    safeDbExecute(async () => {
      await prisma.room.create({
        data: {
          code: roomCode,
          name: `ห้องของ ${hostName.trim()}`,
          hostId: playerId,
          maxPlayers: 6,
          playerCount: 1,
          status: 'LOBBY',
          players: {
            create: {
              id: playerId,
              socketId,
              name: hostName.trim(),
              status: 'READY',
              health: 100,
              bloodSugar: 100,
              knowledgePoints: 0,
            },
          },
        },
      });
      console.log(`[Prisma DB] Successfully inserted Room ${roomCode} and Host ${hostName.trim()} into MySQL!`);
    }, 'createRoom');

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

    // Persist player to MySQL via Prisma (Circuit Breaker protected)
    safeDbExecute(async () => {
      const dbRoom = await prisma.room.findUnique({ where: { code } });
      if (dbRoom) {
        await prisma.player.create({
          data: {
            id: playerId,
            socketId,
            name: cleanName,
            status: 'IDLE',
            health: 100,
            bloodSugar: 100,
            knowledgePoints: 0,
            roomId: dbRoom.id,
          },
        });
        await prisma.room.update({
          where: { id: dbRoom.id },
          data: { playerCount: game.players.length },
        });
      }
    }, 'joinRoom');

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

    // Create Starter Deck (100 cards)
    const fullDeck = createStarterDeck();

    // Separate non-KNOWLEDGE cards for initial dealing so all 10 question cards remain in the deck to be drawn!
    const nonKnowledgeCards: Card[] = [];
    const questionCards: Card[] = [];

    fullDeck.forEach((card) => {
      if (card.type !== 'KNOWLEDGE') {
        nonKnowledgeCards.push(card);
      } else {
        questionCards.push(card);
      }
    });

    // Deal 4 non-KNOWLEDGE cards to each player
    game.players.forEach((player) => {
      player.score = 100;
      player.health = 100;
      player.bloodSugar = 100;
      player.knowledgePoints = 0;
      player.isReady = true;
      player.hand = nonKnowledgeCards.splice(0, 4); // Deal 4 cards
      player.handCount = player.hand.length;

      console.log(
        `[INITIAL DEAL] Player: ${player.name} Cards: ${player.hand.map((c) => c.id).join(', ')}`
      );
    });

    // Combine remaining action cards with all question cards and shuffle thoroughly
    game.deck = shuffleDeck([...nonKnowledgeCards, ...questionCards]);
    game.deckCount = game.deck.length;
    game.discardPile = [];
    game.usedQuestionIds = [];

    // Run Server-side No Duplicate Card Validation
    this.validateNoDuplicateCards(game);

    // Authoritative State Initialization
    game.status = 'PLAYING';
    game.currentRound = 1;
    game.currentPlayerId = game.players[0].id;
    game.turnPhase = 'DRAW';
    game.hasDrawn = false;
    game.hasPlayedCard = false;

    game.gameLog.push({
      id: `log_${Date.now()}_start`,
      message: `🎮 เริ่มเกมแล้ว! ผู้เล่นทุกคนเริ่มด้วย 100 คะแนน และได้รับการ์ดเริ่มต้นคนละ 4 ใบ (แข่ง ${game.maxRounds} รอบ)`,
      timestamp: new Date().toISOString(),
      type: 'SYSTEM',
    });
    game.updatedAt = new Date().toISOString();

    // Persist Game start to MySQL via Prisma (Circuit Breaker protected)
    safeDbExecute(async () => {
      const dbRoom = await prisma.room.findUnique({ where: { code } });
      if (dbRoom) {
        await prisma.room.update({
          where: { id: dbRoom.id },
          data: { status: 'PLAYING', playerCount: game.players.length },
        });
        await prisma.game.create({
          data: {
            roomId: dbRoom.id,
            status: 'IN_PROGRESS',
            turnNumber: 1,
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
    }, 'startGame');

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
        console.warn(`[CARD VALIDATION WARNING] Duplicate card ID detected in deck: ${card.id}`);
        return false;
      }
      seen.add(card.id);
    }

    for (const player of game.players) {
      for (const card of player.hand) {
        if (seen.has(card.id)) {
          console.warn(
            `[CARD VALIDATION WARNING] Duplicate card ID detected in player ${player.name}'s hand: ${card.id}`
          );
          return false;
        }
        seen.add(card.id);
      }
    }

    for (const card of game.discardPile ?? []) {
      if (seen.has(card.id)) {
        console.warn(`[CARD VALIDATION WARNING] Duplicate card ID detected in discard pile: ${card.id}`);
        return false;
      }
      seen.add(card.id);
    }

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

    if (game.hasDrawn) {
      return { success: false, error: 'คุณได้จั่วการ์ดในเทิร์นนี้ไปแล้ว' };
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
    game.hasDrawn = true;

    // Check if drawn card is KNOWLEDGE (Question card)
    if (drawnCard.type === 'KNOWLEDGE') {
      const qPayload = getKnowledgeQuestionPayloadByCard(drawnCard.id, game.usedQuestionIds || []);
      game.usedQuestionIds = [...(game.usedQuestionIds || []), qPayload.questionId];

      game.activeQuiz = {
        playerId: player.id,
        questionId: qPayload.questionId,
        question: qPayload.question,
        options: qPayload.options,
        pointsBonus: qPayload.pointsBonus,
      };

      // The question card was drawn and is resolved directly into discardPile
      // It will NEVER be in the deck again!
      game.discardPile.push(drawnCard);
      game.hasPlayedCard = true; // Drawing & answering fulfills card action
      game.turnPhase = 'DISCARD';

      game.gameLog.push({
        id: `log_${Date.now()}_draw_quiz`,
        message: `📘 ${player.name} จั่วได้ [${drawnCard.name}] ➔ เปิดคำถามความรู้ทันที! (การ์ดนี้จะไม่กลับเข้ากองอีก)`,
        timestamp: new Date().toISOString(),
        type: 'ACTION',
      });
    } else {
      player.hand.push(drawnCard);
      player.handCount = player.hand.length;

      game.turnPhase = 'ACTION';
      game.gameLog.push({
        id: `log_${Date.now()}_draw`,
        message: `${player.name} จั่วการ์ด 1 ใบ`,
        timestamp: new Date().toISOString(),
        type: 'ACTION',
      });
    }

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

    if (!game.hasDrawn) {
      return { success: false, error: 'คุณต้องจั่วการ์ดก่อน จึงจะสามารถลงการ์ดได้' };
    }

    if (game.hasPlayedCard) {
      return { success: false, error: 'คุณลงการ์ดในเทิร์นนี้เรียบร้อยแล้ว กรุณากดจบเทิร์น' };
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
      const qPayload = getKnowledgeQuestionPayloadByCard(playedCard.id, game.usedQuestionIds || []);
      game.usedQuestionIds = [...(game.usedQuestionIds || []), qPayload.questionId];

      game.activeQuiz = {
        playerId: player.id,
        questionId: qPayload.questionId,
        question: qPayload.question,
        options: qPayload.options,
        pointsBonus: qPayload.pointsBonus,
      };

      game.gameLog.push({
        id: `log_${Date.now()}_play`,
        message: `${player.name} เล่นการ์ดความรู้ [${playedCard.name}] ➔ กำลังตอบคำถามควิซเพื่อรับคะแนน... (การ์ดนี้จะไม่กลับเข้ากองอีก)`,
        timestamp: new Date().toISOString(),
        type: 'ACTION',
      });
    } else {
      // All other cards affect ONLY the active player (Self-only)
      const pointsDelta = playedCard.points;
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
    game.hasPlayedCard = true;

    // Auto advance phase to DISCARD or ALLOW END_TURN
    game.turnPhase = 'DISCARD';
    game.updatedAt = new Date().toISOString();

    // Persist player score and log to MySQL via Prisma (Circuit Breaker protected)
    safeDbExecute(async () => {
      await prisma.player.update({
        where: { id: player.id },
        data: { bloodSugar: player.score },
      });

      const dbRoom = await prisma.room.findUnique({ where: { code } });
      if (dbRoom) {
        const dbGame = await prisma.game.findFirst({ where: { roomId: dbRoom.id }, orderBy: { createdAt: 'desc' } });
        if (dbGame) {
          await prisma.gameLog.create({
            data: {
              gameId: dbGame.id,
              message: `${player.name} เล่นการ์ด [${playedCard.name}] ➔ คะแนนใหม่: ${player.score}`,
              type: 'ACTION',
            },
          });
        }
      }
    }, 'playCard');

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

    if (game.turnPhase === 'DRAW') {
      return { success: false, error: 'คุณต้องจั่วการ์ดก่อน จึงจะสามารถทิ้งการ์ดได้' };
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
    game.hasPlayedCard = true;
    game.turnPhase = 'DISCARD';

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

    if (game.turnPhase === 'DRAW' || !game.hasDrawn) {
      return { success: false, error: 'คุณต้องจั่วการ์ดก่อน จึงจะสามารถจบเทิร์นได้' };
    }

    if (!game.hasPlayedCard) {
      return { success: false, error: 'คุณต้องลงการ์ดอย่างน้อย 1 ใบก่อน จึงจะสามารถจบเทิร์นได้' };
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
    game.hasDrawn = false;
    game.hasPlayedCard = false;

    game.gameLog.push({
      id: `log_${Date.now()}_endturn`,
      message: `${currentPlayer?.name} จบเทิร์น ➔ ส่งต่อให้ ${nextPlayer.name} (รอบที่ ${game.currentRound} / ${game.maxRounds})`,
      timestamp: new Date().toISOString(),
      type: 'SYSTEM',
    });

    game.updatedAt = new Date().toISOString();

    // Persist turn update to MySQL via Prisma (Circuit Breaker protected)
    safeDbExecute(async () => {
      const dbRoom = await prisma.room.findUnique({ where: { code } });
      if (dbRoom) {
        const dbGame = await prisma.game.findFirst({ where: { roomId: dbRoom.id }, orderBy: { createdAt: 'desc' } });
        if (dbGame) {
          await prisma.game.update({
            where: { id: dbGame.id },
            data: {
              currentTurnPlayerId: game.currentPlayerId,
              turnNumber: game.currentRound,
            },
          });
        }
      }
    }, 'endTurn');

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
      player.knowledgePoints = (player.knowledgePoints || 0) + evalResult.pointsBonus;
      game.gameLog.push({
        id: `log_${Date.now()}_quiz`,
        message: `🎉 ${player.name} ตอบการ์ดความรู้ถูกต้อง! (+${evalResult.pointsBonus} คะแนน) ➔ คะแนนใหม่: ${player.score} (โบนัสสะสม: ${player.knowledgePoints} แต้ม)`,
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

    // Persist player score to MySQL via Prisma
    try {
      prisma.player.update({
        where: { id: player.id },
        data: { bloodSugar: player.score, knowledgePoints: player.knowledgePoints },
      }).catch(() => {});
    } catch (dbErr) {
      console.error('[Prisma DB Error] in submitKnowledgeAnswer:', dbErr);
    }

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
        knowledgePoints: p.knowledgePoints || 0,
        distanceFrom100: distance,
        rank: 1,
        isWinner: false,
      };
    });

    // Sort by distanceFrom100 ascending (closest to 100 wins)
    // If distance is equal, keep same scores together
    standings.sort((a, b) => {
      if (a.distanceFrom100 !== b.distanceFrom100) {
        return a.distanceFrom100 - b.distanceFrom100;
      }
      return b.score - a.score;
    });

    // Assign ranks: players with equal distance/score share the exact same rank!
    let currentRank = 1;
    standings.forEach((s, idx) => {
      if (idx === 0) {
        s.rank = 1;
      } else {
        const prev = standings[idx - 1];
        if (s.distanceFrom100 === prev.distanceFrom100) {
          s.rank = prev.rank;
        } else {
          currentRank++;
          s.rank = currentRank;
        }
      }
      if (s.rank === 1) {
        s.isWinner = true;
      }
    });

    const winners = standings.filter((s) => s.rank === 1);
    game.winnerId = winners.map((w) => w.playerId).join(', ');
    game.winnerName = winners.map((w) => w.name).join(', ');
    game.finalStandings = standings;

    const winnerMsg = winners.length > 1
      ? `🏆 การแข่งขันจบลงแล้ว! มีผู้ชนะเลิศร่วมกัน ${winners.length} คน คือ ${winners.map((w) => w.name).join(' และ ')} (คะแนน: ${winners[0].score}, ส่วนต่างจาก 100 คือ ${winners[0].distanceFrom100})`
      : `🏆 การแข่งขันจบลงแล้ว! ผู้ชนะเลิศคือ ${winners[0].name} (คะแนน: ${winners[0].score}, ส่วนต่างจาก 100 คือ ${winners[0].distanceFrom100})`;

    game.gameLog.push({
      id: `log_${Date.now()}_finish`,
      message: winnerMsg,
      timestamp: new Date().toISOString(),
      type: 'SYSTEM',
    });
    game.updatedAt = new Date().toISOString();

    // Persist finish state and all players' final scores & knowledgePoints to MySQL via Prisma (Circuit Breaker protected)
    safeDbExecute(async () => {
      const code = game.roomCode;
      const dbRoom = await prisma.room.findUnique({ where: { code } });
      if (dbRoom) {
        await prisma.room.update({
          where: { id: dbRoom.id },
          data: { status: 'FINISHED' },
        });

        const dbGame = await prisma.game.findFirst({ where: { roomId: dbRoom.id }, orderBy: { createdAt: 'desc' } });
        if (dbGame) {
          await prisma.game.update({
            where: { id: dbGame.id },
            data: { status: 'ENDED' },
          });
        }
      }

      for (const p of game.players) {
        await prisma.player.update({
          where: { id: p.id },
          data: {
            bloodSugar: p.score,
            knowledgePoints: p.knowledgePoints || 0,
          },
        });
      }
    }, 'finishGame');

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

    // Clear grace period cleanup timer if active
    if (this.roomCleanupTimers.has(code)) {
      console.log(`[Game Engine] Player reconnected to room ${code}. Cancelling room cleanup timer.`);
      clearTimeout(this.roomCleanupTimers.get(code)!);
      this.roomCleanupTimers.delete(code);
    }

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

    const hasConnected = game.players.some((p) => p.connected && !p.isBot);
    if (!hasConnected) {
      // Set a 2-minute grace period before cleaning up the room so players can reconnect
      if (!this.roomCleanupTimers.has(roomCode)) {
        console.log(`[Game Engine] All human players offline in room ${roomCode}. Starting 120s grace period...`);
        const timer = setTimeout(() => {
          this.roomCleanupTimers.delete(roomCode);
          const currentGame = this.games.get(roomCode);
          if (currentGame && !currentGame.players.some((p) => p.connected && !p.isBot)) {
            console.log(`[Game Engine] Grace period expired. Closing room ${roomCode}.`);
            this.games.delete(roomCode);
            safeDbExecute(async () => {
              const dbRoom = await prisma.room.findUnique({ where: { code: roomCode } });
              if (dbRoom) {
                await prisma.room.update({ where: { id: dbRoom.id }, data: { status: 'FINISHED', playerCount: 0 } });
                await prisma.game.updateMany({ where: { roomId: dbRoom.id, status: 'IN_PROGRESS' }, data: { status: 'ENDED' } });
              }
            }, 'cleanupRoom');
          }
        }, 120000);
        this.roomCleanupTimers.set(roomCode, timer);
      }
      return { roomCode, game, isRoomClosed: false };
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
      const nextHost = game.players.find((p) => p.connected && !p.isBot);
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
        if (this.roomCleanupTimers.has(roomCode)) {
          clearTimeout(this.roomCleanupTimers.get(roomCode)!);
          this.roomCleanupTimers.delete(roomCode);
        }
        this.games.delete(roomCode);
        try {
          prisma.room.findUnique({ where: { code: roomCode } }).then((dbRoom) => {
            if (dbRoom) {
              prisma.room.update({ where: { id: dbRoom.id }, data: { status: 'FINISHED', playerCount: 0 } }).catch(() => {});
              prisma.game.updateMany({ where: { roomId: dbRoom.id, status: 'IN_PROGRESS' }, data: { status: 'ENDED' } }).catch(() => {});
            }
          }).catch(() => {});
        } catch (dbErr) {}
        return { roomCode, isRoomClosed: true };
      }
    }

    const hasHumanLeft = game.players.some((p) => !p.isBot);
    if (!hasHumanLeft || game.players.length === 0) {
      if (this.roomCleanupTimers.has(roomCode)) {
        clearTimeout(this.roomCleanupTimers.get(roomCode)!);
        this.roomCleanupTimers.delete(roomCode);
      }
      this.games.delete(roomCode);
      try {
        prisma.room.findUnique({ where: { code: roomCode } }).then((dbRoom) => {
          if (dbRoom) {
            prisma.room.update({ where: { id: dbRoom.id }, data: { status: 'FINISHED', playerCount: 0 } }).catch(() => {});
            prisma.game.updateMany({ where: { roomId: dbRoom.id, status: 'IN_PROGRESS' }, data: { status: 'ENDED' } }).catch(() => {});
          }
        }).catch(() => {});
      } catch (dbErr) {}
      return { roomCode, isRoomClosed: true };
    }

    game.updatedAt = new Date().toISOString();
    return { roomCode, game };
  }

  /**
   * Add Bot to Room (Host only, min 3, max 6)
   */
  public async addBot(
    roomCode: string,
    hostPlayerId?: string
  ): Promise<{ success: boolean; error?: string; game?: EngineGameState; bot?: EnginePlayer }> {
    const code = roomCode.toUpperCase().trim();
    const game = this.games.get(code);
    if (!game) return { success: false, error: 'ไม่พบห้องนี้' };

    if (hostPlayerId) {
      const host = game.players.find((p) => p.id === hostPlayerId);
      if (!host || !host.isHost) {
        return { success: false, error: 'เฉพาะ Host เท่านั้นที่สามารถเพิ่ม Bot ได้' };
      }
    }

    if (game.status !== 'LOBBY') {
      return { success: false, error: 'ไม่สามารถเพิ่ม Bot ในขณะที่เกมเริ่มไปแล้วได้' };
    }

    if (game.players.length >= 6) {
      return { success: false, error: 'ห้องเต็มแล้ว (สูงสุด 6 คน)' };
    }

    const BOT_NAMES = [
      'บอทน้องหมอ 🤖',
      'บอทน้องพยาบาล 💉',
      'บอทนักโภชนาการ 🥗',
      'บอทเทรนเนอร์ 🏃',
      'บอทเภสัชกร 💊',
      'บอทผู้ดูแลสุขภาพ 🩺',
    ];

    const existingNames = new Set(game.players.map((p) => p.name));
    const availableName = BOT_NAMES.find((n) => !existingNames.has(n)) || `บอท AI ${game.players.length + 1} 🤖`;

    const botId = `bot_${Date.now().toString(36)}_${Math.random().toString(36).substr(2, 4)}`;
    const botPlayer: EnginePlayer = {
      id: botId,
      socketId: `bot_sock_${botId}`,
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

    game.players.push(botPlayer);
    game.gameLog.push({
      id: `log_${Date.now()}_botadd`,
      message: `🤖 เพิ่ม ${availableName} เข้าห้องแล้ว (พร้อมเล่น)`,
      timestamp: new Date().toISOString(),
      type: 'INFO',
    });
    game.updatedAt = new Date().toISOString();

    // Persist bot to MySQL via Prisma (Circuit Breaker protected)
    safeDbExecute(async () => {
      const dbRoom = await prisma.room.findUnique({ where: { code } });
      if (dbRoom) {
        await prisma.player.create({
          data: {
            id: botPlayer.id,
            name: availableName,
            status: 'READY',
            health: 100,
            bloodSugar: 100,
            knowledgePoints: 0,
            roomId: dbRoom.id,
          },
        });
        await prisma.room.update({
          where: { id: dbRoom.id },
          data: { playerCount: game.players.length },
        });
      }
    }, 'addBot');

    return { success: true, game, bot: botPlayer };
  }

  /**
   * Execute Bot AI Turn with natural human-like delays
   */
  public async executeBotTurn(
    roomCode: string,
    botPlayerId: string,
    broadcastFn: (game: EngineGameState) => void
  ): Promise<void> {
    const code = roomCode.toUpperCase().trim();
    const game = this.games.get(code);
    if (!game || game.status !== 'PLAYING' || game.currentPlayerId !== botPlayerId) {
      return;
    }

    const bot = game.players.find((p) => p.id === botPlayerId);
    if (!bot || !bot.isBot) return;

    try {
      // Step 1: Human-like pause before drawing card (1000ms - comfortable pacing)
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const gameCheck1 = this.games.get(code);
      if (!gameCheck1 || gameCheck1.status !== 'PLAYING' || gameCheck1.currentPlayerId !== botPlayerId) return;

      // Step 2: Draw Card if not already drawn
      if (!gameCheck1.hasDrawn) {
        const drawResult = this.advanceGameTurn(code, botPlayerId, 'DRAW');
        if (drawResult.success && drawResult.game) {
          broadcastFn(drawResult.game);
        }
      }

      // Step 3: Human-like decision delay looking at hand cards before playing (1400ms)
      await new Promise((resolve) => setTimeout(resolve, 1400));

      const gameCheck2 = this.games.get(code);
      if (!gameCheck2 || gameCheck2.status !== 'PLAYING' || gameCheck2.currentPlayerId !== botPlayerId) return;

      const botAfterDraw = gameCheck2.players.find((p) => p.id === botPlayerId);
      if (!botAfterDraw || !botAfterDraw.hand || botAfterDraw.hand.length === 0) return;

      // Step 4: Choose best card to play if bot hasn't played/resolved a card yet
      if (!gameCheck2.hasPlayedCard) {
        let bestCard = botAfterDraw.hand[0];
        let bestDiff = 999;

        const knowledgeCard = botAfterDraw.hand.find((c) => c.type === 'KNOWLEDGE');
        if (knowledgeCard) {
          bestCard = knowledgeCard;
        } else {
          for (const card of botAfterDraw.hand) {
            const newScore = botAfterDraw.score + (card.points || 0);
            const diff = Math.abs(newScore - 100);
            if (diff < bestDiff) {
              bestDiff = diff;
              bestCard = card;
            }
          }
        }

        // Find an opponent target if needed
        const otherPlayers = gameCheck2.players.filter((p) => p.id !== botPlayerId);
        const targetOpponentId = otherPlayers.length > 0 ? otherPlayers[0].id : undefined;

        // Play the chosen card
        const playResult = this.playCard(code, botPlayerId, bestCard.id, targetOpponentId);
        if (playResult.success && playResult.game) {
          broadcastFn(playResult.game);
        }
      }

      // If Quiz is triggered for the bot, answer it thoughtfully after 1200ms
      const gameCheckQuiz = this.games.get(code);
      if (gameCheckQuiz && gameCheckQuiz.activeQuiz && gameCheckQuiz.activeQuiz.playerId === botPlayerId) {
        await new Promise((resolve) => setTimeout(resolve, 1200));

        const q = gameCheckQuiz.activeQuiz;
        // 80% accuracy for bot knowledge
        const chosenIndex =
          Math.random() < 0.8 && q.correctIndex !== undefined
            ? q.correctIndex
            : Math.floor(Math.random() * 4);

        const ansResult = this.submitKnowledgeAnswer(code, botPlayerId, q.questionId, chosenIndex);
        if (ansResult.success && ansResult.game) {
          broadcastFn(ansResult.game);
        }

        // Wait 800ms then dismiss quiz modal
        await new Promise((resolve) => setTimeout(resolve, 800));
        const dismissResult = this.dismissActiveQuiz(code, botPlayerId);
        if (dismissResult.success && dismissResult.game) {
          broadcastFn(dismissResult.game);
        }
      }

      // Step 5: Comfortable pause so other players can read the played card before turn ends (1000ms)
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const gameCheck3 = this.games.get(code);
      if (!gameCheck3 || gameCheck3.status !== 'PLAYING' || gameCheck3.currentPlayerId !== botPlayerId) return;

      // Step 6: End Bot Turn
      const endResult = this.advanceGameTurn(code, botPlayerId, 'END_TURN');
      if (endResult.success && endResult.game) {
        broadcastFn(endResult.game);

        // Check if next player is also a bot
        const nextPlayer = endResult.game.players.find((p) => p.id === endResult.game?.currentPlayerId);
        if (nextPlayer && nextPlayer.isBot && endResult.game.status === 'PLAYING') {
          // Trigger next bot's turn
          this.executeBotTurn(code, nextPlayer.id, broadcastFn);
        }
      }
    } catch (err) {
      console.error(`[Bot AI Error] Room ${code} Bot ${botPlayerId}:`, err);
    }
  }

  /**
   * Get game state by room code
   */
  public getGame(roomCode: string): EngineGameState | undefined {
    return this.games.get(roomCode.toUpperCase().trim());
  }
}

export const serverGameEngine = new ServerGameEngine();
