/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { addDays, differenceInWeeks, parseISO, differenceInDays } from 'date-fns';
import { PregnancyInfo } from '../types';

export class PregnancyCalculator {
  static PREGNANCY_DURATION_DAYS = 280;

  /**
   * Calculates all pregnancy milestones based on LMP
   * @param lmpDateStr ISO date string of Last Menstrual Period
   */
  static calculate(lmpDateStr: string): PregnancyInfo {
    const lmpDate = parseISO(lmpDateStr);
    const today = new Date();
    
    const elapsedDays = Math.max(0, differenceInDays(today, lmpDate));
    const weeks = Math.floor(elapsedDays / 7);
    const days = elapsedDays % 7;
    
    const percentage = Math.min(100, Math.round((elapsedDays / this.PREGNANCY_DURATION_DAYS) * 100));
    const dueDate = addDays(lmpDate, this.PREGNANCY_DURATION_DAYS);
    
    let trimester: 1 | 2 | 3 = 1;
    if (weeks >= 27) trimester = 3;
    else if (weeks >= 13) trimester = 2;
    
    return {
      weeks,
      days,
      totalDays: elapsedDays,
      dueDate,
      trimester,
      percentage
    };
  }
}
