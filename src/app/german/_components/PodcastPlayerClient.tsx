"use client";

import React, { useState, useEffect, useRef, useCallback, useSyncExternalStore } from 'react';

const emptySubscribe = () => () => {};
const getSpeechClientSnapshot = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
const getSpeechServerSnapshot = () => true;
import Link from 'next/link';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  Repeat,
  Languages,
  BookOpen,
  HelpCircle,
  Headphones,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
} from 'lucide-react';
import type { PodcastEpisode, SupportedLocale } from '../_data/podcasts';

interface PodcastPlayerClientProps {
  episode: PodcastEpisode;
  siteLocale: SupportedLocale;
  prevEpisodeSlug?: string;
  nextEpisodeSlug?: string;
}

const UI_COPY: Record<
  SupportedLocale,
  {
    backToTopic: string;
    episodeLabel: string;
    narratorLabel: string;
    builtInVoiceHint: string;
    audioReadyHint: string;
    play: string;
    pause: string;
    prevLine: string;
    nextLine: string;
    loopLine: string;
    speed: string;
    tabTranscript: string;
    tabVocabulary: string;
    tabQuiz: string;
    showTranslations: string;
    hideTranslations: string;
    translationLang: string;
    grammarNotes: string;
    tapLineHint: string;
    listenWord: string;
    exampleLabel: string;
    quizScore: string;
    quizReset: string;
    quizCompleteTitle: string;
    prevEpisode: string;
    nextEpisode: string;
    noSpeechSupport: string;
    lineCounter: string;
  }
> = {
  en: {
    backToTopic: 'All Humor Podcasts',
    episodeLabel: 'Episode',
    narratorLabel: 'Voice',
    builtInVoiceHint: 'Interactive German AI Voice Narration (click any line to listen)',
    audioReadyHint: 'Studio Audio + Synced Transcript',
    play: 'Play podcast',
    pause: 'Pause podcast',
    prevLine: 'Previous sentence',
    nextLine: 'Next sentence',
    loopLine: 'Loop current sentence',
    speed: 'Speed',
    tabTranscript: 'Transcript',
    tabVocabulary: 'Vocabulary',
    tabQuiz: 'Mini Quiz',
    showTranslations: 'Show translations',
    hideTranslations: 'Hide translations',
    translationLang: 'Translation',
    grammarNotes: 'Grammar tips',
    tapLineHint: 'Click any sentence to jump and listen from there.',
    listenWord: 'Pronounce in German',
    exampleLabel: 'Example',
    quizScore: 'Score',
    quizReset: 'Try Again',
    quizCompleteTitle: 'Great listening!',
    prevEpisode: 'Previous episode',
    nextEpisode: 'Next episode',
    noSpeechSupport: 'Your browser does not support built-in German speech synthesis. You can still read the transcript, vocabulary, and quiz below.',
    lineCounter: 'Sentence',
  },
  fr: {
    backToTopic: 'Tous les podcasts Humour',
    episodeLabel: 'Épisode',
    narratorLabel: 'Voix',
    builtInVoiceHint: 'Narration vocale allemande interactive (cliquez sur une phrase pour écouter)',
    audioReadyHint: 'Audio studio + Transcription synchronisée',
    play: 'Lire le podcast',
    pause: 'Mettre en pause',
    prevLine: 'Phrase précédente',
    nextLine: 'Phrase suivante',
    loopLine: 'Répéter la phrase',
    speed: 'Vitesse',
    tabTranscript: 'Transcription',
    tabVocabulary: 'Vocabulaire',
    tabQuiz: 'Mini Quiz',
    showTranslations: 'Afficher les traductions',
    hideTranslations: 'Masquer les traductions',
    translationLang: 'Traduction',
    grammarNotes: 'Notes de grammaire',
    tapLineHint: 'Cliquez sur n’importe quelle phrase pour l’écouter immédiatement.',
    listenWord: 'Écouter la prononciation',
    exampleLabel: 'Exemple',
    quizScore: 'Score',
    quizReset: 'Recommencer',
    quizCompleteTitle: 'Bravo pour votre écoute !',
    prevEpisode: 'Épisode précédent',
    nextEpisode: 'Épisode suivant',
    noSpeechSupport: 'Votre navigateur ne prend pas en charge la synthèse vocale allemande. Vous pouvez tout de même lire la transcription et faire le quiz.',
    lineCounter: 'Phrase',
  },
  ar: {
    backToTopic: 'كل حلقات الفكاهة',
    episodeLabel: 'الحلقة',
    narratorLabel: 'الصوت',
    builtInVoiceHint: 'نطق ألماني تفاعلي مدمج (اضغط على أي جملة للاستماع)',
    audioReadyHint: 'ملف صوتي + نص متزامن',
    play: 'تشغيل البودكاست',
    pause: 'إيقاف مؤقت',
    prevLine: 'الجملة السابقة',
    nextLine: 'الجملة التالية',
    loopLine: 'تكرار الجملة الحالية',
    speed: 'السرعة',
    tabTranscript: 'النص والترجمة',
    tabVocabulary: 'المفردات',
    tabQuiz: 'اختبار الفهم',
    showTranslations: 'إظهار الترجمة',
    hideTranslations: 'إخفاء الترجمة',
    translationLang: 'لغة الترجمة',
    grammarNotes: 'ملاحظات القواعد',
    tapLineHint: 'اضغط على أي جملة للانتقال إليها والاستماع لها مباشرة.',
    listenWord: 'نطق الكلمة بالألمانية',
    exampleLabel: 'مثال',
    quizScore: 'النتيجة',
    quizReset: 'إعادة المحاولة',
    quizCompleteTitle: 'أحسنت الاستماع!',
    prevEpisode: 'الحلقة السابقة',
    nextEpisode: 'الحلقة التالية',
    noSpeechSupport: 'متصفحك لا يدعم النطق الصوتي المدمج للألمانية، لكن يمكنك قراءة النص والمفردات وإجراء الاختبار.',
    lineCounter: 'الجملة',
  },
};

