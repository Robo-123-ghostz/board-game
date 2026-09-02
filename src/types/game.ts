// ----------------------------------------------------
// Core Game Enums & Union Types
// ----------------------------------------------------

export type CardType =
  | 'FOOD'
  | 'ACTIVITY'
  | 'MEDICINE'
  | 'KNOWLEDGE'
  | 'EVENT'
  | 'COMPLICATION';

export type RoomStatus = 'LOBBY' | 'WAITING' | 'PLAYING' | 'FINISHED';

export type GameStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'PAUSED' | 'ENDED';

export type PlayerStatus = 'OFFLINE' | 'IDLE' | 'READY' | 'PLAYING' | 'DISCONNECTED';

export type TurnPhase = 'DRAW' | 'ACTION' | 'DISCARD' | 'KNOWLEDGE' | 'WAITING';

// ----------------------------------------------------
// Log & Card Interfaces
// ----------------------------------------------------

export interface LogEntry {
  id: string;
  message: string;
  timestamp: string;
  type: 'INFO' | 'ACTION' | 'WARNING' | 'SYSTEM';
}

export interface CardEffect {
  target: 'SELF' | 'OTHER' | 'ALL';
  pointsDelta?: number;
  knowledgeDelta?: number;
  healthDelta?: number;
}

export interface Card {
  id: string;
  type: CardType;
  name: string;
  description: string;
  points: number; // Blood Sugar / Score Delta (+ or -)
  image?: string;
  effect?: CardEffect;
  value?: number;
  bloodSugarImpact?: number;
  healthImpact?: number;
  knowledgeImpact?: number;
  targetType?: 'SELF' | 'OTHER' | 'ALL';
  icon?: string;
}

export interface FinalStanding {
  playerId: string;
  name: string;
  score: number;
  knowledgePoints: number;
  distanceFrom100: number;
  rank: number;
  isWinner: boolean;
}

// ----------------------------------------------------
// Authoritative Engine Interfaces (STEP 4)
// ----------------------------------------------------

export interface EnginePlayer {
  id: string;
  socketId: string;
  name: string;
  score: number; // Starts at 100
  health: number;
  bloodSugar: number;
  knowledgePoints: number;
  isHost: boolean;
  isReady: boolean;
  isBot?: boolean;
  connected: boolean;
  hand: Card[];
  handCount: number;
  joinedAt: string;
}

export interface ActiveQuizState {
  playerId: string;
  questionId: string;
  question: string;
  options: [string, string, string, string];
  pointsBonus: number;
  submitted?: boolean;
  isCorrect?: boolean;
  correctIndex?: number;
  explanation?: string;
}

export interface EngineGameState {
  roomCode: string;
  status: 'LOBBY' | 'PLAYING' | 'FINISHED';
  players: EnginePlayer[];
  currentPlayerId: string | null;
  currentRound: number;
  maxRounds: number; // 7, 8, 9, 10 (Default 10)
  deck: Card[];
  deckCount: number;
  discardPile: Card[];
  turnPhase: TurnPhase;
  hasDrawn?: boolean;
  hasPlayedCard?: boolean;
  gameLog: LogEntry[];
  activeQuiz?: ActiveQuizState | null;
  usedQuestionIds?: string[];
  winnerId?: string;
  winnerName?: string;
  finalStandings?: FinalStanding[];
  updatedAt: string;
}

// Legacy aliases for compatibility
export type LobbyPlayer = EnginePlayer;
export interface LobbyRoom {
  code: string;
  name: string;
  maxPlayers: number;
  minPlayers: number;
  status: 'LOBBY' | 'PLAYING' | 'FINISHED';
  hostId: string;
  players: EnginePlayer[];
  createdAt: string;
}

export interface Player {
  id: string;
  socketId?: string;
  name: string;
  avatarUrl?: string;
  status: PlayerStatus;
  health: number;
  bloodSugar: number;
  knowledgePoints: number;
  handCards: Card[];
  roomId?: string;
  isHost: boolean;
  isBot?: boolean;
  joinedAt: Date | string;
}

export interface Room {
  id: string;
  code: string;
  name: string;
  maxPlayers: number;
  status: RoomStatus;
  hostId: string;
  players: Player[];
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface GameLog {
  id: string;
  gameId: string;
  message: string;
  type: string;
  payload?: Record<string, unknown>;
  createdAt: Date | string;
}

export interface Game {
  id: string;
  roomId: string;
  status: GameStatus;
  currentTurnPlayerId?: string;
  turnNumber: number;
  drawPileCount: number;
  discardPile: Card[];
  logs: GameLog[];
  createdAt: Date | string;
}

export interface GameState {
  room: Room;
  game?: Game;
  currentPlayer?: Player;
  players: Player[];
  logs: GameLog[];
}
