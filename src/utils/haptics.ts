export type HapticKind = 'light' | 'medium' | 'heavy' | 'success' | 'tick';

const VIBRATION_PATTERNS: Record<HapticKind, number[]> = {
  light: [6],
  medium: [14],
  heavy: [22],
  success: [8, 30, 12],
  tick: [3],
};

let lastTickAt = 0;
let tactileSoundEnabled = false;
let audioCtx: AudioContext | null = null;
let iosSwitchLabel: HTMLLabelElement | null = null;

/**
 * Создаёт скрытый безопасный триггер `<input type="checkbox" switch />`
 * для нативного Taptic Engine в iOS Safari 17.4+ / 18+ без прокрутки и фокуса.
 */
function ensureIosHapticSwitch(): HTMLLabelElement | null {
  if (typeof document === 'undefined') return null;
  if (iosSwitchLabel && document.body.contains(iosSwitchLabel)) {
    return iosSwitchLabel;
  }

  const wrapper = document.createElement('div');
  wrapper.setAttribute('aria-hidden', 'true');
  wrapper.style.position = 'fixed';
  wrapper.style.top = '0';
  wrapper.style.left = '0';
  wrapper.style.width = '1px';
  wrapper.style.height = '1px';
  wrapper.style.opacity = '0';
  wrapper.style.pointerEvents = 'none';
  wrapper.style.overflow = 'hidden';
  wrapper.style.zIndex = '-1';

  const input = document.createElement('input');
  input.type = 'checkbox';
  input.id = 'solace-ios-taptic-switch';
  input.setAttribute('switch', '');
  input.tabIndex = -1;

  const label = document.createElement('label');
  label.htmlFor = input.id;
  label.tabIndex = -1;

  wrapper.appendChild(input);
  wrapper.appendChild(label);
  document.body.appendChild(wrapper);
  iosSwitchLabel = label;
  return label;
}

function isLikelyIosTouch(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  return /iP(hone|ad|od)/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

/**
 * Синтезирует сверхкороткий благородный низкочастотный механический микро-импульс
 * через Web Audio API (как колёсико швейцарских часов).
 */
function playTactileMicroSound(kind: HapticKind): void {
  if (!tactileSoundEnabled || typeof window === 'undefined') return;
  try {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return;

    if (!audioCtx) {
      audioCtx = new AudioContextCtor();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const playPulse = (offsetSec: number, freq: number, gainPeak: number, durationSec: number) => {
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + offsetSec);
      osc.frequency.exponentialRampToValueAtTime(Math.max(48, freq * 0.45), now + offsetSec + durationSec);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(620, now + offsetSec);

      gain.gain.setValueAtTime(0.0001, now + offsetSec);
      gain.gain.linearRampToValueAtTime(gainPeak, now + offsetSec + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offsetSec + durationSec);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now + offsetSec);
      osc.stop(now + offsetSec + durationSec + 0.005);
    };

    switch (kind) {
      case 'tick':
        playPulse(0, 195, 0.035, 0.018);
        break;
      case 'light':
        playPulse(0, 170, 0.045, 0.024);
        break;
      case 'medium':
        playPulse(0, 145, 0.06, 0.032);
        break;
      case 'heavy':
        playPulse(0, 118, 0.075, 0.042);
        break;
      case 'success':
        playPulse(0, 165, 0.055, 0.026);
        playPulse(0.048, 230, 0.05, 0.036);
        break;
    }
  } catch {
    // Graceful no-op if audio is blocked by browser policy
  }
}

export function setTactileSoundEnabled(enabled: boolean): void {
  tactileSoundEnabled = enabled;
  if (enabled) {
    playTactileMicroSound('light');
  }
}

export function isTactileSoundEnabled(): boolean {
  return tactileSoundEnabled;
}

export function triggerHaptic(kind: HapticKind = 'light'): void {
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (kind === 'tick') {
    if (now - lastTickAt < 45) return;
    lastTickAt = now;
  }

  // 1. Standard Vibration API (Android / supported mobile browsers)
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(VIBRATION_PATTERNS[kind]);
    }
  } catch {
    // ignore unsupported environments
  }

  // 2. iOS Safari 17.4+ / 18+ Taptic Engine via native switch checkbox
  if (isLikelyIosTouch()) {
    try {
      const label = ensureIosHapticSwitch();
      label?.click();
    } catch {
      // ignore
    }
  }

  // 3. Optional subtle tactile sound
  playTactileMicroSound(kind);
}
