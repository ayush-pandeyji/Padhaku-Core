// src/app/student/quiz/page.tsx
'use client';

import React, { useState } from 'react';
import { Award, Clock, ArrowRight, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';

interface Question {
  id: string;
  questionText: string;
  options: string[];
  correctIdx: number;
  explanation: string;
}

export default function QuizBattleConsole() {
  const questions: Question[] = [
    {
      id: 'q_1',
      questionText: 'Which disk scheduling protocol selects the request with the minimum seek time from the current head position?',
      options: ['SCAN', 'C-LOOK', 'SSTF (Shortest Seek Time First)', 'FIFO'],
      correctIdx: 2,
      explanation: 'SSTF selects requests with minimum seek time from current head position, but can lead to starvation.',
    },
    {
      id: 'q_2',
      questionText: 'In paginated memory management, what is the size of the physical address space if physical addresses are 32 bits?',
      options: ['4 GB', '2 GB', '16 GB', '1 GB'],
      correctIdx: 0,
      explanation: '2^32 bytes corresponds to 4 Gigabytes (GB) of physical memory space.',
    },
  ];

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const handleNext = () => {
    setSelectedIdx(null);
    setSubmitted(false);
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx(currentIdx + 1);
    } else {
      setQuizFinished(true);
    }
  };

  const submitChoice = () => {
    if (selectedIdx === null) return;
    setSubmitted(true);
    if (selectedIdx === questions[currentIdx].correctIdx) {
      setScore(score + 10);
    } else {
      setWrongCount(wrongCount + 1);
    }
  };

  const resetQuiz = () => {
    setCurrentIdx(0);
    setSelectedIdx(null);
    setSubmitted(false);
    setScore(0);
    setWrongCount(0);
    setQuizFinished(false);
  };

  const currentQuestion = questions[currentIdx];

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header Info */}
      <div className="glass p-6 rounded-2xl border border-white/5 flex justify-between items-center">
        <div className="flex items-center space-x-2 text-primary">
          <Award className="h-5 w-5 animate-pulse" />
          <span className="font-bold text-white">Adaptive Quiz Battle</span>
        </div>
        <div className="flex items-center space-x-4 text-xs font-mono">
          <span className="text-muted-foreground flex items-center space-x-1.5">
            <Clock className="h-4 w-4" />
            <span>Time: Unlimited</span>
          </span>
          <span className="text-primary font-bold">XP Score: {score}</span>
        </div>
      </div>

      {!quizFinished ? (
        <div className="glass p-8 rounded-3xl border border-white/5 space-y-6">
          <div className="flex justify-between items-center text-xs text-muted-foreground font-semibold">
            <span>Question {currentIdx + 1} of {questions.length}</span>
            <span className="text-yellow-500 font-mono">GATE Level / Negative Marking (-3.3 XP)</span>
          </div>

          {/* Question Text */}
          <h2 className="text-lg font-bold text-white leading-relaxed">
            {currentQuestion.questionText}
          </h2>

          {/* Options */}
          <div className="space-y-3 pt-2">
            {currentQuestion.options.map((opt, idx) => {
              let btnClass = 'w-full text-left p-4 rounded-xl border transition-all text-sm cursor-pointer ';
              if (submitted) {
                if (idx === currentQuestion.correctIdx) {
                  btnClass += 'bg-green-500/10 border-green-500 text-green-400 font-semibold';
                } else if (idx === selectedIdx) {
                  btnClass += 'bg-destructive/10 border-destructive text-destructive font-semibold';
                } else {
                  btnClass += 'bg-white/5 border-white/10 text-muted-foreground';
                }
              } else {
                btnClass += idx === selectedIdx
                  ? 'bg-primary/10 border-primary text-primary font-semibold'
                  : 'bg-white/5 border-white/10 text-white/95 hover:border-white/20';
              }

              return (
                <button
                  key={idx}
                  disabled={submitted}
                  onClick={() => setSelectedIdx(idx)}
                  className={btnClass}
                >
                  <div className="flex items-center justify-between">
                    <span>{opt}</span>
                    {submitted && idx === currentQuestion.correctIdx && <CheckCircle2 className="h-4 w-4 text-green-400" />}
                    {submitted && idx === selectedIdx && idx !== currentQuestion.correctIdx && <XCircle className="h-4 w-4 text-destructive" />}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Solution & Next actions */}
          <div className="pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-t border-white/5">
            {submitted && (
              <p className="text-xs text-muted-foreground max-w-md leading-relaxed">
                <strong>Solution Walkthrough:</strong> {currentQuestion.explanation}
              </p>
            )}
            <div className="sm:ml-auto">
              {!submitted ? (
                <button
                  onClick={submitChoice}
                  disabled={selectedIdx === null}
                  className="bg-primary hover:bg-primary/95 text-primary-foreground font-semibold px-6 py-3 rounded-xl text-sm disabled:opacity-40 transition-opacity cursor-pointer"
                >
                  Submit Answer
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="bg-white/10 hover:bg-white/15 text-white font-semibold px-6 py-3 rounded-xl text-sm flex items-center space-x-1.5 transition-all cursor-pointer"
                >
                  <span>{currentIdx + 1 === questions.length ? 'Finish' : 'Next Question'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Result Scorecard */
        <div className="glass p-8 rounded-3xl border border-white/5 text-center space-y-6 animate-fade-in">
          <Award className="h-14 w-14 text-yellow-500 mx-auto animate-bounce" />
          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-white">Quiz Completed Successfully!</h2>
            <p className="text-muted-foreground text-sm">Adaptive scorecard metrics based on active answers:</p>
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto pt-4 text-center">
            <div className="bg-white/5 p-4 rounded-xl border border-white/5">
              <span className="text-2xl font-extrabold text-primary">{score}</span>
              <p className="text-[10px] text-muted-foreground pt-1">XP Earned</p>
            </div>
            <div className="bg-white/5 p-4 rounded-xl border border-white/5">
              <span className="text-2xl font-extrabold text-white">{questions.length - wrongCount}</span>
              <p className="text-[10px] text-muted-foreground pt-1">Correct Answers</p>
            </div>
            <div className="bg-white/5 p-4 rounded-xl border border-white/5">
              <span className="text-2xl font-extrabold text-destructive">{wrongCount}</span>
              <p className="text-[10px] text-muted-foreground pt-1">Incorrect Answers</p>
            </div>
          </div>

          <div className="pt-6">
            <button
              onClick={resetQuiz}
              className="bg-primary hover:bg-primary/95 text-primary-foreground font-semibold px-6 py-3 rounded-xl text-sm flex items-center space-x-1.5 mx-auto cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Retry Practice Test</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
