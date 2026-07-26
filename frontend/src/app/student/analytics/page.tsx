// src/app/student/analytics/page.tsx
'use client';

import React from 'react';
import { BarChart3, TrendingUp, CheckCircle, Target, Award } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar } from 'recharts';

export default function AnalyticsDashboard() {
  const chartData = [
    { name: 'Mon', studyHours: 3.5, accuracy: 65 },
    { name: 'Tue', studyHours: 4.8, accuracy: 72 },
    { name: 'Wed', studyHours: 2.0, accuracy: 68 },
    { name: 'Thu', studyHours: 6.2, accuracy: 80 },
    { name: 'Fri', studyHours: 5.0, accuracy: 85 },
    { name: 'Sat', studyHours: 7.5, accuracy: 90 },
    { name: 'Sun', studyHours: 4.0, accuracy: 78 },
  ];

  const topics = [
    { subject: 'Operating Systems', topicName: 'Process Sync & Semaphores', status: 'weak', score: 45 },
    { subject: 'Algorithms', topicName: 'Dynamic Programming', status: 'improving', score: 68 },
    { subject: 'Computer Networks', topicName: 'IP Addressing & Routing', status: 'strong', score: 92 },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Overview Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        <div className="glass p-6 rounded-2xl border border-white/5 space-y-2">
          <div className="flex items-center space-x-2 text-muted-foreground text-xs font-semibold">
            <ClockIcon />
            <span>Total Study Hours</span>
          </div>
          <p className="text-2xl font-extrabold text-white">33.0 Hrs</p>
          <span className="text-[10px] text-green-400 font-semibold">+12% increase this week</span>
        </div>

        <div className="glass p-6 rounded-2xl border border-white/5 space-y-2">
          <div className="flex items-center space-x-2 text-muted-foreground text-xs font-semibold">
            <Target className="h-4 w-4" />
            <span>Average Quiz Accuracy</span>
          </div>
          <p className="text-2xl font-extrabold text-primary">78.5%</p>
          <span className="text-[10px] text-green-400 font-semibold">+5% improvement</span>
        </div>

        <div className="glass p-6 rounded-2xl border border-white/5 space-y-2">
          <div className="flex items-center space-x-2 text-muted-foreground text-xs font-semibold">
            <Award className="h-4 w-4 text-accent" />
            <span>Mock Test Rank</span>
          </div>
          <p className="text-2xl font-extrabold text-white">#14</p>
          <span className="text-[10px] text-muted-foreground font-semibold">Out of 1,250 batch candidates</span>
        </div>

        <div className="glass p-6 rounded-2xl border border-white/5 space-y-2">
          <div className="flex items-center space-x-2 text-muted-foreground text-xs font-semibold">
            <CheckCircle className="h-4 w-4 text-green-400" />
            <span>Syllabus Completed</span>
          </div>
          <p className="text-2xl font-extrabold text-white">62.0%</p>
          <span className="text-[10px] text-primary font-semibold">On track to finish in 25 days</span>
        </div>
      </div>

      {/* Recharts Performance Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Study Hours Progression */}
        <div className="glass p-6 rounded-2xl border border-white/5 space-y-4">
          <div className="flex justify-between items-center">
            <span className="font-bold text-white text-sm">Weekly Study Hours</span>
            <span className="text-[10px] bg-primary/10 text-primary px-2.5 py-1 rounded-full font-mono font-semibold">Active Tracker</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a35" />
                <XAxis dataKey="name" stroke="#6b7280" fontSize={11} />
                <YAxis stroke="#6b7280" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#1a1a24', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px' }} />
                <Line type="monotone" dataKey="studyHours" stroke="#00f3ff" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quiz Accuracy Progression */}
        <div className="glass p-6 rounded-2xl border border-white/5 space-y-4">
          <div className="flex justify-between items-center">
            <span className="font-bold text-white text-sm">Average Accuracy (%)</span>
            <span className="text-[10px] bg-accent/10 text-accent px-2.5 py-1 rounded-full font-mono font-semibold">Accuracy Model</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a35" />
                <XAxis dataKey="name" stroke="#6b7280" fontSize={11} />
                <YAxis stroke="#6b7280" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#1a1a24', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px' }} />
                <Bar dataKey="accuracy" fill="#bf7af0" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Weak & Strong Topics Tracker */}
      <div className="glass p-6 rounded-2xl border border-white/5 space-y-4">
        <h2 className="text-lg font-bold text-white">Syllabus Topic Mastery Tracker</h2>
        <div className="space-y-4">
          {topics.map((t, idx) => (
            <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 gap-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono tracking-wider font-semibold uppercase text-muted-foreground">{t.subject}</span>
                <p className="text-sm font-bold text-white">{t.topicName}</p>
              </div>

              <div className="flex items-center space-x-6">
                {/* Status Pill */}
                <span className={`text-[10px] font-mono font-bold uppercase px-3 py-1 rounded-full ${
                  t.status === 'weak'
                    ? 'bg-destructive/10 text-destructive border border-destructive/20'
                    : t.status === 'improving'
                    ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'
                    : 'bg-green-500/10 text-green-400 border border-green-500/20'
                }`}>
                  {t.status}
                </span>

                {/* Score bar */}
                <div className="w-32 flex items-center space-x-2">
                  <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${t.status === 'weak' ? 'bg-destructive' : t.status === 'improving' ? 'bg-yellow-500' : 'bg-green-400'}`} style={{ width: `${t.score}%` }} />
                  </div>
                  <span className="text-xs font-mono font-semibold text-white">{t.score}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ClockIcon() {
  return (
    <svg className="h-4 w-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
