import { useNetworkState } from 'expo-network';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getCachedHijriDate,
  saveCachedHijriDate,
} from '../services/offlineEditionStorage';
import { fetchHijriDate } from '../services/fetchHijriDate';
import type { HijriDateValue } from '../types';
import {
  addHijriDays,
  formatHijriDate,
  getDayDifference,
  getGregorianDateKey,
} from '../utils/hijriCalendar';

type HijriDateState = {
  gregorianDate: string;
  hijriDate: HijriDateValue | null;
  error: string;
};

export function useHijriDate(dayOffset: number) {
  const [retryCount, setRetryCount] = useState(0);
  const [state, setState] = useState<HijriDateState | null>(null);
  const networkState = useNetworkState();
  const isOnline =
    networkState.isInternetReachable ?? networkState.isConnected;
  const previousOnline = useRef<boolean | undefined>(undefined);

  useEffect(() => {
    if (previousOnline.current === false && isOnline === true) {
      setRetryCount((current) => current + 1);
    }
    if (isOnline !== undefined) {
      previousOnline.current = isOnline;
    }
  }, [isOnline]);

  useEffect(() => {
    let active = true;
    let refreshTimer: ReturnType<typeof setTimeout>;

    const refresh = async () => {
      const currentGregorianDate = new Date();
      const currentDateKey = getGregorianDateKey(currentGregorianDate);
      let hasCachedDate = false;
      let cacheReadError = '';

      try {
        const cached = await getCachedHijriDate();
        if (cached) {
          const cachedDayDifference = getDayDifference(
            cached.gregorianDate,
            currentDateKey,
          );
          if (cachedDayDifference !== null) {
            hasCachedDate = true;
            if (active) {
              setState({
                gregorianDate: currentDateKey,
                hijriDate: addHijriDays(
                  cached.hijriDate,
                  cachedDayDifference,
                ),
                error: '',
              });
            }
          } else {
            cacheReadError = ' The cached Gregorian date is invalid.';
          }
        }
      } catch (cause) {
        hasCachedDate = false;
        cacheReadError =
          cause instanceof Error
            ? ` Could not read the cached date: ${cause.message}`
            : ' Could not read the cached date.';
      }

      try {
        const hijriDate = await fetchHijriDate(currentGregorianDate);
        if (!active) return;
        setState({
          gregorianDate: currentDateKey,
          hijriDate,
          error: '',
        });
        try {
          await saveCachedHijriDate(currentDateKey, hijriDate);
        } catch (cause) {
          if (active) {
            setState((current) =>
              current?.gregorianDate === currentDateKey
                ? {
                    ...current,
                    error:
                      cause instanceof Error
                        ? `Could not cache the Hijri date: ${cause.message}`
                        : 'Could not cache the Hijri date on this device.',
                  }
                : current,
            );
          }
        }
      } catch (cause) {
        if (!active || hasCachedDate) return;
        setState((current) => {
          if (current?.hijriDate) return current;
          return {
            gregorianDate: currentDateKey,
            hijriDate: null,
            error:
              (cause instanceof Error
                ? `Could not load the Hijri date: ${cause.message}`
                : 'Could not load the Hijri date from AlAdhan.') +
              cacheReadError,
          };
        });
      }
    };

    const scheduleNextDayRefresh = () => {
      const tomorrow = new Date();
      tomorrow.setHours(24, 0, 3, 0);
      refreshTimer = setTimeout(() => {
        void refresh();
        scheduleNextDayRefresh();
      }, Math.max(1000, tomorrow.getTime() - Date.now()));
    };

    void refresh();
    scheduleNextDayRefresh();

    return () => {
      active = false;
      clearTimeout(refreshTimer);
    };
  }, [retryCount]);

  const retry = useCallback(() => {
    setRetryCount((current) => current + 1);
  }, []);

  const currentDateKey = getGregorianDateKey(new Date());
  const dayDifference = state
    ? getDayDifference(state.gregorianDate, currentDateKey)
    : null;
  const adjustedDate =
    state?.hijriDate && dayDifference !== null
      ? formatHijriDate(
          addHijriDays(state.hijriDate, dayDifference + dayOffset),
        )
      : null;

  return {
    date: adjustedDate,
    error: state?.error ?? '',
    loading: state === null,
    retry,
  };
}
