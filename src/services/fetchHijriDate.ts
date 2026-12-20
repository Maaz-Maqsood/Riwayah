import { isObject } from './isObject';
import type { HijriDateValue } from '../types';
import { requestWithTimeout } from './requestWithTimeout';

export async function fetchHijriDate(date: Date): Promise<HijriDateValue> {
  const formattedDate = [
    String(date.getDate()).padStart(2, '0'),
    String(date.getMonth() + 1).padStart(2, '0'),
    date.getFullYear(),
  ].join('-');
  return requestWithTimeout(
    `https://api.aladhan.com/v1/gToH/${formattedDate}`,
    async (response) => {
      if (!response.ok) {
        throw new Error(`AlAdhan returned HTTP ${response.status}.`);
      }

      const payload: unknown = await response.json();
      if (
        !isObject(payload) ||
        payload.code !== 200 ||
        !isObject(payload.data) ||
        !isObject(payload.data.hijri) ||
        typeof payload.data.hijri.day !== 'string' ||
        typeof payload.data.hijri.year !== 'string' ||
        !isObject(payload.data.hijri.month) ||
        typeof payload.data.hijri.month.en !== 'string' ||
        typeof payload.data.hijri.month.number !== 'number'
      ) {
        throw new Error('AlAdhan returned an invalid Hijri date.');
      }

      const hijriDate: HijriDateValue = {
        day: Number(payload.data.hijri.day),
        month: payload.data.hijri.month.number,
        monthName: payload.data.hijri.month.en,
        year: Number(payload.data.hijri.year),
      };
      if (
        !Number.isInteger(hijriDate.day) ||
        hijriDate.day < 1 ||
        hijriDate.day > 30 ||
        !Number.isInteger(hijriDate.month) ||
        hijriDate.month < 1 ||
        hijriDate.month > 12 ||
        !Number.isInteger(hijriDate.year) ||
        hijriDate.year < 1
      ) {
        throw new Error('AlAdhan returned an invalid Hijri date.');
      }
      return hijriDate;
    },
  );
}
