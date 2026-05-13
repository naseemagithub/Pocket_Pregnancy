/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { KickSession } from '../types';
import { Resource } from '../lib/resource';

/**
 * MatruSnehRepository handles data operations for Kick Logs.
 * This simulates the Android Repository pattern.
 */
export const MatruSnehRepository = {
  /**
   * Fetches kick logs as a Resource state.
   */
  async getKickLogs(): Promise<Resource<KickSession[]>> {
    try {
      // Simulate network/database delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const data = JSON.parse(localStorage.getItem('kick_sessions') || '[]');
      return Resource.success(data);
    } catch (error) {
      return Resource.error("Failed to load your kick logs. Please check your connection.");
    }
  },

  /**
   * Saves a new kick session.
   */
  async saveKickSession(session: KickSession): Promise<Resource<boolean>> {
    try {
      const existing = JSON.parse(localStorage.getItem('kick_sessions') || '[]');
      const updated = [session, ...existing];
      localStorage.setItem('kick_sessions', JSON.stringify(updated));
      return Resource.success(true);
    } catch (error) {
      return Resource.error("Could not save your session.");
    }
  }
};
