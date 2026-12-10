import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ReplayEvent, ReplaySpeedOption } from '../types';
import { getLocalDayBounds } from '../services/calendarReplayService';

export interface LiveReplayTelemetry {
  activeEvent: ReplayEvent | null;
  activeEventElapsedSeconds: number;
  activeSecondsSoFar: number;
  productiveSecondsSoFar: number;
  neutralSecondsSoFar: number;
  distractingSecondsSoFar: number;
  websitesVisitedSoFar: number;
  totalVisitsSoFar: number;
  contextSwitchesSoFar: number;
}

interface UseBrowsingReplayOptions {
  dateKey: string;
  events: ReplayEvent[];
  initialSeekMs?: number | null;
}

export function useBrowsingReplay({
  dateKey,
  events,
  initialSeekMs = null,
}: UseBrowsingReplayOptions) {
  const { startMs: dayStartMs, endMs: dayEndMs } = useMemo(
    () => getLocalDayBounds(dateKey),
    [dateKey]
  );

  const firstEventStartMs = events.length > 0 ? events[0].startTime : dayStartMs;
  const lastEventEndMs = events.length > 0 ? events[events.length - 1].endTime : dayEndMs;

  const [isPlaying, setIsPlaying] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [speed, setSpeed] = useState<ReplaySpeedOption>(2);
  // Base simulated seconds per real second at 1x speed (120 = 2 simulated minutes per real sec)
  const [baseRateSecPerSec, setBaseRateSecPerSec] = useState<number>(120);
  const [skipEmptyGaps, setSkipEmptyGaps] = useState<boolean>(true);
  const [currentTimeMs, setCurrentTimeMs] = useState<number>(() =>
    initialSeekMs !== null
      ? Math.min(Math.max(initialSeekMs, dayStartMs), dayEndMs)
      : firstEventStartMs
  );

  const currentTimeRef = useRef(currentTimeMs);
  currentTimeRef.current = currentTimeMs;

  // Reset playhead cleanly when dateKey or initialSeekMs changes
  useEffect(() => {
    setIsPlaying(false);
    setIsFinished(false);
    const target =
      initialSeekMs !== null
        ? Math.min(Math.max(initialSeekMs, dayStartMs), dayEndMs)
        : firstEventStartMs;
    setCurrentTimeMs(target);
  }, [dateKey, initialSeekMs, dayStartMs, dayEndMs, firstEventStartMs]);

  const sortedWebsiteEvents = useMemo(
    () => events.filter((e) => e.type === 'website'),
    [events]
  );

  // Playback animation loop via requestAnimationFrame
  useEffect(() => {
    if (!isPlaying || events.length === 0) return;

    let rafId = 0;
    let lastFrameTs = performance.now();

    const tick = (nowTs: number) => {
      const dtSec = Math.min(0.1, Math.max(0, (nowTs - lastFrameTs) / 1000));
      lastFrameTs = nowTs;

      const simAdvanceMs = dtSec * baseRateSecPerSec * speed * 1000;
      let nextTime = currentTimeRef.current + simAdvanceMs;

      // Optional smart-skip through multi-minute unrecorded voids so replay flows smoothly
      if (skipEmptyGaps) {
        const insideAnyEvent = events.some(
          (ev) => nextTime >= ev.startTime && nextTime <= ev.endTime
        );
        if (!insideAnyEvent) {
          const nextUpcoming = events.find((ev) => ev.startTime > nextTime);
          if (nextUpcoming && nextUpcoming.startTime - nextTime > 60 * 1000) {
            nextTime = nextUpcoming.startTime;
          }
        }
      }

      if (nextTime >= lastEventEndMs) {
        setCurrentTimeMs(lastEventEndMs);
        setIsPlaying(false);
        setIsFinished(true);
        return;
      }

      setCurrentTimeMs(nextTime);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isPlaying, speed, baseRateSecPerSec, skipEmptyGaps, events, lastEventEndMs]);

  const play = useCallback(() => {
    if (events.length === 0) return;
    if (isFinished || currentTimeRef.current >= lastEventEndMs) {
      setCurrentTimeMs(firstEventStartMs);
      setIsFinished(false);
    }
    setIsPlaying(true);
  }, [events.length, isFinished, lastEventEndMs, firstEventStartMs]);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const togglePlayPause = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, pause, play]);

  const stop = useCallback(() => {
    setIsPlaying(false);
    setIsFinished(false);
    setCurrentTimeMs(firstEventStartMs);
  }, [firstEventStartMs]);

  const replayFromBeginning = useCallback(() => {
    setIsFinished(false);
    setCurrentTimeMs(firstEventStartMs);
    if (events.length > 0) {
      setIsPlaying(true);
    }
  }, [firstEventStartMs, events.length]);

  const seekTo = useCallback(
    (targetMs: number) => {
      const clamped = Math.min(Math.max(targetMs, dayStartMs), dayEndMs);
      setCurrentTimeMs(clamped);
      setIsFinished(events.length > 0 && clamped >= lastEventEndMs);
    },
    [dayStartMs, dayEndMs, events.length, lastEventEndMs]
  );

  const previousSession = useCallback(() => {
    const targetList = sortedWebsiteEvents.length > 0 ? sortedWebsiteEvents : events;
    if (targetList.length === 0) return;
    const cursor = currentTimeRef.current - 1500;
    let prev = targetList[0];
    for (const ev of targetList) {
      if (ev.startTime < cursor) {
        prev = ev;
      } else {
        break;
      }
    }
    seekTo(prev.startTime);
  }, [sortedWebsiteEvents, events, seekTo]);

  const nextSession = useCallback(() => {
    const targetList = sortedWebsiteEvents.length > 0 ? sortedWebsiteEvents : events;
    if (targetList.length === 0) return;
    const cursor = currentTimeRef.current + 500;
    const next = targetList.find((ev) => ev.startTime > cursor);
    if (next) {
      seekTo(next.startTime);
    } else {
      seekTo(lastEventEndMs);
      setIsPlaying(false);
    }
  }, [sortedWebsiteEvents, events, lastEventEndMs, seekTo]);

  // Compute live telemetry at currentTimeMs
  const telemetry: LiveReplayTelemetry = useMemo(() => {
    let activeEvent: ReplayEvent | null = null;
    let activeEventElapsedSeconds = 0;

    let activeSecondsSoFar = 0;
    let productiveSecondsSoFar = 0;
    let neutralSecondsSoFar = 0;
    let distractingSecondsSoFar = 0;

    const visitedDomains = new Set<string>();
    let totalVisitsSoFar = 0;
    let contextSwitchesSoFar = 0;
    let prevDomain: string | null = null;

    for (const ev of events) {
      if (ev.startTime <= currentTimeMs && currentTimeMs <= ev.endTime) {
        activeEvent = ev;
        activeEventElapsedSeconds = Math.max(
          0,
          Math.floor((currentTimeMs - ev.startTime) / 1000)
        );
      }

      if (ev.type === 'website' && ev.startTime <= currentTimeMs) {
        const clampedEnd = Math.min(currentTimeMs, ev.endTime);
        const partialSecs = Math.max(0, Math.round((clampedEnd - ev.startTime) / 1000));

        activeSecondsSoFar += partialSecs;
        if (ev.category === 'productive') productiveSecondsSoFar += partialSecs;
        else if (ev.category === 'distracting') distractingSecondsSoFar += partialSecs;
        else neutralSecondsSoFar += partialSecs;

        if (ev.domain) {
          visitedDomains.add(ev.domain);
          if (prevDomain && prevDomain !== ev.domain) {
            contextSwitchesSoFar += 1;
          }
          prevDomain = ev.domain;
        }
        totalVisitsSoFar += 1;
      }
    }

    return {
      activeEvent,
      activeEventElapsedSeconds,
      activeSecondsSoFar,
      productiveSecondsSoFar,
      neutralSecondsSoFar,
      distractingSecondsSoFar,
      websitesVisitedSoFar: visitedDomains.size,
      totalVisitsSoFar,
      contextSwitchesSoFar,
    };
  }, [events, currentTimeMs]);

  const dayDurationMs = Math.max(1, dayEndMs - dayStartMs);
  const progressPercent = Math.min(
    100,
    Math.max(0, ((currentTimeMs - dayStartMs) / dayDurationMs) * 100)
  );

  return {
    dayStartMs,
    dayEndMs,
    firstEventStartMs,
    lastEventEndMs,
    currentTimeMs,
    progressPercent,
    isPlaying,
    isFinished,
    speed,
    setSpeed,
    baseRateSecPerSec,
    setBaseRateSecPerSec,
    skipEmptyGaps,
    setSkipEmptyGaps,
    telemetry,
    play,
    pause,
    togglePlayPause,
    stop,
    replayFromBeginning,
    seekTo,
    previousSession,
    nextSession,
  };
}
