import { useCallback, useEffect, useRef, useState } from 'react';
import { LoaderCircle, Pause, Play, RotateCcw, Square } from 'lucide-react';

// Koordinator global agar hanya 1 kartu audio/TTS yang aktif dalam satu waktu (anti-overlap)
let activeStopCallback = null;

function claimPlayback(stopCallback) {
  if (activeStopCallback && activeStopCallback !== stopCallback) {
    activeStopCallback();
  }
  activeStopCallback = stopCallback;
}

function releasePlayback(stopCallback) {
  if (activeStopCallback === stopCallback) {
    activeStopCallback = null;
  }
}

function chooseVoice(voices) {
  return (
    voices.find((voice) => voice.lang?.toLowerCase().startsWith('ar')) ||
    voices.find((voice) => voice.lang?.toLowerCase() === 'id-id') ||
    null
  );
}

export default function AudioDoaPlayer({ audioUrl, text = '' }) {
  const audioRef = useRef(null);
  const utteranceRef = useRef(null);
  const [status, setStatus] = useState('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const clearAudio = useCallback((audio = audioRef.current) => {
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    audio.oncanplay = null;
    audio.onended = null;
    audio.onerror = null;
    audio.onpause = null;
    audio.onplay = null;
    audio.removeAttribute('src');
    audio.load();
    if (audioRef.current === audio) audioRef.current = null;
  }, []);

  const stopPlayback = useCallback(() => {
    clearAudio();
    if (typeof window !== 'undefined' && window.speechSynthesis && utteranceRef.current) {
      window.speechSynthesis.cancel();
    }
    if (utteranceRef.current) {
      utteranceRef.current.onstart = null;
      utteranceRef.current.onend = null;
      utteranceRef.current.onerror = null;
      utteranceRef.current = null;
    }
    setStatus('idle');
    setStatusMessage('');
  }, [clearAudio]);

  const startSpeech = (failedAudio = null) => {
    if (failedAudio) clearAudio(failedAudio);
    setStatusMessage('Audio tidak tersedia; menggunakan pembaca suara browser.');

    if (typeof window === 'undefined' || !window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      setStatus('error');
      setStatusMessage('Audio gagal diputar dan fitur pembaca suara tidak tersedia.');
      return;
    }

    const speechText = text.trim();
    if (!speechText) {
      setStatus('error');
      setStatusMessage('Teks bacaan tidak tersedia untuk dibacakan.');
      return;
    }

    const synthesis = window.speechSynthesis;
    synthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(speechText);
    const voice = chooseVoice(synthesis.getVoices());
    utterance.lang = voice?.lang || 'ar';
    if (voice) utterance.voice = voice;
    utterance.onstart = () => {
      setStatus('playing');
      setStatusMessage('Sedang dibacakan melalui Web Speech API.');
    };
    utterance.onend = () => {
      utteranceRef.current = null;
      releasePlayback(stopPlayback);
      setStatus('idle');
      setStatusMessage('');
    };
    utterance.onerror = () => {
      utteranceRef.current = null;
      releasePlayback(stopPlayback);
      setStatus('error');
      setStatusMessage('Pembaca suara browser gagal membacakan teks ini.');
    };

    utteranceRef.current = utterance;
    setStatus('loading');
    try {
      synthesis.speak(utterance);
    } catch {
      utteranceRef.current = null;
      releasePlayback(stopPlayback);
      setStatus('error');
      setStatusMessage('Browser gagal memulai pembaca suara.');
    }
  };

  const handlePlay = async () => {
    claimPlayback(stopPlayback);

    if (status === 'paused') {
      if (audioRef.current) {
        try {
          await audioRef.current.play();
          setStatus('playing');
        } catch {
          startSpeech(audioRef.current);
        }
      } else if (utteranceRef.current && window.speechSynthesis) {
        window.speechSynthesis.resume();
        setStatus('playing');
      } else {
        startSpeech();
      }
      return;
    }

    const supportsAudioUrl =
      typeof audioUrl === 'string' &&
      (audioUrl.startsWith('/') || audioUrl.toLowerCase().startsWith('http'));

    if (!supportsAudioUrl || typeof Audio === 'undefined') {
      startSpeech();
      return;
    }

    const audio = new Audio(audioUrl);
    audio.preload = 'auto';
    audioRef.current = audio;
    audio.onended = () => {
      audioRef.current = null;
      releasePlayback(stopPlayback);
      setStatus('idle');
      setStatusMessage('');
    };
    audio.onerror = () => {
      if (audioRef.current === audio) startSpeech(audio);
    };

    setStatus('loading');
    setStatusMessage('');
    try {
      await audio.play();
      if (audioRef.current === audio) setStatus('playing');
    } catch {
      if (audioRef.current === audio) startSpeech(audio);
    }
  };

  const handlePause = () => {
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
      setStatus('paused');
    } else if (utteranceRef.current && window.speechSynthesis) {
      window.speechSynthesis.pause();
      setStatus('paused');
    }
  };

  const handleStop = () => {
    releasePlayback(stopPlayback);
    stopPlayback();
  };

  useEffect(
    () => () => {
      releasePlayback(stopPlayback);
      clearAudio();
      if (typeof window !== 'undefined' && window.speechSynthesis && utteranceRef.current) {
        window.speechSynthesis.cancel();
      }
      if (utteranceRef.current) {
        utteranceRef.current.onstart = null;
        utteranceRef.current.onend = null;
        utteranceRef.current.onerror = null;
        utteranceRef.current = null;
      }
    },
    [clearAudio, stopPlayback]
  );

  return (
    <div className="mt-4 rounded-xl border border-cream-dark bg-white p-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handlePlay}
          disabled={status === 'loading' || status === 'playing'}
          className="inline-flex items-center gap-1.5 rounded-lg bg-sapphire px-3 py-2 text-xs font-semibold text-white transition hover:bg-sapphire-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === 'loading' ? (
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : status === 'paused' ? (
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4" aria-hidden="true" />
          )}
          {status === 'paused' ? 'Lanjutkan' : 'Putar'}
        </button>
        <button
          type="button"
          onClick={handlePause}
          disabled={status !== 'playing'}
          className="inline-flex items-center gap-1.5 rounded-lg border border-cream-dark px-3 py-2 text-xs font-semibold text-navy transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Pause className="h-4 w-4" aria-hidden="true" />
          Jeda
        </button>
        <button
          type="button"
          onClick={handleStop}
          disabled={status === 'idle'}
          className="inline-flex items-center gap-1.5 rounded-lg border border-cream-dark px-3 py-2 text-xs font-semibold text-navy transition hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Square className="h-3.5 w-3.5" aria-hidden="true" />
          Hentikan
        </button>
        <span className="text-xs text-navy-muted" role="status" aria-live="polite">
          {statusMessage ||
            (status === 'loading'
              ? 'Memuat audio...'
              : status === 'playing'
                ? 'Sedang diputar'
                : status === 'paused'
                  ? 'Dijeda'
                  : status === 'error'
                    ? 'Pemutaran gagal'
                    : 'Audio doa')}
        </span>
      </div>
    </div>
  );
}
