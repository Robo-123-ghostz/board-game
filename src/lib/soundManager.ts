'use client';

// ----------------------------------------------------
// STEP 7 — Web Audio Synthesizer Sound Manager
// Generates clean, zero-dependency audio feedback without external mp3s
// ----------------------------------------------------

export type SoundEffect =
  | 'card_draw'
  | 'card_discard'
  | 'score_up'
  | 'score_down'
  | 'correct'
  | 'wrong'
  | 'game_start'
  | 'round_start'
  | 'game_end'
  | 'winner';

class SoundManager {
  private audioCtx: AudioContext | null = null;
  private isMuted: boolean = false;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const stored = window.localStorage.getItem('diabetes_game_sound_muted');
        this.isMuted = stored ? JSON.parse(stored) : false;
      } catch (e) {}
    }
  }

  private initAudioContext() {
    if (typeof window === 'undefined') return;
    if (!this.audioCtx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.audioCtx = new AudioCtx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('diabetes_game_sound_muted', JSON.stringify(this.isMuted));
      } catch (e) {}
    }
    return this.isMuted;
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public play(sound: SoundEffect) {
    if (this.isMuted || typeof window === 'undefined') return;
    this.initAudioContext();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;

      switch (sound) {
        case 'card_draw': {
          // Soft card pop / slide sound
          const osc = this.audioCtx.createOscillator();
          const gain = this.audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(300, now);
          osc.frequency.exponentialRampToValueAtTime(600, now + 0.08);
          gain.gain.setValueAtTime(0.2, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
          osc.connect(gain);
          gain.connect(this.audioCtx.destination);
          osc.start(now);
          osc.stop(now + 0.08);
          break;
        }

        case 'card_discard': {
          // Soft low swoosh
          const osc = this.audioCtx.createOscillator();
          const gain = this.audioCtx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(400, now);
          osc.frequency.exponentialRampToValueAtTime(150, now + 0.1);
          gain.gain.setValueAtTime(0.15, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
          osc.connect(gain);
          gain.connect(this.audioCtx.destination);
          osc.start(now);
          osc.stop(now + 0.1);
          break;
        }

        case 'score_up': {
          // Ascending two-tone chime
          [523.25, 659.25, 783.99].forEach((freq, idx) => {
            if (!this.audioCtx) return;
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();
            const start = now + idx * 0.06;
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.15, start);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.12);
            osc.connect(gain);
            gain.connect(this.audioCtx.destination);
            osc.start(start);
            osc.stop(start + 0.12);
          });
          break;
        }

        case 'score_down': {
          // Descending two-tone chime
          [400, 300, 220].forEach((freq, idx) => {
            if (!this.audioCtx) return;
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();
            const start = now + idx * 0.06;
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.12, start);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.12);
            osc.connect(gain);
            gain.connect(this.audioCtx.destination);
            osc.start(start);
            osc.stop(start + 0.12);
          });
          break;
        }

        case 'correct': {
          // Bright victory fanfare chime
          [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
            if (!this.audioCtx) return;
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();
            const start = now + idx * 0.08;
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.2, start);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
            osc.connect(gain);
            gain.connect(this.audioCtx.destination);
            osc.start(start);
            osc.stop(start + 0.2);
          });
          break;
        }

        case 'wrong': {
          // Low error buzz
          [200, 180].forEach((freq, idx) => {
            if (!this.audioCtx) return;
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();
            const start = now + idx * 0.1;
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.15, start);
            gain.gain.exponentialRampToValueAtTime(0.01, start + 0.15);
            osc.connect(gain);
            gain.connect(this.audioCtx.destination);
            osc.start(start);
            osc.stop(start + 0.15);
          });
          break;
        }

        case 'game_start':
        case 'round_start': {
          // Bell chime
          [440, 880].forEach((freq, idx) => {
            if (!this.audioCtx) return;
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();
            const start = now + idx * 0.1;
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.25, start);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.3);
            osc.connect(gain);
            gain.connect(this.audioCtx.destination);
            osc.start(start);
            osc.stop(start + 0.3);
          });
          break;
        }

        case 'game_end':
        case 'winner': {
          // Grand fanfare
          [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, idx) => {
            if (!this.audioCtx) return;
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();
            const start = now + idx * 0.12;
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.3, start);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.4);
            osc.connect(gain);
            gain.connect(this.audioCtx.destination);
            osc.start(start);
            osc.stop(start + 0.4);
          });
          break;
        }
      }
    } catch (e) {
      console.warn('[SoundManager] Audio playback error:', e);
    }
  }
}

export const soundManager = new SoundManager();
