// src/app/student/pyqs/page.tsx
'use client';

import React, { useState } from 'react';
import { apiFetch } from '../../../lib/api-client';
import { Search, Filter, BookOpen, Clock, BarChart, FileText } from 'lucide-react';

interface PyqResponse {
  papers: Array<{
    id: string;
    subject: string;
    year: number;
    questionText: string;
    predictedWeightage?: string;
    repetitionCount: number;
  }>;
}

export default function PyqBrowserConsole() {
  const [subject, setSubject] = useState('Operating Systems');
  const [year, setYear] = useState('2024');
  const [topic, setTopic] = useState('Process Management');
  const [papers, setPapers] = useState<PyqResponse['papers']>([
    { id: 'pyq_1', subject: 'Operating Systems', year: 2024, questionText: 'Explain Bankers Algorithm for deadlock prevention with numerical values.', predictedWeightage: 'High (85% repetition probability)', repetitionCount: 4 },
    { id: 'pyq_2', subject: 'Operating Systems', year: 2023, questionText: 'Derive seek time metrics for SSTF vs SCAN disk scheduling protocols.', predictedWeightage: 'Medium (55% repetition probability)', repetitionCount: 2 },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadPapers = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch<PyqResponse>(`/v1/competitive/pyqs?subject=${encodeURIComponent(subject)}&year=${year}`);
      if (res && res.papers) {
        setPapers(res.papers);
      }
    } catch (err) {
      setError('Connection failed. Rendering local syllabus papers.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header and filters */}
      <div className="glass p-6 rounded-2xl border border-white/5 space-y-6">
        <div className="flex items-center space-x-2 text-primary">
          <BookOpen className="h-5 w-5" />
          <h1 className="text-xl font-bold text-white">Syllabus PYQs Browser</h1>
        </div>

        {/* Filter Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs font-semibold text-white/90">
          <div className="space-y-1.5">
            <label className="text-muted-foreground">Subject</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none"
            >
              <option value="Operating Systems">Operating Systems</option>
              <option value="Computer Networks">Computer Networks</option>
              <option value="Algorithms">Algorithms & Data Structures</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-muted-foreground">Year</label>
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none"
            >
              <option value="2024">2024 Papers</option>
              <option value="2023">2023 Papers</option>
              <option value="2022">2022 Papers</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-muted-foreground">Topic</label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none"
            >
              <option value="Process Management">Process Management</option>
              <option value="Memory Virtualization">Memory Virtualization</option>
              <option value="Disk Scheduling">Disk Scheduling</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={loadPapers}
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/95 text-primary-foreground font-semibold rounded-xl py-3 text-sm flex items-center justify-center space-x-2 cursor-pointer"
            >
              <Search className="h-4 w-4" />
              <span>Search Papers</span>
            </button>
          </div>
        </div>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {papers.map((paper, idx) => (
          <div key={idx} className="glass p-6 rounded-2xl border border-white/5 space-y-6 flex flex-col justify-between hover:border-primary/20 transition-all group">
            
            <div className="space-y-4">
              {/* Card Meta */}
              <div className="flex justify-between items-center text-[10px] font-mono font-semibold">
                <span className="bg-primary/10 text-primary px-2.5 py-1 rounded-full uppercase">
                  {paper.subject}
                </span>
                <span className="text-muted-foreground flex items-center space-x-1">
                  <Clock className="h-3 w-3" />
                  <span>Year: {paper.year}</span>
                </span>
              </div>

              {/* Question Text */}
              <p className="text-sm font-bold text-white leading-relaxed">
                {paper.questionText}
              </p>

              {/* Repetitive Info */}
              <div className="flex items-center space-x-4 text-xs">
                <span className="text-muted-foreground flex items-center space-x-1.5">
                  <BarChart className="h-3.5 w-3.5 text-accent" />
                  <span>Repeated: {paper.repetitionCount} times</span>
                </span>
              </div>
            </div>

            {/* Repetitive Prediction Box */}
            {paper.predictedWeightage && (
              <div className="p-3 bg-primary/5 rounded-xl border border-primary/10 text-xs text-primary leading-relaxed">
                <strong>AI Prediction:</strong> {paper.predictedWeightage}
              </div>
            )}

            <button
              onClick={() => alert(`Opening comprehensive solutions for Question ID: ${paper.id}`)}
              className="w-full bg-white/5 hover:bg-white/10 text-white font-semibold border border-white/10 rounded-xl py-2.5 text-xs transition-all cursor-pointer flex items-center justify-center space-x-1.5"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>View Resolved Solution</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
