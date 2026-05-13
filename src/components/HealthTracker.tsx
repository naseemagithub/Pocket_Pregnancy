import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, Thermometer, Droplet, Clock, Plus, History, Trash2, TrendingUp, AlertCircle, Download, Share2 } from 'lucide-react';
import { format } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface HealthLog {
  id: string;
  type: 'bp' | 'glucose';
  systolic?: number;
  diastolic?: number;
  value?: number;
  unit: string;
  notes: string;
  timestamp: Date;
}

export const HealthTracker = ({ onBack }: { onBack: () => void }) => {
  const [activeTab, setActiveTab] = useState<'bp' | 'glucose'>('bp');
  const [logs, setLogs] = useState<HealthLog[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [systolic, setSystolic] = useState('');
  const [diastolic, setDiastolic] = useState('');
  const [glucose, setGlucose] = useState('');
  const [notes, setNotes] = useState('');

  const exportToCSV = () => {
    const headers = logs[0] ? Object.keys(logs[0]).join(',') : '';
    const rows = logs.map(log => {
      return `${log.id},${log.type},${log.systolic || ''},${log.diastolic || ''},${log.value || ''},${log.unit},"${log.notes}",${log.timestamp.toISOString()}`;
    }).join('\n');
    
    const csvContent = "data:text/csv;charset=utf-8," + "id,type,systolic,diastolic,value,unit,notes,timestamp\n" + rows;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `pregnancy_health_logs_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAddLog = () => {
    const newLog: HealthLog = {
      id: Date.now().toString(),
      type: activeTab,
      systolic: activeTab === 'bp' ? parseInt(systolic) : undefined,
      diastolic: activeTab === 'bp' ? parseInt(diastolic) : undefined,
      value: activeTab === 'glucose' ? parseFloat(glucose) : undefined,
      unit: activeTab === 'bp' ? 'mmHg' : 'mg/dL',
      notes,
      timestamp: new Date()
    };
    setLogs([newLog, ...logs]);
    setIsAdding(false);
    resetForm();
  };

  const resetForm = () => {
    setSystolic('');
    setDiastolic('');
    setGlucose('');
    setNotes('');
  };

  const chartData = logs
    .filter(l => l.type === activeTab)
    .reverse()
    .map(l => ({
      time: format(l.timestamp, 'HH:mm'),
      value: activeTab === 'bp' ? l.systolic : l.value
    }));

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="bg-white min-h-screen pb-24"
    >
      <div className="pt-12 pb-6 px-6 bg-white/80 backdrop-blur-md sticky top-0 z-20 border-b border-gray-50 flex items-center justify-between">
        <button onClick={onBack} className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center">
          <Activity className="text-brand-pink" size={20} />
        </button>
        <h2 className="text-sm font-black text-gray-800 uppercase tracking-widest">Health Monitor</h2>
        <div className="flex gap-2">
          {logs.length > 0 && (
            <button 
              onClick={exportToCSV}
              className="w-10 h-10 bg-brand-blue/20 text-brand-blue-dark rounded-full flex items-center justify-center"
            >
              <Download size={20} />
            </button>
          )}
          <button onClick={() => setIsAdding(true)} className="w-10 h-10 bg-brand-pink text-white rounded-full flex items-center justify-center">
            <Plus size={20} />
          </button>
        </div>
      </div>

      <div className="p-6">
        <div className="flex gap-2 mb-8">
          <button 
            onClick={() => setActiveTab('bp')}
            className={`flex-1 py-4 rounded-2xl flex flex-col items-center gap-2 transition-all border ${
              activeTab === 'bp' ? 'bg-brand-pink text-white border-brand-pink shadow-lg shadow-brand-pink/20' : 'bg-gray-50 text-gray-400 border-gray-100'
            }`}
          >
            <Activity size={18} />
            <span className="text-[10px] font-black uppercase tracking-widest">Blood Pressure</span>
          </button>
          <button 
            onClick={() => setActiveTab('glucose')}
            className={`flex-1 py-4 rounded-2xl flex flex-col items-center gap-2 transition-all border ${
              activeTab === 'glucose' ? 'bg-brand-pink text-white border-brand-pink shadow-lg shadow-brand-pink/20' : 'bg-gray-50 text-gray-400 border-gray-100'
            }`}
          >
            <Droplet size={18} />
            <span className="text-[10px] font-black uppercase tracking-widest">Glucose</span>
          </button>
        </div>

        {/* Chart Section */}
        {chartData.length > 0 && (
          <div className="soft-card mb-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <TrendingUp size={16} className="text-brand-pink" />
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Trends</span>
              </div>
              <span className="text-[10px] font-bold text-brand-pink bg-brand-pink/10 px-2 py-0.5 rounded uppercase">{activeTab}</span>
            </div>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <XAxis dataKey="time" hide />
                  <YAxis hide domain={['auto', 'auto']} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 20px rgba(0,0,0,0.05)', fontSize: '10px' }}
                  />
                  <Line type="monotone" dataKey="value" stroke="#ff729f" strokeWidth={3} dot={{ r: 4, fill: '#ff729f' }} animationDuration={1000} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* History */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <History size={16} className="text-gray-400" />
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">History Log</span>
          </div>
          {logs.filter(l => l.type === activeTab).map(log => (
            <motion.div 
              key={log.id} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center text-gray-400">
                  <Clock size={18} />
                </div>
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-black text-gray-800">
                      {log.type === 'bp' ? `${log.systolic}/${log.diastolic}` : log.value}
                    </span>
                    <span className="text-[10px] font-bold text-gray-400">{log.unit}</span>
                  </div>
                  <p className="text-[9px] font-bold text-gray-300 uppercase tracking-tight">{format(log.timestamp, 'MMM d, HH:mm')}</p>
                </div>
              </div>
              <button onClick={() => setLogs(logs.filter(l => l.id !== log.id))} className="text-gray-200 hover:text-red-400 transition-colors">
                <Trash2 size={16} />
              </button>
            </motion.div>
          ))}
          {logs.filter(l => l.type === activeTab).length === 0 && (
            <div className="text-center py-12 border-2 border-dashed border-gray-50 rounded-3xl">
              <Activity className="mx-auto text-gray-100 mb-3" size={32} />
              <p className="text-[10px] font-bold text-gray-300 uppercase tracking-[0.2em]">Start Tracking</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Log Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-50 flex items-end">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAdding(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="relative w-full bg-white rounded-t-[40px] p-8 shadow-2xl"
            >
              <div className="w-12 h-1.5 bg-gray-100 rounded-full mx-auto mb-8" />
              <h3 className="text-sm font-black text-gray-800 uppercase tracking-widest text-center mb-8">
                Log {activeTab === 'bp' ? 'Blood Pressure' : 'Glucose Level'}
              </h3>

              <div className="space-y-6">
                {activeTab === 'bp' ? (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[9px] font-bold text-gray-400 uppercase ml-2 mb-2 block">Systolic</label>
                      <input 
                        type="number" 
                        value={systolic} 
                        onChange={e => setSystolic(e.target.value)}
                        placeholder="120"
                        className="w-full bg-gray-50 border-none rounded-2xl p-4 text-center text-lg font-black"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-gray-400 uppercase ml-2 mb-2 block">Diastolic</label>
                      <input 
                        type="number" 
                        value={diastolic} 
                        onChange={e => setDiastolic(e.target.value)}
                        placeholder="80"
                        className="w-full bg-gray-50 border-none rounded-2xl p-4 text-center text-lg font-black"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="text-[9px] font-bold text-gray-400 uppercase ml-2 mb-2 block">Glucose (mg/dL)</label>
                    <input 
                      type="number" 
                      value={glucose} 
                      onChange={e => setGlucose(e.target.value)}
                      placeholder="95"
                      className="w-full bg-gray-50 border-none rounded-2xl p-4 text-center text-lg font-black"
                    />
                  </div>
                )}

                <button 
                  onClick={handleAddLog}
                  className="w-full bg-brand-pink text-white py-5 rounded-3xl font-black uppercase text-xs tracking-widest shadow-xl shadow-brand-pink/20 hover:scale-[0.98] active:scale-95 transition-all"
                >
                  Save to Record
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
