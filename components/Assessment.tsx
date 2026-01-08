
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QUESTIONS } from '../constants';
import { Answers } from '../types';
import { ChevronRight, Check, ArrowRight, ChevronLeft } from 'lucide-react';

interface AssessmentProps {
  onComplete: (answers: Answers) => void;
}

const Assessment: React.FC<AssessmentProps> = ({ onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [textInput, setTextInput] = useState('');
  const [isLastStepComplete, setIsLastStepComplete] = useState(false);

  const currentQuestion = QUESTIONS[currentIndex];
  const progress = ((currentIndex + 1) / QUESTIONS.length) * 100;
  const isLastQuestion = currentIndex === QUESTIONS.length - 1;

  // Restore state when navigating back or forward
  useEffect(() => {
    // Restore Text Input
    if (currentQuestion.type === 'text') {
      setTextInput((answers[currentQuestion.id] as string) || '');
    }
  }, [currentIndex, currentQuestion, answers]);

  const advance = () => {
    if (!isLastQuestion) {
      setTimeout(() => {
        setCurrentIndex(prev => prev + 1);
      }, 250);
    } else {
      setIsLastStepComplete(true);
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setIsLastStepComplete(false); // Reset finish state if they go back
    }
  };

  const handleAnswer = (value: number | string, autoAdvance = true) => {
    // Overwrite answer for current question ID
    const newAnswers = { ...answers, [currentQuestion.id]: value };
    setAnswers(newAnswers);

    if (autoAdvance) {
      advance();
    }
  };

  const handleTextSubmit = () => {
    if (textInput.trim().length === 0) return;
    handleAnswer(textInput);
  };

  const handleFinish = () => {
    onComplete(answers);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-800 via-slate-950 to-black -z-10" />

      {/* Progress Bar */}
      <div className="absolute top-0 left-0 w-full h-2 bg-slate-900">
        <motion.div 
          className="h-full bg-zls-accent shadow-[0_0_15px_rgba(6,182,212,0.6)]"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>

      <div className="w-full max-w-2xl">
        <div className="mb-8 flex justify-between items-end">
          <div>
            <span className="text-zls-accent text-sm font-bold tracking-widest uppercase mb-1 block">
              Question {currentIndex + 1} of {QUESTIONS.length}
            </span>
            <h2 className="text-3xl font-bold text-white">{currentQuestion.category}</h2>
          </div>
          <span className="text-slate-500 font-mono">
            {currentIndex + 1 < 10 ? `0${currentIndex + 1}` : currentIndex + 1} / {QUESTIONS.length}
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="glass-panel p-8 rounded-2xl min-h-[400px] flex flex-col justify-center relative"
          >
            <p className="text-xl text-slate-200 mb-10 leading-relaxed">
              {currentQuestion.text}
            </p>

            {/* TEXT AREA RENDERER */}
            {currentQuestion.type === 'text' && (
              <div className="flex flex-col gap-6">
                <textarea
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder={currentQuestion.placeholder}
                  className="w-full h-40 bg-slate-800/50 border border-slate-700 rounded-xl p-4 text-white placeholder-slate-500 focus:outline-none focus:border-zls-accent focus:ring-1 focus:ring-zls-accent transition-all resize-none"
                />
                <button
                  onClick={handleTextSubmit}
                  disabled={textInput.trim().length === 0}
                  className="self-end px-8 py-3 bg-zls-accent hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-900 font-bold rounded-lg transition-colors flex items-center gap-2"
                >
                  Continue <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* SINGLE CHOICE RENDERER (CARDS) */}
            {currentQuestion.type === 'single-choice' && (
              <div className="grid grid-cols-1 gap-4">
                {currentQuestion.options?.map((option, idx) => {
                  const isSelected = answers[currentQuestion.id] === option.value;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleAnswer(option.value)}
                      className={`group relative flex items-center justify-between p-5 text-left border rounded-xl transition-all duration-200 ${
                        isSelected 
                          ? 'border-zls-accent bg-slate-800/80 shadow-[0_0_15px_rgba(6,182,212,0.2)]' 
                          : 'border-slate-700 bg-slate-800/50 hover:bg-slate-700/50 hover:border-zls-accent'
                      }`}
                    >
                      <span className={`font-medium transition-colors ${isSelected ? 'text-white' : 'text-slate-200 group-hover:text-white'}`}>
                        {option.label}
                      </span>
                      {isSelected ? (
                        <div className="w-5 h-5 rounded-full bg-zls-accent flex items-center justify-center text-slate-900">
                          <Check className="w-3 h-3" />
                        </div>
                      ) : (
                        <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-zls-accent transform group-hover:translate-x-1 transition-all" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* BINARY RENDERER */}
            {currentQuestion.type === 'binary' && (
              <div className="grid grid-cols-2 gap-6 h-40">
                <button
                  onClick={() => handleAnswer(100)} // YES
                  className={`h-full border-2 rounded-2xl flex flex-col items-center justify-center gap-3 transition-all group ${
                    answers[currentQuestion.id] === 100 
                      ? 'bg-emerald-500/20 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.2)]' 
                      : 'border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 hover:border-emerald-500'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                     answers[currentQuestion.id] === 100 ? 'bg-emerald-500 text-slate-900' : 'bg-emerald-500/20 text-emerald-500 group-hover:bg-emerald-500 group-hover:text-slate-900'
                  }`}>
                    <Check className="w-6 h-6" />
                  </div>
                  <span className="text-xl font-bold text-white">YES</span>
                  <span className="text-xs text-emerald-400 uppercase tracking-widest">Enable System</span>
                </button>

                <button
                  onClick={() => handleAnswer(0)} // NO
                  className={`h-full border-2 rounded-2xl flex flex-col items-center justify-center gap-3 transition-all group ${
                    answers[currentQuestion.id] === 0 
                      ? 'bg-red-500/20 border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.2)]' 
                      : 'border-red-500/30 bg-red-500/10 hover:bg-red-500/20 hover:border-red-500'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                     answers[currentQuestion.id] === 0 ? 'bg-red-500 text-white' : 'bg-red-500/20 text-red-500 group-hover:bg-red-500 group-hover:text-slate-900'
                  }`}>
                    <span className="text-lg font-bold">X</span>
                  </div>
                  <span className="text-xl font-bold text-white">NO</span>
                  <span className="text-xs text-red-400 uppercase tracking-widest">Keep Manual</span>
                </button>
              </div>
            )}
            
            {/* Global Navigation (Back Button) */}
            {currentIndex > 0 && !isLastStepComplete && (
               <div className="mt-8 pt-6 border-t border-slate-700/50 flex justify-start">
                  <button 
                    onClick={handleBack}
                    className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-sm font-bold uppercase tracking-wide group"
                  >
                    <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Back
                  </button>
               </div>
            )}

            {/* FINISH BUTTON - Pops in when last step is complete */}
            <AnimatePresence>
              {isLastStepComplete && (
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 20 }}
                  className="mt-8 pt-4 border-t border-slate-700/50 w-full"
                >
                  <div className="mb-4 text-center">
                    <button 
                      onClick={handleBack}
                      className="text-slate-500 hover:text-white text-sm mb-4 inline-flex items-center gap-1"
                    >
                      <ChevronLeft className="w-3 h-3" /> Review Answers
                    </button>
                  </div>
                  <button
                    onClick={handleFinish}
                    className="w-full group relative overflow-hidden bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 hover:from-cyan-400 hover:via-blue-400 hover:to-indigo-500 text-white font-black text-xl py-6 rounded-2xl shadow-[0_0_30px_rgba(6,182,212,0.4)] transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <span className="relative z-10 flex items-center justify-center gap-3">
                      FINISH & ANALYZE
                      <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                    </span>
                    {/* Shine Effect */}
                    <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent z-0" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Assessment;
