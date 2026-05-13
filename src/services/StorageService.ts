/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export class StorageService {
  private static PREFIX = 'amma_tracker_';

  static save<T>(key: string, data: T): void {
    try {
      localStorage.setItem(this.PREFIX + key, JSON.stringify(data));
    } catch (e) {
      console.error('Error saving to storage', e);
    }
  }

  static get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(this.PREFIX + key);
      return item ? JSON.parse(item) : null;
    } catch (e) {
      console.error('Error reading from storage', e);
      return null;
    }
  }

  static remove(key: string): void {
    localStorage.removeItem(this.PREFIX + key);
  }
}
