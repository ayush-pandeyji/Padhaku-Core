// src/app/student/page.tsx
'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Award, BookOpen, Clock, AlertTriangle, ArrowRight, CheckCircle2, ChevronRight } from 'lucide-react';

export default function StudentDashboard() {
  const router = useRouter();

  const dailyGoals = [
    { text: 'Complete revision of Chapter 1 concepts', done: true },
    { text: 'Solve 5 PYQ numericals for operating systems', done: false },
    { text: 'Take 10 questions practice quiz', done: false },
  ];

  const recommendations = [
    { type: 'pyq', title: 'Solve Synchronization PYQ Paper', reasoning: 'Targeting weak accuracy (45%) in OS.', path: '/student/pyqs' },
    { type: 'quiz', title: 'Take Page Table Address Translation Quiz', reasoning: 'Recommended to bridge address ratio gaps.', path: '/student/quiz' },
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Welcome Banner */}
      <div className="glass border border-white/5 p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
        
        <div className="space-y-2 z-10">
          <h1 className="text-3xl font-extrabold text-white">Welcome back, Scholar!</h1>
          <p className="text-muted-foreground text-sm max-w-lg">
            Your numerical accuracy in **Network Theory** and **Operating Systems** improved by **18%** this week. Let's keep it up!
          </p>
        </div>

        <button
          onClick={() => router.push('/student/ai-tutor')}
          className="glass bg-primary text-primary-foreground hover:bg-primary/90 px-6 py-3 rounded-xl text-sm font-semibold tracking-tight shadow-lg shadow-primary/10 transition-all flex items-center space-x-2 z-10 cursor-pointer"
        >
          <span>Resume Tutoring</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Goals, Recommendations, Weak Chapters */}
        <div className="md:col-span-2 space-y-8">
          
          {/* Today's Goals */}
          <div className="glass border border-white/5 p-6 rounded-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <span className="font-bold text-white">Today's Study Plan</span>
              <span className="text-xs text-muted-foreground font-semibold">1 / 3 Completed</span>
            </div>
            <div className="space-y-3">
              {dailyGoals.map((goal, idx) => (
                <div key={idx} className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/5 text-sm text-white/90">
                  <div className="flex items-center space-x-3">
                    <CheckCircle2 className={`h-5 w-5 ${goal.done ? 'text-primary' : 'text-muted-foreground/40'}`} />
                    <span className={goal.done ? 'line-through text-muted-foreground' : ''}>{goal.text}</span>
                  </div>
                  {!goal.done && (
                    <button
                      onClick={() => router.push('/student/ai-tutor')}
                      className="text-xs text-primary font-semibold hover:underline"
                    >
                      Start
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* AI recommendations */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white">AI Personal Recommendations</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {recommendations.map((rec, idx) => (
                <div key={idx} className="glass p-6 rounded-2xl border border-white/5 space-y-4 flex flex-col justify-between hover:border-primary/20 transition-all group">
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono tracking-wider font-semibold uppercase bg-primary/10 text-primary px-2.5 py-1 rounded-full">
                      {rec.type}
                    </span>
                    <h3 className="font-bold text-white text-sm group-hover:text-primary transition-colors">{rec.title}</h3>
                    <p className="text-muted-foreground text-xs leading-relaxed">{rec.reasoning}</p>
                  </div>
                  <button
                    onClick={() => router.push(rec.path)}
                    className="text-xs font-semibold text-white/90 flex items-center space-x-1.5 hover:text-primary pt-2 cursor-pointer"
                  >
                    <span>Launch Resource</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Streaks, Achievements & Weak Gaps */}
        <div className="space-y-8">
          
          {/* Level Progress */}
          <div className="glass p-6 rounded-2xl border border-white/5 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-muted-foreground">Scholar Level 2</span>
              <span className="text-xs font-mono text-primary font-semibold">1,450 / 2,000 XP</span>
            </div>
            <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full" style={{ width: '72%' }} />
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Earn **550 XP** more to unlock **Level 3 Scholar** and claim the consistent learning badge!
            </p>
          </div>

          {/* Weak Gaps Alert */}
          <div className="glass p-6 rounded-2xl border border-white/5 space-y-4">
            <div className="flex items-center space-x-2 text-yellow-500">
              <AlertTriangle className="h-5 w-5" />
              <span className="font-bold text-white text-sm">Learning Gaps Detected</span>
            </div>
            <div className="space-y-3">
              <div className="p-3 bg-yellow-500/5 rounded-xl border border-yellow-500/10 space-y-1">
                <span className="text-xs font-bold text-white">Disk Scheduling Algorithms</span>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Your accuracy falls below 50% in calculation-heavy seek-time numericals.
                </p>
              </div>
              <div className="p-3 bg-yellow-500/5 rounded-xl border border-yellow-500/10 space-y-1">
                <span className="text-xs font-bold text-white">Mutual Exclusion Protocols</span>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Struggling with semaphore state boundary calculations.
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
