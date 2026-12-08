import { LanguageCode } from '../types';

const TTS_LOCALE_MAP: Record<LanguageCode, string> = {
  en: 'en-US',
  ar: 'ar-SA',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
  pt: 'pt-BR',
  ru: 'ru-RU',
  zh: 'zh-CN',
  ja: 'ja-JP',
  hi: 'hi-IN',
  bn: 'bn-BD',
  ur: 'ur-PK',
};

// Free local Web Audio API Sound Effects + Startup Musical Intro + Built-in Speech Synthesis
// Zero microphone permissions or external speech-recognition services.
class SoundEngine {
  private ctx: AudioContext | null = null;
  private voiceVolume = 1.0;
  private sfxVolume = 0.75;
  private ambientVolume = 0.25;
  private ambientGain: GainNode | null = null;
  private ambientOscs: OscillatorNode[] = [];
  private ambientActive = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setVolumes(voice: number, sfx: number, ambient: number) {
    this.voiceVolume = Math.max(0, Math.min(1, voice));
    this.sfxVolume = Math.max(0, Math.min(1, sfx));
    this.ambientVolume = Math.max(0, Math.min(1, ambient));
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(this.ambientVolume * 0.04, this.ctx.currentTime, 0.2);
    }
    if (this.ambientVolume <= 0.01 && this.ambientActive) {
      this.stopAmbient();
    }
  }

  public getVoiceVolume() {
    return this.voiceVolume;
  }

  public toggleAmbient(enable: boolean) {
    if (enable && this.ambientVolume > 0.01) {
      this.startAmbient();
    } else {
      this.stopAmbient();
    }
  }

  public isAmbientRunning(): boolean {
    return this.ambientActive;
  }

  private startAmbient() {
    if (this.ambientActive) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const master = ctx.createGain();
      master.gain.value = this.ambientVolume * 0.04;
      master.connect(ctx.destination);
      const freqs = [174.61, 261.63, 329.63];
      this.ambientOscs = freqs.map((f, idx) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 480;
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        osc.connect(filter);
        filter.connect(master);
        osc.start();
        return osc;
      });
      this.ambientGain = master;
      this.ambientActive = true;
    } catch {
      this.ambientActive = false;
    }
  }

  private stopAmbient() {
    this.ambientOscs.forEach((o) => {
      try {
        o.stop();
        o.disconnect();
      } catch {
        // ignore
      }
    });
    this.ambientOscs = [];
    this.ambientGain?.disconnect();
    this.ambientGain = null;
    this.ambientActive = false;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    delay = 0,
    gainScale = 0.2
  ) {
    if (this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    const vol = this.sfxVolume * gainScale;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  /** Warm, uplifting ~2.1s musical startup intro chime */
  public startupIntro(enabled = true) {
    if (!enabled || this.sfxVolume <= 0.01) return;
    this.playTone(196.0, 2.2, 'sine', 0.0, 0.12);
    const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((freq, idx) => {
      this.playTone(freq, 0.72, idx % 2 === 0 ? 'sine' : 'triangle', 0.18 + idx * 0.22, 0.16);
    });
  }

  public tap() {
    this.playTone(540, 0.055, 'sine', 0, 0.11);
  }

  public select() {
    this.playTone(680, 0.075, 'triangle', 0, 0.14);
  }

  public openQuiz() {
    this.playTone(440, 0.09, 'triangle', 0, 0.16);
    this.playTone(660, 0.14, 'sine', 0.06, 0.18);
  }

  public orbActivate() {
    this.playTone(587.33, 0.1, 'sine', 0, 0.14);
    this.playTone(880, 0.16, 'triangle', 0.07, 0.18);
  }

  public orbDeactivate() {
    this.playTone(783.99, 0.09, 'sine', 0, 0.12);
    this.playTone(493.88, 0.14, 'sine', 0.06, 0.1);
  }

  public celebrate() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(f, 0.24, 'triangle', i * 0.07, 0.22);
    });
  }

  public wrong() {
    this.playTone(310, 0.12, 'triangle', 0, 0.11);
    this.playTone(233.08, 0.2, 'sine', 0.09, 0.1);
  }

  public xp() {
    this.playTone(880, 0.11, 'sine', 0, 0.16);
    this.playTone(1174.66, 0.17, 'sine', 0.06, 0.18);
  }

  public levelUp() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      this.playTone(f, 0.22, 'triangle', i * 0.065, 0.22);
    });
  }

  public sentenceDone() {
    this.playTone(659.25, 0.12, 'sine', 0, 0.18);
    this.playTone(783.99, 0.14, 'sine', 0.08, 0.2);
    this.playTone(1046.5, 0.25, 'triangle', 0.16, 0.22);
  }

  public transition() {
    this.playTone(440, 0.08, 'sine', 0, 0.1);
    this.playTone(659.25, 0.12, 'sine', 0.04, 0.12);
  }

  public milestone() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => {
      this.playTone(f, 0.3, 'triangle', i * 0.075, 0.24);
    });
  }

  public badge() {
    [587.33, 739.99, 880, 1174.66].forEach((f, i) => {
      this.playTone(f, 0.26, 'sine', i * 0.08, 0.24);
    });
  }
}