function formatTime(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getArticleColor(article?: string): string {
  switch (article) {
    case 'der':
      return 'bg-sky-50 text-sky-700 border-sky-200';
    case 'die':
    case 'die (pl.)':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    case 'das':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    default:
      return 'bg-green/10 text-green-deep border-green/20';
  }
}

export default function PodcastPlayerClient({
  episode,
  siteLocale,
  prevEpisodeSlug,
  nextEpisodeSlug,
}: PodcastPlayerClientProps) {
  const ui = UI_COPY[siteLocale];
  const isRtl = siteLocale === 'ar';
  const hasAudioFile = Boolean(episode.audioUrl);

  const [isPlaying, setIsPlaying] = useState(false);
  const [activeLineIdx, setActiveLineIdx] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [loopLine, setLoopLine] = useState(false);
  const [activeTab, setActiveTab] = useState<'transcript' | 'vocabulary' | 'quiz'>('transcript');
  const [showTranslations, setShowTranslations] = useState(true);
  const [showNotes, setShowNotes] = useState(true);
  const [translationLang, setTranslationLang] = useState<SupportedLocale>(siteLocale);
  const speechSupported = useSyncExternalStore(
    emptySubscribe,
    getSpeechClientSnapshot,
    getSpeechServerSnapshot
  );
  const [audioCurrentSec, setAudioCurrentSec] = useState(0);
  const [audioDurationSec, setAudioDurationSec] = useState(episode.durationSeconds);

  // Quiz state
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sessionIdRef = useRef(0);
  const rateRef = useRef(playbackRate);
  const loopRef = useRef(loopLine);
  const germanVoiceRef = useRef<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    rateRef.current = playbackRate;
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  useEffect(() => {
    loopRef.current = loopLine;
  }, [loopLine]);

  // Discover German SpeechSynthesis voice if available
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      const exactDe = voices.find((v) => v.lang.toLowerCase() === 'de-de');
      const anyDe = voices.find((v) => v.lang.toLowerCase().startsWith('de'));
      germanVoiceRef.current = exactDe || anyDe || null;
    };
    pickVoice();
    window.speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
    return () => {
      sessionIdRef.current += 1;
      window.speechSynthesis.cancel();
      window.speechSynthesis.removeEventListener?.('voiceschanged', pickVoice);
    };
  }, []);

  const stopTts = useCallback(() => {
    sessionIdRef.current += 1;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const speakLineAt = useCallback(
    (startIndex: number) => {
      function speakIndex(index: number) {
        if (index < 0 || index >= episode.transcript.length) {
          setIsPlaying(false);
          return;
        }
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
          setIsPlaying(false);
          return;
        }

        stopTts();
        const mySession = sessionIdRef.current;
        const line = episode.transcript[index];
        setActiveLineIdx(index);
        setIsPlaying(true);

        const utterance = new SpeechSynthesisUtterance(line.de);
        utterance.lang = 'de-DE';
        utterance.rate = rateRef.current;
        if (germanVoiceRef.current) {
          utterance.voice = germanVoiceRef.current;
        }

        utterance.onend = () => {
          if (sessionIdRef.current !== mySession) return;
          if (loopRef.current) {
            speakIndex(index);
            return;
          }
          if (index + 1 < episode.transcript.length) {
            speakIndex(index + 1);
          } else {
            setIsPlaying(false);
          }
        };

        utterance.onerror = () => {
          if (sessionIdRef.current !== mySession) return;
          setIsPlaying(false);
        };

        window.speechSynthesis.speak(utterance);
      }

      speakIndex(startIndex);
    },
    [episode.transcript, stopTts]
  );

  const speakSingleGerman = useCallback(
    (text: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      stopTts();
      setIsPlaying(false);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'de-DE';
      utterance.rate = Math.min(rateRef.current, 0.95);
      if (germanVoiceRef.current) {
        utterance.voice = germanVoiceRef.current;
      }
      window.speechSynthesis.speak(utterance);
    },
    [stopTts]
  );

  const handleTogglePlay = () => {
    if (hasAudioFile && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.playbackRate = playbackRate;
        audioRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
      return;
    }

    if (isPlaying) {
      stopTts();
      setIsPlaying(false);
    } else {
      speakLineAt(activeLineIdx);
    }
  };

  const jumpToLine = (index: number) => {
    const clamped = Math.max(0, Math.min(index, episode.transcript.length - 1));
    setActiveLineIdx(clamped);

    if (hasAudioFile && audioRef.current) {
      audioRef.current.currentTime = episode.transcript[clamped].startSec;
      audioRef.current.playbackRate = playbackRate;
      audioRef.current.play().catch(() => {});
      setIsPlaying(true);
      return;
    }

    speakLineAt(clamped);
  };

  const handlePrevLine = () => {
    jumpToLine(Math.max(0, activeLineIdx - 1));
  };

  const handleNextLine = () => {
    jumpToLine(Math.min(episode.transcript.length - 1, activeLineIdx + 1));
  };

  const cycleSpeed = () => {
    const speeds = [0.75, 1, 1.25];
    const nextIdx = (speeds.indexOf(playbackRate) + 1) % speeds.length;
    const nextRate = speeds[nextIdx];
    setPlaybackRate(nextRate);
    if (!hasAudioFile && isPlaying) {
      // Restart current line with new speed cleanly
      rateRef.current = nextRate;
      speakLineAt(activeLineIdx);
    }
  };

  const handleAudioTimeUpdate = () => {
    const el = audioRef.current;
    if (!el) return;
    const sec = el.currentTime;
    setAudioCurrentSec(sec);
    const idx = episode.transcript.findIndex((l) => sec >= l.startSec && sec < l.endSec);
    if (idx !== -1 && idx !== activeLineIdx) {
      setActiveLineIdx(idx);
    }
    if (loopRef.current) {
      const currentLine = episode.transcript[activeLineIdx];
      if (currentLine && sec >= currentLine.endSec) {
        el.currentTime = currentLine.startSec;
      }
    }
  };

  const activeLine = episode.transcript[activeLineIdx];
  const progressPercent = hasAudioFile
    ? audioDurationSec > 0
      ? Math.min(100, (audioCurrentSec / audioDurationSec) * 100)
      : 0
    : ((activeLineIdx + (isPlaying ? 1 : 0)) / episode.transcript.length) * 100;

  const answeredCount = Object.keys(answers).length;
  const correctCount = episode.quiz.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );

  const topicHref = `/german/${episode.level}/podcasts/${episode.topic}`;

  return (
    <div className="space-y-8" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Back to topic link */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={topicHref}
          className={`btn-back ${isRtl ? 'rtl flex-row-reverse' : ''}`}
        >
          <ArrowLeft size={15} className={`btn-back-arrow ${isRtl ? 'rotate-180' : ''}`} />
          <span>{ui.backToTopic}</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green/10 text-green-deep text-xs font-extrabold uppercase tracking-wider">
            CEFR {episode.level}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f0faf5] border border-green/20 text-dark/70 text-xs font-bold">
            {ui.episodeLabel} #{episode.episodeNumber}
          </span>
        </div>
      </div>

      {/* Hero + Audio Player Card */}
      <section className="rounded-[10px] border border-green/20 bg-gradient-to-br from-[#f0faf5] via-white to-[#e8f5ee] p-6 md:p-8 shadow-[0_6px_28px_rgba(58,170,106,0.09)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-green/20 text-green-deep text-xs font-bold">
              <Headphones size={14} aria-hidden="true" />
              <span>{hasAudioFile ? ui.audioReadyHint : ui.builtInVoiceHint}</span>
            </div>

            <h1 className="text-2xl md:text-4xl font-black text-dark leading-tight" dir="ltr" lang="de">
              {episode.titleDe}
            </h1>
            <p className="text-base font-bold text-green-deep">
              {episode.title[siteLocale]}
            </p>
            <p className="text-base text-dark/70 leading-relaxed">
              {episode.subtitle[siteLocale]}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-bold text-dark/50">
                {ui.narratorLabel}: <strong className="text-dark/80">{episode.narrator}</strong>
              </span>
              <span className="text-dark/25">•</span>
              <span className="text-xs font-bold text-dark/50">{episode.durationLabel}</span>
            </div>
          </div>

          {/* Equalizer visual card */}
          <div className="shrink-0 flex items-center gap-4 bg-white/90 border border-green/15 rounded-[10px] px-5 py-4 shadow-sm self-start lg:self-center">
            <div className="w-12 h-12 rounded-[10px] bg-green-deep text-white flex items-center justify-center shadow-sm">
              <Volume2 size={22} aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-end gap-1 h-6" aria-hidden="true">
                {[0, 120, 240, 80, 180].map((delay, i) => (
                  <span
                    key={i}
                    className={`w-1.5 rounded-full bg-green transition-all ${
                      isPlaying ? 'eq-bar h-6' : 'h-2 opacity-40'
                    }`}
                    style={isPlaying ? { animationDelay: `${delay}ms` } : undefined}
                  />
                ))}
              </div>
              <p className="text-xs font-bold text-dark/60 mt-1">
                {ui.lineCounter} {activeLineIdx + 1} / {episode.transcript.length}
              </p>
            </div>
          </div>
        </div>

        {/* Hidden native audio element when audioUrl is configured */}
        {episode.audioUrl && (
          <audio
            ref={audioRef}
            src={episode.audioUrl}
            preload="metadata"
            onLoadedMetadata={(e) => setAudioDurationSec(e.currentTarget.duration || episode.durationSeconds)}
            onTimeUpdate={handleAudioTimeUpdate}
            onEnded={() => setIsPlaying(false)}
          />
        )}

        {/* Scrubber + Controls */}
        <div className="mt-6 pt-6 border-t border-green/15 space-y-4">
          {!hasAudioFile && !speechSupported && (
            <div className="rounded-[10px] bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900">
              {ui.noSpeechSupport}
            </div>
          )}

          {/* Progress bar */}
          <div className="space-y-1.5" dir="ltr">
            <div className="h-2.5 w-full rounded-full bg-green/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-green transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs font-bold text-dark/50">
              <span>{hasAudioFile ? formatTime(audioCurrentSec) : formatTime(activeLine?.startSec ?? 0)}</span>
              <span>{hasAudioFile ? formatTime(audioDurationSec) : episode.durationLabel}</span>
            </div>
          </div>

          {/* Player buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3" dir="ltr">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handlePrevLine}
                aria-label={ui.prevLine}
                title={ui.prevLine}
                className="min-w-[44px] min-h-[44px] rounded-[10px] bg-white border border-green/20 text-dark/70 hover:text-green-deep hover:border-green transition-colors flex items-center justify-center cursor-pointer"
              >
                <SkipBack size={18} />
              </button>

              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={isPlaying ? ui.pause : ui.play}
                className="min-w-[52px] min-h-[52px] px-5 rounded-full bg-green-deep hover:bg-green text-white font-bold flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(45,138,82,0.28)] transition-all active:scale-95 cursor-pointer"
              >
                {isPlaying ? <Pause size={20} /> : <Play size={20} className="translate-x-[1px]" />}
                <span className="text-sm font-bold">{isPlaying ? ui.pause : ui.play}</span>
              </button>

              <button
                type="button"
                onClick={handleNextLine}
                aria-label={ui.nextLine}
                title={ui.nextLine}
                className="min-w-[44px] min-h-[44px] rounded-[10px] bg-white border border-green/20 text-dark/70 hover:text-green-deep hover:border-green transition-colors flex items-center justify-center cursor-pointer"
              >
                <SkipForward size={18} />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLoopLine((prev) => !prev)}
                aria-pressed={loopLine}
                title={ui.loopLine}
                className={`min-h-[44px] px-3.5 rounded-[10px] border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  loopLine
                    ? 'bg-green-deep text-white border-green-deep'
                    : 'bg-white text-dark/70 border-green/20 hover:border-green hover:text-green-deep'
                }`}
              >
                <Repeat size={15} />
                <span>Loop</span>
              </button>

              <button
                type="button"
                onClick={cycleSpeed}
                title={ui.speed}
                className="min-h-[44px] px-3.5 rounded-[10px] bg-white border border-green/20 text-xs font-extrabold text-dark/80 hover:border-green hover:text-green-deep transition-colors cursor-pointer"
              >
                {playbackRate}x
              </button>
            </div>
          </div>

          {/* Active line spotlight */}
          {activeLine && (
            <div className="rounded-[10px] bg-white border border-green/20 p-4 space-y-1.5" dir="ltr">
              <div className="flex items-center justify-between text-xs font-bold text-green-deep">
                <span>{activeLine.speaker}</span>
                <span>{formatTime(activeLine.startSec)}</span>
              </div>
              <p className="text-base md:text-lg font-bold text-dark leading-relaxed" lang="de">
                {activeLine.de}
              </p>
              {showTranslations && (
                <p
                  className="text-sm md:text-base text-dark/65 leading-relaxed"
                  dir={translationLang === 'ar' ? 'rtl' : 'ltr'}
                >
                  {activeLine.translations[translationLang]}
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Learning Mode Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-green/15 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('transcript')}
          className={`min-h-[44px] px-4 rounded-[10px] text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'transcript'
              ? 'bg-green-deep text-white shadow-sm'
              : 'bg-white border border-green/15 text-dark/70 hover:text-green-deep hover:border-green/40'
          }`}
        >
          <Languages size={16} />
          <span>{ui.tabTranscript}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('vocabulary')}
          className={`min-h-[44px] px-4 rounded-[10px] text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'vocabulary'
              ? 'bg-green-deep text-white shadow-sm'
              : 'bg-white border border-green/15 text-dark/70 hover:text-green-deep hover:border-green/40'
          }`}
        >
          <BookOpen size={16} />
          <span>
            {ui.tabVocabulary} ({episode.vocabulary.length})
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('quiz')}
          className={`min-h-[44px] px-4 rounded-[10px] text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
            activeTab === 'quiz'
              ? 'bg-green-deep text-white shadow-sm'
              : 'bg-white border border-green/15 text-dark/70 hover:text-green-deep hover:border-green/40'
          }`}
        >
          <HelpCircle size={16} />
          <span>
            {ui.tabQuiz} ({episode.quiz.length})
          </span>
        </button>
      </div>

      {/* Tab 1: Interactive Synced Transcript */}
      {activeTab === 'transcript' && (
        <section className="space-y-4">
          {/* Transcript toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#f8fbf9] border border-green/15 rounded-[10px] px-4 py-3">
            <p className="text-sm text-dark/65 font-medium">{ui.tapLineHint}</p>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowTranslations((v) => !v)}
                className="min-h-[40px] px-3 rounded-[10px] bg-white border border-green/20 text-xs font-bold text-dark/75 hover:border-green hover:text-green-deep inline-flex items-center gap-1.5 cursor-pointer"
              >
                {showTranslations ? <EyeOff size={14} /> : <Eye size={14} />}
                <span>{showTranslations ? ui.hideTranslations : ui.showTranslations}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowNotes((v) => !v)}
                aria-pressed={showNotes}
                className={`min-h-[40px] px-3 rounded-[10px] border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  showNotes
                    ? 'bg-green/10 border-green/30 text-green-deep'
                    : 'bg-white border-green/20 text-dark/70'
                }`}
              >
                <Sparkles size={14} />
                <span>{ui.grammarNotes}</span>
              </button>

              <div className="inline-flex items-center rounded-[10px] bg-white border border-green/20 p-1" role="group" aria-label={ui.translationLang}>
                {(['en', 'fr', 'ar'] as SupportedLocale[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setTranslationLang(lang)}
                    className={`min-h-[32px] px-2.5 rounded-[7px] text-xs font-extrabold uppercase transition-colors cursor-pointer ${
                      translationLang === lang
                        ? 'bg-green-deep text-white'
                        : 'text-dark/60 hover:text-dark'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Lines */}
          <div className="space-y-3" dir="ltr">
            {episode.transcript.map((line, index) => {
              const isActive = index === activeLineIdx;
              return (
                <button
                  key={line.id}
                  type="button"
                  onClick={() => jumpToLine(index)}
                  className={`w-full text-left rounded-[10px] p-4 md:p-5 border transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#f0faf5] border-green shadow-[0_4px_18px_rgba(58,170,106,0.14)]'
                      : 'bg-white border-green/15 hover:border-green/40 hover:bg-[#fafdfc]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-black ${
                          isActive ? 'bg-green-deep text-white' : 'bg-green/10 text-green-deep'
                        }`}
                      >
                        {index + 1}
                      </span>
                      <span className="text-xs font-extrabold uppercase tracking-wider text-green-deep">
                        {line.speaker}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-dark/40">{formatTime(line.startSec)}</span>
                  </div>

                  <p className="text-base md:text-lg font-bold text-dark leading-relaxed" lang="de">
                    {line.de}
                  </p>

                  {showTranslations && (
                    <p
                      className="text-sm md:text-base text-dark/65 mt-1.5 leading-relaxed"
                      dir={translationLang === 'ar' ? 'rtl' : 'ltr'}
                    >
                      {line.translations[translationLang]}
                    </p>
                  )}

                  {showNotes && line.note && (
                    <div
                      className="mt-3 rounded-[8px] bg-white/90 border border-green/15 px-3 py-2 text-xs md:text-sm text-dark/75 flex items-start gap-2"
                      dir={translationLang === 'ar' ? 'rtl' : 'ltr'}
                    >
                      <Sparkles size={14} className="text-green shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{line.note[translationLang]}</span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Tab 2: Vocabulary Cards */}
      {activeTab === 'vocabulary' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {episode.vocabulary.map((item) => (
            <div
              key={item.word}
              className="rounded-[10px] bg-white border border-green/15 p-5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div dir="ltr" lang="de">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.article && (
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${getArticleColor(item.article)}`}>
                          {item.article}
                        </span>
                      )}
                      <h3 className="text-xl font-black text-dark">{item.word}</h3>
                    </div>
                    <p className="text-xs font-bold text-dark/45 mt-1">
                      {item.partOfSpeech}
                      {item.plural ? ` • Pl: ${item.plural}` : ''}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => speakSingleGerman(item.article ? `${item.article.replace(' (pl.)', '')} ${item.word}` : item.word)}
                    aria-label={`${ui.listenWord}: ${item.word}`}
                    title={ui.listenWord}
                    className="min-w-[44px] min-h-[44px] rounded-[10px] bg-[#f0faf5] border border-green/20 text-green-deep hover:bg-green-deep hover:text-white transition-colors flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Volume2 size={18} />
                  </button>
                </div>

                <p className="text-base font-bold text-green-deep">
                  {item.translations[siteLocale]}
                </p>
              </div>

              <div className="rounded-[8px] bg-[#f8fbf9] border border-green/10 p-3 flex items-center justify-between gap-3" dir="ltr">
                <div lang="de">
                  <span className="block text-[11px] font-extrabold uppercase tracking-wider text-dark/45">
                    {ui.exampleLabel}
                  </span>
                  <p className="text-sm md:text-base font-semibold text-dark/85 mt-0.5">
                    {item.exampleDe}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => speakSingleGerman(item.exampleDe)}
                  aria-label={`${ui.listenWord}: ${item.exampleDe}`}
                  className="min-w-[40px] min-h-[40px] rounded-[8px] bg-white border border-green/20 text-green-deep hover:bg-green-deep hover:text-white transition-colors flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Play size={14} />
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Tab 3: Mini Comprehension Quiz */}
      {activeTab === 'quiz' && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-[#f0faf5] border border-green/20 px-5 py-4">
            <div className="text-base font-bold text-dark">
              {ui.quizScore}:{' '}
              <span className="text-green-deep font-black">
                {correctCount} / {episode.quiz.length}
              </span>
              {answeredCount === episode.quiz.length && (
                <span className="ml-2 text-sm text-green-deep font-extrabold">
                  — {ui.quizCompleteTitle}
                </span>
              )}
            </div>

            {answeredCount > 0 && (
              <button
                type="button"
                onClick={() => setAnswers({})}
                className="min-h-[40px] px-3.5 rounded-[10px] bg-white border border-green/25 text-xs font-bold text-green-deep hover:bg-green-deep hover:text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw size={14} />
                <span>{ui.quizReset}</span>
              </button>
            )}
          </div>

          <div className="space-y-4">
            {episode.quiz.map((q, qIdx) => {
              const selected = answers[q.id];
              const isAnswered = selected !== undefined;
              return (
                <div
                  key={q.id}
                  className="rounded-[10px] bg-white border border-green/15 p-5 space-y-3 shadow-[0_2px_10px_rgba(0,0,0,0.03)]"
                >
                  <h3 className="text-base md:text-lg font-bold text-dark">
                    {qIdx + 1}. {q.question[siteLocale]}
                  </h3>

                  <div className="grid grid-cols-1 gap-2.5">
                    {q.options.map((opt, optIdx) => {
                      const isThisSelected = selected === optIdx;
                      const isCorrectOption = optIdx === q.correctIndex;
                      let optionStyle =
                        'bg-white border-green/15 text-dark/80 hover:border-green/50 hover:bg-[#f8fbf9]';

                      if (isAnswered) {
                        if (isCorrectOption) {
                          optionStyle = 'bg-[#e8f5ee] border-green text-dark font-bold';
                        } else if (isThisSelected) {
                          optionStyle = 'bg-rose-50 border-rose-300 text-rose-800';
                        } else {
                          optionStyle = 'bg-white border-gray-100 text-dark/45';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={isAnswered}
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                          className={`min-h-[44px] w-full text-start px-4 py-3 rounded-[10px] border text-sm md:text-base transition-colors flex items-center justify-between gap-3 ${optionStyle} ${
                            isAnswered ? 'cursor-default' : 'cursor-pointer'
                          }`}
                        >
                          <span>{opt[siteLocale]}</span>
                          {isAnswered && isCorrectOption && (
                            <CheckCircle2 size={18} className="text-green-deep shrink-0" />
                          )}
                          {isAnswered && isThisSelected && !isCorrectOption && (
                            <XCircle size={18} className="text-rose-500 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <p className="text-sm text-dark/70 bg-[#f8fbf9] border border-green/15 rounded-[8px] px-3.5 py-2.5">
                      {q.explanation[siteLocale]}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Episode prev/next footer */}
      {(prevEpisodeSlug || nextEpisodeSlug) && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-green/15">
          {prevEpisodeSlug ? (
            <Link
              href={`${topicHref}/${prevEpisodeSlug}`}
              className="min-h-[44px] px-4 py-2 rounded-[10px] bg-white border border-green/20 text-sm font-bold text-dark hover:border-green hover:text-green-deep inline-flex items-center gap-2 transition-colors"
            >
              <ArrowLeft size={16} className={isRtl ? 'rotate-180' : ''} />
              <span>{ui.prevEpisode}</span>
            </Link>
          ) : (
            <div />
          )}

          {nextEpisodeSlug && (
            <Link
              href={`${topicHref}/${nextEpisodeSlug}`}
              className="min-h-[44px] px-4 py-2 rounded-[10px] bg-green-deep hover:bg-green text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
            >
              <span>{ui.nextEpisode}</span>
              <ArrowRight size={16} className={isRtl ? 'rotate-180' : ''} />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
