/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LocalNotifications } from '@capacitor/local-notifications';
import { Appointment } from '../types';

export class ReminderService {
  static async request() {
    return await LocalNotifications.requestPermissions();
  }

  static async scheduleAppointmentReminder(appointment: Appointment) {
    const date = new Date(appointment.date);
    // Schedule for 8:00 AM on the day of the appointment
    date.setHours(8, 0, 0, 0);

    // If date is in the past, don't schedule
    if (date.getTime() < Date.now()) return;

    await LocalNotifications.schedule({
      notifications: [
        {
          title: `Appointment Today: ${appointment.title}`,
          body: `Don't forget your ${appointment.type} today! Check your app for notes.`,
          id: parseInt(appointment.id.substring(appointment.id.length - 8)), // Unique ID from timestamp
          schedule: { at: date },
          sound: undefined,
          attachments: [],
          actionTypeId: '',
          extra: null
        }
      ]
    });
    
    console.log(`[Reminder Service] Scheduled reminder for: ${appointment.title} on ${date.toLocaleString()}`);
  }

  static async clearAll() {
    const status = await LocalNotifications.getPending();
    if (status.notifications.length > 0) {
      await LocalNotifications.cancel(status);
    }
  }
}