export const soundEngine = new SoundEngine();

let activeSpeechToken = 0;
let activeWatchdogTimer: ReturnType<typeof setInterval> | null = null;
let activeAndroidPulseTimer: ReturnType<typeof setInterval> | null = null;

interface AndroidTTSBridge {
  speak: (text: string, locale: string, rate: number, volume: number) => void;
  stop: () => void;
  isLanguageAvailable?: (locale: string) => boolean;
}

declare global {
  interface Window {
    AndroidTTS?: AndroidTTSBridge;
    __onAndroidTtsStart?: (token: number) => void;
    __onAndroidTtsEnd?: (token: number) => void;
  }
}

function clearWatchdog() {
  if (activeWatchdogTimer) {
    clearInterval(activeWatchdogTimer);
    activeWatchdogTimer = null;
  }
  if (activeAndroidPulseTimer) {
    clearInterval(activeAndroidPulseTimer);
    activeAndroidPulseTimer = null;
  }
}

export function stopAllSpeech() {
  activeSpeechToken += 1;
  clearWatchdog();
  if (typeof window !== 'undefined' && window.AndroidTTS) {
    try {
      window.AndroidTTS.stop();
    } catch {
      // ignore
    }
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function isLanguageVoiceAvailable(langCode: LanguageCode | 'en'): boolean {
  if (typeof window === 'undefined') return false;
  const targetLocale = langCode === 'en' ? 'en-US' : TTS_LOCALE_MAP[langCode] || 'en-US';
  if (window.AndroidTTS?.isLanguageAvailable) {
    try {
      return Boolean(window.AndroidTTS.isLanguageAvailable(targetLocale));
    } catch {
      return true;
    }
  }
  if (!('speechSynthesis' in window)) return false;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return true;
  const prefix = langCode === 'en' ? 'en' : langCode;
  return voices.some((v) => v.lang.toLowerCase().startsWith(prefix));
}

export function speakTextWithSync(
  text: string,
  lang: LanguageCode | 'en',
  options: {
    rate?: number;
    volume?: number;
    onPulse?: (level: number) => void;
    onStart?: () => void;
    onEnd?: () => void;
  } = {}
): { started: boolean; voiceAvailable: boolean } {
  if (typeof window === 'undefined') {
    options.onEnd?.();
    return { started: false, voiceAvailable: false };
  }
  const targetLocale = lang === 'en' ? 'en-US' : TTS_LOCALE_MAP[lang] || 'en-US';
  const rate = Math.max(0.55, Math.min(1.4, options.rate ?? 1.0));
  const volume = Math.max(0, Math.min(1, options.volume ?? soundEngine.getVoiceVolume()));

  // Native Android APK WebView TextToSpeech Bridge
  if (window.AndroidTTS) {
    activeSpeechToken += 1;
    const myToken = activeSpeechToken;
    clearWatchdog();
    let finished = false;
    const finishAndroidSpeech = () => {
      if (finished || myToken !== activeSpeechToken) return;
      finished = true;
      clearWatchdog();
      options.onPulse?.(0);
      options.onEnd?.();
    };

    window.__onAndroidTtsStart = (tok: number) => {
      if (finished || tok !== activeSpeechToken) return;
      options.onStart?.();
      options.onPulse?.(0.75);
      if (!activeAndroidPulseTimer) {
        activeAndroidPulseTimer = setInterval(() => {
          if (finished || myToken !== activeSpeechToken) {
            clearWatchdog();
            return;
          }
          options.onPulse?.(0.35 + Math.random() * 0.55);
        }, 160);
      }
    };

    window.__onAndroidTtsEnd = (tok: number) => {
      if (tok === activeSpeechToken) finishAndroidSpeech();
    };

    try {
      window.AndroidTTS.stop();
      options.onStart?.();
      window.AndroidTTS.speak(`${text}||TOKEN||${myToken}`, targetLocale, rate, volume);
      const fallbackMs = Math.min(15000, Math.max(2200, text.length * 115));
      const startedAt = Date.now();
      activeWatchdogTimer = setInterval(() => {
        if (finished || myToken !== activeSpeechToken) {
          clearWatchdog();
          return;
        }
        if (Date.now() - startedAt > fallbackMs) {
          finishAndroidSpeech();
        }
      }, 400);
      const voiceAvailable = window.AndroidTTS.isLanguageAvailable
        ? Boolean(window.AndroidTTS.isLanguageAvailable(targetLocale))
        : true;
      return { started: true, voiceAvailable };
    } catch {
      finishAndroidSpeech();
      return { started: false, voiceAvailable: false };
    }
  }

  if (!('speechSynthesis' in window)) {
    options.onEnd?.();
    return { started: false, voiceAvailable: false };
  }
  const voices = window.speechSynthesis.getVoices();
  const prefix = targetLocale.split('-')[0].toLowerCase();
  const matchedVoice =
    voices.find((v) => v.lang.toLowerCase() === targetLocale.toLowerCase()) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix));

  const voiceAvailable = voices.length === 0 ? true : Boolean(matchedVoice);

  activeSpeechToken += 1;
  const myToken = activeSpeechToken;
  clearWatchdog();

  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = targetLocale;
    utter.rate = Math.max(0.55, Math.min(1.4, options.rate ?? 1.0));
    utter.volume = Math.max(0, Math.min(1, options.volume ?? soundEngine.getVoiceVolume()));
    if (matchedVoice) utter.voice = matchedVoice;

    let decayTimer: ReturnType<typeof setTimeout> | null = null;
    let finished = false;
    let startedSeen = false;

    const finishSpeech = () => {
      if (finished || myToken !== activeSpeechToken) return;
      finished = true;
      clearWatchdog();
      if (decayTimer) clearTimeout(decayTimer);
      options.onPulse?.(0);
      options.onEnd?.();
    };

    const triggerPulse = (amp: number) => {
      if (finished || myToken !== activeSpeechToken) return;
      options.onPulse?.(amp);
      if (decayTimer) clearTimeout(decayTimer);
      decayTimer = setTimeout(() => {
        if (!finished && myToken === activeSpeechToken) {
          options.onPulse?.(0.28);
        }
      }, 130);
    };

    utter.onstart = () => {
      if (finished || myToken !== activeSpeechToken) return;
      startedSeen = true;
      options.onStart?.();
      triggerPulse(0.75);
    };
    utter.onboundary = () => {
      triggerPulse(0.95);
    };
    utter.onend = () => {
      finishSpeech();
    };
    utter.onerror = () => {
      finishSpeech();
    };

    window.speechSynthesis.speak(utter);

    const startTime = Date.now();
    activeWatchdogTimer = setInterval(() => {
      if (finished || myToken !== activeSpeechToken) {
        clearWatchdog();
        return;
      }
      const elapsed = Date.now() - startTime;
      const synth = window.speechSynthesis;
      if (startedSeen && !synth.speaking && !synth.pending && elapsed > 300) {
        finishSpeech();
      } else if (!startedSeen && !synth.speaking && !synth.pending && elapsed > 1200) {
        finishSpeech();
      } else if (elapsed > 20000) {
        finishSpeech();
      }
    }, 250);

    return { started: true, voiceAvailable };
  } catch {
    options.onPulse?.(0);
    options.onEnd?.();
    return { started: false, voiceAvailable: false };
  }
}
