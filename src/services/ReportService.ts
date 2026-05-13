/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { User, PregnancyInfo, DailyLog, WeightEntry, KickSession, Appointment } from '../types';
import { format } from 'date-fns';

export class ReportService {
  static generateReport(
    user: User,
    pregnancyInfo: PregnancyInfo,
    logs: DailyLog[],
    weightEntries: WeightEntry[],
    kickSessions: KickSession[],
    appointments: Appointment[]
  ) {
    const doc = new jsPDF();
    const lang = user.settings.language || 'en';
    const isKn = lang === 'kn';

    // Header
    doc.setFontSize(22);
    doc.setTextColor(255, 114, 159); // Brand Pink
    doc.text(isKn ? 'Pregnancy Journey Report' : 'Pregnancy Journey Report', 14, 20); // Fallback to English for now as Noto Sans Kannada is needed for true Support
    
    doc.setFontSize(10);
    doc.setTextColor(150);
    doc.text(`Generated on: ${format(new Date(), 'PPP p')}`, 14, 28);

    // Profile Summary
    doc.setFontSize(16);
    doc.setTextColor(0);
    doc.text('Profile Summary', 14, 45);
    
    const profileData = [
      ['Name', user.name],
      ['Baby Name', user.babyName || 'Not set'],
      ['Due Date', format(pregnancyInfo.dueDate, 'PPP')],
      ['Current Week', `${pregnancyInfo.weeks} Weeks, ${pregnancyInfo.days} Days`],
      ['Trimester', `${pregnancyInfo.trimester}`],
      ['Starting Weight', user.startWeight ? `${user.startWeight} kg` : 'Not recorded'],
    ];

    autoTable(doc, {
      startY: 50,
      head: [['Detail', 'Value']],
      body: profileData,
      theme: 'striped',
      headStyles: { fillColor: [255, 114, 159] }
    });

    // Recent Health Logs
    let currentY = (doc as any).lastAutoTable.finalY + 15;
    doc.setFontSize(16);
    doc.text('Recent Health Logs', 14, currentY);
    
    const logData = logs.slice(-15).reverse().map(log => [
      format(new Date(log.date), 'MMM d, yyyy'),
      log.weight ? `${log.weight} kg` : '-',
      log.mood || '-',
      log.symptoms.join(', ') || '-'
    ]);

    autoTable(doc, {
      startY: currentY + 5,
      head: [['Date', 'Weight', 'Mood', 'Symptoms']],
      body: logData,
      theme: 'grid',
      headStyles: { fillColor: [135, 196, 255] } // Brand Blue
    });

    // Kick Tracker Summary
    currentY = (doc as any).lastAutoTable.finalY + 15;
    if (currentY > 240) { doc.addPage(); currentY = 20; }
    doc.setFontSize(16);
    doc.text('Kick Counter Summary', 14, currentY);

    const kickData = kickSessions.slice(-10).reverse().map(s => [
      format(new Date(s.date), 'MMM d, h:mm a'),
      `${s.count} kicks`,
      `${Math.floor(s.duration / 60)}m ${s.duration % 60}s`
    ]);

    autoTable(doc, {
      startY: currentY + 5,
      head: [['Session Date', 'Count', 'Duration']],
      body: kickData,
      theme: 'striped',
      headStyles: { fillColor: [255, 114, 159] }
    });

    // Weight Progress
    currentY = (doc as any).lastAutoTable.finalY + 15;
    if (currentY > 240) { doc.addPage(); currentY = 20; }
    doc.setFontSize(16);
    doc.text('Weight Progress', 14, currentY);
    
    const weightData = weightEntries.slice(-10).reverse().map(w => [
      format(new Date(w.date), 'MMM d, yyyy'),
      `${w.weight} kg`
    ]);

    autoTable(doc, {
      startY: currentY + 5,
      head: [['Date', 'Weight']],
      body: weightData,
      theme: 'striped',
      headStyles: { fillColor: [135, 196, 255] }
    });

    // Upcoming Appointments
    currentY = (doc as any).lastAutoTable.finalY + 15;
    if (currentY > 240) { doc.addPage(); currentY = 20; }
    doc.setFontSize(16);
    doc.text('Upcoming Appointments', 14, currentY);

    const apptData = appointments
      .filter(a => new Date(a.date) >= new Date())
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(a => [
        format(new Date(a.date), 'PPP'),
        a.title,
        a.type.toUpperCase(),
        a.notes || '-'
      ]);

    autoTable(doc, {
      startY: currentY + 5,
      head: [['Date', 'Title', 'Type', 'Notes']],
      body: apptData,
      theme: 'grid',
      headStyles: { fillColor: [255, 114, 159] }
    });

    // Footer on each page
    const totalPages = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(180);
      doc.text(
        'Pregnancy Journey App - Your Personal Care Companion. This report is for information purposes and should be discussed with your physician.',
        doc.internal.pageSize.getWidth() / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: 'center' }
      );
    }

    doc.save(`Pregnancy_Report_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
  }
}
