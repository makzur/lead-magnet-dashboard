import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, ShieldAlert, ArrowRight, Sparkles, ShieldCheck, AlertCircle, Settings } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

interface AccessGateProps {
  onAuthorized: () => void;
}

const MAX_ATTEMPTS = 3;
const LOCKOUT_DURATION = 30; // seconds

const AccessGate: React.FC<AccessGateProps> = ({ onAuthorized }) => {
  const [inputKey, setInputKey] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [lockoutTimer, setLockoutTimer] = useState(0);

  // Handle Lockout Timer
  useEffect(() => {
    let timer: any;
    if (lockoutTimer > 0) {
      timer = setInterval(() => {
        setLockoutTimer((prev) => prev - 1);
      }, 1000);
    } else if (lockoutTimer === 0 && attempts >= MAX_ATTEMPTS) {
      setAttempts(0); // Reset attempts after lockout
    }
    return () => clearInterval(timer);
  }, [lockoutTimer, attempts]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockoutTimer > 0 || loading) return;

    setError(null);
    setLoading(true);

    try {
      // UX Delay to make the "scanning" feel substantial
      const uxTimer = new Promise(resolve => setTimeout(resolve, 1200));

      // Execute the server-side RPC verification
      const { data, error: rpcError } = await supabase.rpc('verify_access_key', { 
        input_key: inputKey.trim() 
      });

      await uxTimer;

      if (rpcError) {
        // Handle specific database schema errors
        if (rpcError.code === '42P01') {
          setError("Database Error: Table 'app_secrets' missing. Please run the SQL setup script in Supabase.");
        } else if (rpcError.code === 'PGRST202') {
          setError("Database Error: Function 'verify_access_key' not found. Please check your Supabase RPC setup.");
        } else {
          setError("Verification protocol failed. Check system logs.");
        }
        setLoading(false);
        return;
      }

      if (data === true) {
        onAuthorized();
      } else {
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);
        setError("invalid_key");
        setLoading(false);
        
        if (newAttempts >= MAX_ATTEMPTS) {
          setLockoutTimer(LOCKOUT_DURATION);
        }
      }
    } catch (err) {
      console.error("Security handshake error:", err);
      setError("Critical system handshake failure.");
      setLoading(false);
    }
  };

  const isLocked = lockoutTimer > 0;
  const isConfigError = error && error.includes("Database Error");

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#020617] relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-transparent to-transparent opacity-50" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-cyan-500/5 rounded-full blur-[120px]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md px-6"
      >
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-[2rem] bg-slate-900/80 border border-slate-800 shadow-2xl mb-8 relative group">
            <div className={`absolute inset-0 rounded-[2rem] blur-xl transition-all duration-500 ${isLocked || isConfigError ? 'bg-red-500/20' : 'bg-cyan-500/10 group-hover:bg-cyan-500/20'}`} />
            <AnimatePresence mode="wait">
              {isLocked || isConfigError ? (
                <motion.div key="lock-alert" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }}>
                  <ShieldAlert className="w-10 h-10 text-red-500" />
                </motion.div>
              ) : (
                <motion.div key="lock-normal" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }}>
                  <Lock className={`w-10 h-10 ${error ? 'text-red-400' : 'text-cyan-400'}`} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          <h1 className="text-4xl font-black text-white tracking-tighter mb-3">ZENITH PORTAL</h1>
          <div className="flex items-center justify-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-500 animate-pulse" />
            <p className="text-slate-500 font-bold text-[10px] uppercase tracking-[0.3em]">
              Encrypted Access Control
            </p>
          </div>
        </div>

        <div className="glass-panel p-8 rounded-[2.5rem] border border-slate-800 shadow-2xl relative overflow-hidden">
          {loading && (
            <motion.div 
              initial={{ top: 0 }} 
              animate={{ top: '100%' }} 
              transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
              className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent z-20 opacity-50" 
            />
          )}

          <form onSubmit={handleVerify} className="space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between items-center px-1">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Access Credentials</label>
                {!isConfigError && (
                  <div className="flex gap-1">
                      {[...Array(MAX_ATTEMPTS)].map((_, i) => (
                          <div key={i} className={`h-1 w-3 rounded-full transition-colors ${i < attempts ? 'bg-red-500' : 'bg-slate-800'}`} />
                      ))}
                  </div>
                )}
              </div>
              <div className="relative">
                <input
                  type="password"
                  disabled={isLocked || loading || isConfigError}
                  value={inputKey}
                  onChange={(e) => setInputKey(e.target.value)}
                  placeholder={isConfigError ? "SYSTEM CONFIG ERROR" : isLocked ? "LOCKDOWN ACTIVE" : "ENTER SECURITY KEY"}
                  className={`w-full bg-slate-950/80 border ${isLocked || isConfigError ? 'border-red-900/50 text-red-900 placeholder-red-900' : error ? 'border-red-500/50 focus:ring-red-500/20' : 'border-slate-800 focus:ring-cyan-500/20'} rounded-2xl py-5 px-6 text-white placeholder-slate-800 focus:outline-none focus:ring-4 transition-all text-center tracking-[0.2em] font-bold text-sm`}
                  autoFocus
                />
              </div>
            </div>

            <AnimatePresence>
              {(error || isLocked) && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className={`border rounded-2xl p-4 flex items-start gap-3 ${isConfigError ? 'bg-red-950/40 border-red-500/40 text-red-400' : isLocked ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-orange-500/10 border-orange-500/20 text-orange-400'}`}
                >
                  {isConfigError ? <Settings className="w-4 h-4 shrink-0 mt-0.5" /> : isLocked ? <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /> : <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />}
                  <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase tracking-widest">
                      {isConfigError ? 'Configuration Required' : isLocked ? `System Lockout: ${lockoutTimer}s` : 'Access Denied'}
                    </p>
                    <p className="text-[10px] font-medium leading-relaxed opacity-80">
                      {isConfigError 
                        ? error 
                        : isLocked 
                        ? 'Too many failed attempts. Security protocol engaged.' 
                        : `Invalid operator key. ${MAX_ATTEMPTS - attempts} attempts remaining.`}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={loading || inputKey.length === 0 || isLocked || isConfigError}
              className={`w-full relative overflow-hidden font-black text-xs uppercase tracking-[0.2em] py-5 rounded-2xl transition-all flex items-center justify-center gap-2 group ${isLocked || isConfigError ? 'bg-slate-900 text-slate-700 cursor-not-allowed' : 'bg-white text-slate-950 hover:bg-cyan-50 active:scale-[0.98]'}`}
            >
              <span className="relative z-10 flex items-center gap-2">
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    Authenticating
                  </>
                ) : isConfigError ? (
                  <>Setup Required</>
                ) : isLocked ? (
                  <>Locked Down</>
                ) : (
                  <>
                    Request Clearance
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </span>
            </button>
          </form>
        </div>

        <div className="mt-10 flex flex-col items-center gap-4">
            <div className="flex items-center gap-4 opacity-30">
                <ShieldCheck className="w-4 h-4 text-slate-500" />
                <div className="h-px w-20 bg-slate-800" />
                <Sparkles className="w-4 h-4 text-slate-500" />
                <div className="h-px w-20 bg-slate-800" />
                <Lock className="w-4 h-4 text-slate-500" />
            </div>
            <p className="text-center text-slate-600 text-[10px] font-bold uppercase tracking-[0.4em]">
              Identity & Access Management v4.2
            </p>
        </div>
      </motion.div>
    </div>
  );
};

export default AccessGate;