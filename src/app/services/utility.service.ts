import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class UtilityService {
  constructor() {}

  toDate(value: unknown): Date | null {
    if (value instanceof Date) return value;
    if (typeof value === 'string' || typeof value === 'number') {
      const d = new Date(value);
      return Number.isFinite(d.getTime()) ? d : null;
    }
    return null;
  }

  pad2(n: number): string {
    return String(n).padStart(2, '0');
  }

  formatDateForInput(value: unknown): string {
    const d = this.toDate(value);
    if (!d) return '';
    return `${this.pad2(d.getDate())}.${this.pad2(
      d.getMonth() + 1
    )}.${d.getFullYear()}`;
  }

  parseDateFromInput(value: string): Date | null {
    const trimmed = (value ?? '').trim();
    const m = /^([0-3]?\d)\.([0-1]?\d)\.(\d{4})$/.exec(trimmed);
    if (!m) return null;

    const day = Number(m[1]);
    const month = Number(m[2]);
    const year = Number(m[3]);

    if (
      !Number.isFinite(day) ||
      !Number.isFinite(month) ||
      !Number.isFinite(year)
    ) {
      return null;
    }
    if (month < 1 || month > 12) return null;

    const d = new Date(year, month - 1, day);
    // Guard against JS date rollover (e.g. 32.01.2026)
    if (
      d.getFullYear() !== year ||
      d.getMonth() !== month - 1 ||
      d.getDate() !== day
    ) {
      return null;
    }
    return d;
  }
}
