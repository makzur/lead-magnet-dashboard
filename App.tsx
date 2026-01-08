
import React, { useState, useEffect } from 'react';
import Onboarding from './components/Onboarding';
import Assessment from './components/Assessment';
import Dashboard from './components/Dashboard';
import BrainLoader from './components/BrainLoader';
import AccessGate from './components/AccessGate';
import ErrorBoundary from './components/ErrorBoundary';
import { ViewState, User, Answers, AnalysisResult } from './types';
import { QUESTIONS, DEFAULT_RESOURCES } from './constants';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from './lib/supabaseClient';
import bcrypt from 'bcryptjs';
import { parseSupabaseJson, smartExtractValue, smartExtractScore } from './lib/dataHelpers';

const WEBHOOK_URL = 'https://n8n.srv1183501.hstgr.cloud/webhook/6938764a-b9dd-49c5-acc8-deac7f4f1753';


const App: React.FC = () => {
  const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
  const [view, setView] = useState<ViewState>('onboarding');
  const [user, setUser] = useState<User | null>(null);
  const [tempPassword, setTempPassword] = useState<string>('');
  const [answers, setAnswers] = useState<Answers>({});
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [debugLog, setDebugLog] = useState<string>('');

  // Check for existing authorization on mount (using sessionStorage for better security)
  useEffect(() => {
    const authStatus = sessionStorage.getItem('zls_authorized');
    if (authStatus === 'true') {
      setIsAuthorized(true);
    }
  }, []);

  const handleAuthorize = () => {
    setIsAuthorized(true);
    sessionStorage.setItem('zls_authorized', 'true');
  };

  const handleUserSignup = (newUser: User, pass: string) => {
    setUser(newUser);
    setTempPassword(pass);
    setView('assessment');
  };

  // Reusable polling logic
  const pollForAnalysis = (assessmentId: number) => {
    let isAnalysisComplete = false;
    let pollingInterval: any = null;
    let channel: any = null;
    let pollingTimeout: any = null;

    const processRowUpdate = (row: any) => {
      if (isAnalysisComplete) return;
      const isReady = row.status === 'completed' || row.status === 'finished' || row.status === 'done' || (row.efficiency_score !== null && row.efficiency_score !== undefined);
      if (isReady) {
        isAnalysisComplete = true;
        const result: AnalysisResult = {
          money_lost: smartExtractValue(row.money_lost, '$0', 'money'),
          time_wasted: smartExtractValue(row.time_wasted, '0 hours', 'time'),
          recommendation: smartExtractValue(row.ai_summary || row.recommendation, 'Complete system overhaul recommended.', 'text'),
          efficiency_score: smartExtractScore(row.efficiency_score),
          burnout_score: smartExtractScore(row.burnout_score),
          resources: parseSupabaseJson(row.resources, DEFAULT_RESOURCES),
          action_plan: parseSupabaseJson(row.action_plan, []),
          chart_data: parseSupabaseJson(row.chart_data, [])
        };
        setAnalysisResult(result);
        if (pollingInterval) clearInterval(pollingInterval);
        if (pollingTimeout) clearTimeout(pollingTimeout);
        if (channel) supabase.removeChannel(channel);

        // If we are already on dashboard, this just updates the data live!
        if (view !== 'dashboard') {
          setTimeout(() => {
            setView('dashboard');
            window.scrollTo(0, 0);
          }, 1000);
        }
      }
    };

    channel = supabase
      .channel(`assessment-${assessmentId}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'assessments', filter: `id=eq.${assessmentId}` }, (payload) => processRowUpdate(payload.new))
      .subscribe();

    pollingInterval = setInterval(async () => {
      if (isAnalysisComplete) return;
      const { data, error } = await supabase.from('assessments').select('*').eq('id', assessmentId).single();
      if (data && !error) processRowUpdate(data);
    }, 3000);

    // Timeout after 8 seconds
    pollingTimeout = setTimeout(() => {
      if (!isAnalysisComplete) {
        // Even if timeout happens, if we are already on dashboard (login case), we don't need to do anything drastic.
        // Just clean up.
        isAnalysisComplete = true;
        clearInterval(pollingInterval);
        if (channel) supabase.removeChannel(channel);
      }
    }, 8000);
  };

  const getFallbackResult = (): AnalysisResult => ({
    money_lost: "Calculating...",
    time_wasted: "Analyzing...",
    recommendation: "System analysis is pending. This dashboard will update automatically when complete.",
    efficiency_score: 0,
    burnout_score: 0,
    resources: DEFAULT_RESOURCES,
    action_plan: [
      { id: 101, title: "Analysis In Progress", priority: "High", explanation: "We are currently processing your inputs.", actionStep: "Wait", status: "Pending", implementation: "Check back shortly." }
    ],
    chart_data: []
  });

  const handleLogin = async (email: string, pass: string) => {
    setErrorMsg(null);
    try {
      const { data, error } = await supabase
        .from('assessments')
        .select('*')
        .eq('email', email)
        .order('created_at', { ascending: false })
        .limit(1);

      if (error) throw error;

      if (!data || data.length === 0) {
        throw new Error("Invalid email or password. Please try again.");
      }

      const row = data[0];

      // Verification Step using bcrypt
      const isMatch = await bcrypt.compare(pass, row.password);
      if (!isMatch) {
        throw new Error("Invalid email or password. Please try again.");
      }

      setUser({
        name: row.name,
        email: row.email,
        company: row.company
      });

      if (row.efficiency_score !== null) {
        const result: AnalysisResult = {
          money_lost: smartExtractValue(row.money_lost, '$0', 'money'),
          time_wasted: smartExtractValue(row.time_wasted, '0 hours', 'time'),
          recommendation: smartExtractValue(row.ai_summary || row.recommendation, 'Complete system overhaul recommended.', 'text'),
          efficiency_score: smartExtractScore(row.efficiency_score),
          burnout_score: smartExtractScore(row.burnout_score),
          resources: parseSupabaseJson(row.resources, DEFAULT_RESOURCES),
          action_plan: parseSupabaseJson(row.action_plan, []),
          chart_data: parseSupabaseJson(row.chart_data, [])
        };
        setAnalysisResult(result);
        setView('dashboard');
      } else {
        // INSTANT LOGIN: Load fallback dashboard immediately
        setAnalysisResult(getFallbackResult());
        setView('dashboard');
        // Poll quietly in background
        pollForAnalysis(row.id);
      }
    } catch (err: any) {
      throw err;
    }
  };

  const handleAssessmentComplete = async (results: Answers) => {
    setAnswers(results);
    setView('analyzing');
    setErrorMsg(null);

    if (!user) return;

    const readableAnswers: Record<string, string | number> = {};
    Object.entries(results).forEach(([key, val]) => {
      const qId = parseInt(key, 10);
      const question = QUESTIONS.find(q => q.id === qId);

      if (question) {
        if (question.type === 'binary') {
          // Handle both number 100 and string '100'
          readableAnswers[qId] = Number(val) === 100 ? 'Yes' : 'No';
        } else if (question.type === 'single-choice' && question.options) {
          // Loose comparison to handle string/number mismatches
          const match = question.options.find(opt => String(opt.value) === String(val));
          readableAnswers[qId] = match ? match.label : val;
        } else {
          readableAnswers[qId] = val;
        }
      } else {
        readableAnswers[qId] = val;
      }
    });

    try {
      // Hash password before storage
      const hashedPassword = await bcrypt.hash(tempPassword, 10);

      const { data: assessmentData, error: insertError } = await supabase
        .from('assessments')
        .insert({
          name: user.name,
          email: user.email,
          company: user.company,
          password: hashedPassword, // Save hashed password
          answers: readableAnswers,
          status: 'pending'
        })
        .select()
        .single();

      if (insertError) throw insertError;
      const assessmentId = assessmentData.id;

      await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: assessmentId,
          user: {
            name: user.name,
            email: user.email,
            company: user.company
          },
          answers: readableAnswers,
          mcp_connected: true
        })
      });

      // Start Polling for new assessment
      pollForAnalysis(assessmentId);

    } catch (err) {
      setErrorMsg("Connection to analysis engine failed. Please try again.");
    }
  };

  const handleLogout = () => {
    // Completely kill the secure master session on logout
    sessionStorage.removeItem('zls_authorized');
    setIsAuthorized(false);

    // Reset app state
    setUser(null);
    setTempPassword('');
    setAnswers({});
    setAnalysisResult(null);
    setView('onboarding');
  };

  if (!isAuthorized) {
    return <AccessGate onAuthorized={handleAuthorize} />;
  }

  return (
    <ErrorBoundary>
      <div className="text-slate-200 antialiased selection:bg-cyan-500 selection:text-white">
        <AnimatePresence mode="wait">
          {view === 'onboarding' && (
            <motion.div key="onboarding" exit={{ opacity: 0, filter: 'blur(10px)' }} className="w-full">
              <Onboarding onComplete={handleUserSignup} onLogin={handleLogin} />
            </motion.div>
          )}
          {view === 'assessment' && (
            <motion.div key="assessment" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="w-full">
              <Assessment onComplete={handleAssessmentComplete} />
            </motion.div>
          )}
          {view === 'analyzing' && (
            <motion.div key="analyzing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-screen w-full flex flex-col items-center justify-center bg-[#020617] relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-[#0f172a] to-black opacity-80" />
              <div className="relative z-10 flex flex-col items-center">
                <BrainLoader />
                {errorMsg && (
                  <div className="mt-8 text-red-500 bg-red-500/10 px-4 py-3 rounded-xl border border-red-500/20 text-center max-w-md backdrop-blur-md">
                    {errorMsg}
                  </div>
                )}
              </div>
            </motion.div>
          )}
          {view === 'dashboard' && (
            <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} className="w-full">
              <Dashboard user={user} answers={answers} apiResult={analysisResult} onLogout={handleLogout} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ErrorBoundary>
  );
};

export default App;
