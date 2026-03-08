import React, { useState, useEffect, useRef } from 'react';
import { Bluetooth, Smartphone, UserCircle, Lock, Tag, ShieldCheck, Eraser, XCircle, Download, Send, Info } from 'lucide-react';
import { BluetoothService } from './services/bluetoothService';
import { encodeComersData, decodeComersData } from './utils/comers';
import { ComersAccount, LogEntry } from './types/bluetooth';

const bt = new BluetoothService();

export default function App() {
  const [account, setAccount] = useState<ComersAccount>({
    user: 'samsung.comer', pass: 'share123', extra: 'galaxy@comers'
  });
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [status, setStatus] = useState<'idle' | 'active'>('idle');
  const logEndRef = useRef<HTMLDivElement>(null);
  const activeCharRef = useRef<BluetoothRemoteGATTCharacteristic | null>(null);

  const addLog = (message: string, type: LogEntry['type'] = 'info') => {
    setLogs(prev => [...prev, {
      id: Math.random().toString(36).substring(2, 11),
      message,
      timestamp: new Date(),
      type
    }]);
  };

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const handleShare = async () => {
    try {
      addLog('Preparing to share...', 'bluetooth');
      await bt.disconnect();
      const device = await bt.requestDevice();
      addLog(`Connected to ${device.name || 'Device'}`);
      await bt.connect();
      setStatus('active');
      
      const service = await bt.findService();
      const char = await bt.findCharacteristic(service, 'write');
      if (!char) throw new Error('No writable characteristic found');

      const payload = encodeComersData(account);
      const data = bt.encode(payload);
      
      if (char.properties.writeWithoutResponse) await char.writeValueWithoutResponse(data);
      else await char.writeValueWithResponse(data);

      addLog('Account shared successfully!', 'success');
    } catch (err: any) {
      addLog(err.message, 'error');
      setStatus('idle');
    }
  };

  const onDataReceived = (event: Event) => {
    const characteristic = event.target as BluetoothRemoteGATTCharacteristic;
    if (characteristic.value) {
      const raw = bt.decode(characteristic.value);
      const data = decodeComersData(raw);
      if (data.valid) {
        setAccount(data);
        addLog(`Received account: ${data.user}`, 'success');
      } else {
        addLog(`Raw data received: ${raw.substring(0, 20)}...`);
      }
    }
  };

  const handleReceive = async () => {
    try {
      addLog('Listening for account data...', 'bluetooth');
      await handleDisconnect();
      await bt.requestDevice();
      await bt.connect();
      setStatus('active');
      
      const service = await bt.findService();
      const char = await bt.findCharacteristic(service, 'notify');
      if (!char) throw new Error('No notification characteristic found');

      activeCharRef.current = char;
      await char.startNotifications();
      char.addEventListener('characteristicvaluechanged', onDataReceived);
    } catch (err: any) {
      addLog(err.message, 'error');
      setStatus('idle');
    }
  };

  const handleDisconnect = async () => {
    if (activeCharRef.current) {
      activeCharRef.current.removeEventListener('characteristicvaluechanged', onDataReceived);
      activeCharRef.current = null;
    }
    await bt.disconnect();
    setStatus('idle');
    addLog('Bluetooth disconnected', 'info');
  };

  return (
    <div className="min-h-screen bg-samsung-bg flex items-center justify-center p-4 font-sans text-samsung-dark">
      <div className="w-full max-w-md bg-white/80 backdrop-blur-2xl rounded-samsung shadow-2xl border border-white/50 p-8">
        <header className="flex items-center gap-3 mb-2">
          <div className="bg-gradient-to-br from-samsung-blue to-blue-700 p-2 rounded-2xl">
            <Bluetooth className="text-white w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Comers Share</h1>
        </header>

        <div className="inline-flex items-center gap-2 bg-slate-100 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
          <Smartphone size={16} />
          <span>Samsung Galaxy Compatible</span>
          <ShieldCheck size={16} className="text-green-600" />
        </div>

        <div className="space-y-4 bg-white/40 p-5 rounded-[32px] border border-white mb-6">
          <div className="flex items-center gap-3">
            <UserCircle size={20} className="text-slate-500" />
            <input 
              className="flex-1 bg-white border border-slate-200 rounded-full px-4 py-2 outline-none focus:ring-2 focus:ring-samsung-blue/20 transition-all"
              value={account.user} 
              onChange={e => setAccount({...account, user: e.target.value})} 
              placeholder="ID"
              aria-label="User ID"
            />
          </div>
          <div className="flex items-center gap-3">
            <Lock size={20} className="text-slate-500" />
            <input 
              type="password"
              className="flex-1 bg-white border border-slate-200 rounded-full px-4 py-2 outline-none focus:ring-2 focus:ring-samsung-blue/20 transition-all"
              value={account.pass} 
              onChange={e => setAccount({...account, pass: e.target.value})} 
              placeholder="Password"
              aria-label="Password"
            />
          </div>
          <div className="flex items-center gap-3">
            <Tag size={20} className="text-slate-500" />
            <input 
              className="flex-1 bg-white border border-slate-200 rounded-full px-4 py-2 outline-none focus:ring-2 focus:ring-samsung-blue/20 transition-all"
              value={account.extra} 
              onChange={e => setAccount({...account, extra: e.target.value})} 
              placeholder="Extra"
              aria-label="Extra Details"
            />
          </div>
        </div>

        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold flex items-center gap-2"><Bluetooth className="text-samsung-blue" size={18}/> Sync</h3>
          <span className={`px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
            status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-600'
          }`}>
            {status}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-3">
          <button onClick={handleShare} className="flex items-center justify-center gap-2 bg-samsung-blue text-white py-4 rounded-full font-bold shadow-lg shadow-blue-200 active:scale-95 transition-transform">
            <Send size={18} /> Share
          </button>
          <button onClick={handleReceive} className="flex items-center justify-center gap-2 bg-white border border-slate-300 py-4 rounded-full font-bold active:scale-95 transition-transform">
            <Download size={18} /> Receive
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <button onClick={handleDisconnect} className="flex items-center justify-center gap-2 bg-slate-50 border border-slate-200 py-3 rounded-full font-semibold text-sm active:scale-95">
            <XCircle size={16} /> Disconnect
          </button>
          <button onClick={() => setLogs([])} className="flex items-center justify-center gap-2 bg-slate-50 border border-slate-200 py-3 rounded-full font-semibold text-sm active:scale-95">
            <Eraser size={16} /> Clear Log
          </button>
        </div>

        <div className="bg-slate-900/5 rounded-3xl p-4 h-32 overflow-y-auto text-xs font-mono border border-white/50">
          {logs.length === 0 && <div className="text-slate-400 flex items-center gap-2"><Info size={14}/> Ready to sync...</div>}
          {logs.map(log => (
            <div key={log.id} className={`mb-1 ${log.type === 'error' ? 'text-red-600' : log.type === 'success' ? 'text-green-600' : 'text-slate-600'}`}>
              • {log.message}
            </div>
          ))}
          <div ref={logEndRef} />
        </div>

        <p className="mt-6 text-[10px] text-slate-400 leading-relaxed text-center">
          Secure P2P Transfer • Works on Samsung Internet & Chrome<br/>
          Requires HTTPS or Localhost for Web Bluetooth API.
        </p>
      </div>
    </div>
  );
}