import { Injectable, computed, inject, signal } from '@angular/core';

import { LocalStorageService } from './local-storage.service';

const HISTORY_KEY = 'history.tokens.v1';
const MAX_HISTORY_ENTRIES = 6;
const JWT_SHAPE = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*$/;

export interface HistoryEntry {
  readonly raw: string;
  readonly addedAt: number;
}

interface PersistedShape {
  readonly entries: HistoryEntry[];
}

/**
 * Tracks the most recent tokens the user has decoded. Entries are
 * deduplicated and capped to keep storage bounded.
 */
@Injectable({ providedIn: 'root' })
export class WorkspaceHistoryService {
  private readonly storage = inject(LocalStorageService);
  private readonly _entries = signal<HistoryEntry[]>(this.loadFromStorage());

  readonly entries = this._entries.asReadonly();
  readonly hasEntries = computed<boolean>(() => this._entries().length > 0);

  record(raw: string): void {
    const trimmed = raw.trim();
    if (trimmed.length === 0 || !JWT_SHAPE.test(trimmed)) {
      return;
    }

    const next: HistoryEntry[] = [
      { raw: trimmed, addedAt: Date.now() },
      ...this._entries().filter((entry) => entry.raw !== trimmed),
    ].slice(0, MAX_HISTORY_ENTRIES);

    this._entries.set(next);
    this.persist(next);
  }

  remove(raw: string): void {
    const next = this._entries().filter((entry) => entry.raw !== raw);
    this._entries.set(next);
    this.persist(next);
  }

  clear(): void {
    this._entries.set([]);
    this.storage.remove(HISTORY_KEY);
  }

  private persist(entries: HistoryEntry[]): void {
    this.storage.write<PersistedShape>(HISTORY_KEY, { entries });
  }

  private loadFromStorage(): HistoryEntry[] {
    const data = this.storage.read<PersistedShape>(HISTORY_KEY);
    if (!data || !Array.isArray(data.entries)) {
      return [];
    }
    return data.entries
      .filter(
        (entry): entry is HistoryEntry =>
          typeof entry === 'object' &&
          entry !== null &&
          typeof (entry as HistoryEntry).raw === 'string' &&
          typeof (entry as HistoryEntry).addedAt === 'number' &&
          JWT_SHAPE.test((entry as HistoryEntry).raw),
      )
      .slice(0, MAX_HISTORY_ENTRIES);
  }
}
