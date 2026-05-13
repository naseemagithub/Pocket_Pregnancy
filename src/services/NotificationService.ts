/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export class NotificationService {
  private static audioCtx: AudioContext | null = null;

  private static initAudio() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  static playSound(type: 'default' | 'gentle' | 'chime' | 'pulse') {
    this.initAudio();
    if (!this.audioCtx) return;

    const oscillator = this.audioCtx.createOscillator();
    const gainNode = this.audioCtx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioCtx.destination);

    const now = this.audioCtx.currentTime;

    switch (type) {
      case 'default':
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(440, now);
        oscillator.frequency.exponentialRampToValueAtTime(880, now + 0.1);
        gainNode.gain.setValueAtTime(0.1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        oscillator.start(now);
        oscillator.stop(now + 0.3);
        break;
      case 'gentle':
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(330, now);
        oscillator.frequency.linearRampToValueAtTime(440, now + 0.5);
        gainNode.gain.setValueAtTime(0.05, now);
        gainNode.gain.linearRampToValueAtTime(0.001, now + 1.0);
        oscillator.start(now);
        oscillator.stop(now + 1.0);
        break;
      case 'chime':
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(880, now);
        gainNode.gain.setValueAtTime(0.1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        oscillator.start(now);
        oscillator.stop(now + 0.5);
        break;
      case 'pulse':
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(220, now);
        gainNode.gain.setValueAtTime(0.05, now);
        gainNode.gain.setValueAtTime(0, now + 0.1);
        gainNode.gain.setValueAtTime(0.05, now + 0.2);
        gainNode.gain.setValueAtTime(0, now + 0.3);
        oscillator.start(now);
        oscillator.stop(now + 0.4);
        break;
    }
  }
}
