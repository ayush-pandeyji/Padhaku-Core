// src/app/teacher/page.tsx
'use client';

import React, { useState } from 'react';
import { UploadCloud, Award, Users, BookOpen, CheckCircle, FileText } from 'lucide-react';

export default function TeacherHome() {
  const [assignmentTopic, setAssignmentTopic] = useState('Process Synchronization');
  const [questionsCount, setQuestionsCount] = useState(5);
  const [generatedSheet, setGeneratedSheet] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const generateAssignment = () => {
    setLoading(true);
    setGeneratedSheet(null);
    setTimeout(() => {
      setGeneratedSheet(
        `Generated ${questionsCount} GATE level questions for topic "${assignmentTopic}":\n` +
        `1. Explain Peterson's solution for 2-process synchronization. Is it deadlock-free?\n` +
        `2. Solve Dining Philosophers state transition boundaries with semaphores.\n` +
        `3. Compare binary vs counting semaphores with state equations.`
      );
      setLoading(false);
    }, 1500);
  };

  const studentPerformance = [
    { name: 'Alice Smith', avgAccuracy: 88, completedQuizzes: 12 },
    { name: 'Bob Johnson', avgAccuracy: 64, completedQuizzes: 8 },
    { name: 'Charlie Davis', avgAccuracy: 42, completedQuizzes: 10 },
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass p-6 rounded-2xl border border-white/5 space-y-2">
          <div className="flex items-center space-x-2 text-muted-foreground text-xs font-semibold">
            <Users className="h-4 w-4 text-primary" />
            <span>Students Enrolled</span>
          </div>
          <p className="text-2xl font-extrabold text-white">128 Candidates</p>
          <span className="text-[10px] text-primary font-semibold">Class: CS-2026 Batch A</span>
        </div>

        <div className="glass p-6 rounded-2xl border border-white/5 space-y-2">
          <div className="flex items-center space-x-2 text-muted-foreground text-xs font-semibold">
            <BookOpen className="h-4 w-4 text-accent" />
            <span>Uploaded Study Notes</span>
          </div>
          <p className="text-2xl font-extrabold text-white">42 Documents</p>
          <span className="text-[10px] text-muted-foreground font-semibold">Latest: Disk scheduling scan models</span>
        </div>

        <div className="glass p-6 rounded-2xl border border-white/5 space-y-2">
          <div className="flex items-center space-x-2 text-muted-foreground text-xs font-semibold">
            <Award className="h-4 w-4 text-green-400" />
            <span>Class Average Accuracy</span>
          </div>
          <p className="text-2xl font-extrabold text-white">72.4%</p>
          <span className="text-[10px] text-green-400 font-semibold">Target class: 75% accuracy</span>
        </div>
      </div>

      {/* Main Action Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Left Column: AI Assignment Generator & Document Upload */}
        <div className="space-y-8">
          
          {/* AI Generator */}
          <div className="glass p-6 rounded-2xl border border-white/5 space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <UploadCloud className="h-5 w-5 text-primary" />
              <span>AI Assignment Generator</span>
            </h2>
            <div className="space-y-4">
              <div className="space-y-1.5 text-xs font-semibold text-white/95">
                <label className="text-muted-foreground">Topic Name</label>
                <input
                  type="text"
                  value={assignmentTopic}
                  onChange={(e) => setAssignmentTopic(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
                />
              </div>

              <div className="space-y-1.5 text-xs font-semibold text-white/95">
                <label className="text-muted-foreground">Number of Questions</label>
                <input
                  type="number"
                  value={questionsCount}
                  onChange={(e) => setQuestionsCount(Number(e.target.value))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
                />
              </div>

              <button
                onClick={generateAssignment}
                disabled={loading}
                className="w-full bg-primary hover:bg-primary/95 text-primary-foreground font-semibold rounded-xl py-3 text-sm transition-all cursor-pointer"
              >
                {loading ? 'Compiling Assignment...' : 'Generate and Schedule'}
              </button>
            </div>

            {generatedSheet && (
              <div className="p-4 bg-primary/5 rounded-xl border border-primary/10 text-xs text-white/90 whitespace-pre-line leading-relaxed font-mono mt-4">
                {generatedSheet}
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Class Student Performances & Weak Gaps */}
        <div className="glass p-6 rounded-2xl border border-white/5 space-y-4">
          <h2 className="text-lg font-bold text-white">Student Academic Performance List</h2>
          <div className="space-y-4">
            {studentPerformance.map((student, idx) => (
              <div key={idx} className="p-4 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between">
                <div className="space-y-1">
                  <span className="font-bold text-white text-sm">{student.name}</span>
                  <p className="text-[10px] text-muted-foreground">Quizzes completed: {student.completedQuizzes}</p>
                </div>
                <div className="text-right">
                  <span className={`text-xs font-mono font-bold uppercase px-3 py-1 rounded-full ${
                    student.avgAccuracy < 50
                      ? 'bg-destructive/10 text-destructive border border-destructive/20'
                      : student.avgAccuracy < 75
                      ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'
                      : 'bg-green-500/10 text-green-400 border border-green-500/20'
                  }`}>
                    {student.avgAccuracy}% accuracy
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
