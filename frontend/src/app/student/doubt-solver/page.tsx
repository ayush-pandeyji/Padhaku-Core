// src/app/student/doubt-solver/page.tsx
'use client';

import React, { useState } from 'react';
import { apiFetch } from '../../../lib/api-client';
import { Sparkles, Terminal, FileText, CheckCircle2, AlertCircle } from 'lucide-react';

interface DoubtResponse {
  doubt: {
    id: string;
    resolvedExplanation: string;
    practiceQuestions?: Array<{ questionText: string; answerText: string }>;
  };
}

export default function DoubtSolverConsole() {
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('Operating Systems');
  const [imageUrl, setImageUrl] = useState('');
  const [result, setResult] = useState<DoubtResponse['doubt'] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submitDoubt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await apiFetch<DoubtResponse>('/v1/ai/doubt', {
        method: 'POST',
        json: {
          studentId: 'stud_123',
          query,
          subject,
          imageUrl: imageUrl || undefined,
        },
      });
      setResult(res.doubt);
    } catch (err) {
      setError((err as Error).message || 'Failed to resolve doubt.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Configuration Header */}
      <div className="glass p-6 rounded-2xl border border-white/5 space-y-4">
        <div className="flex items-center space-x-2 text-primary">
          <Terminal className="h-5 w-5" />
          <h1 className="text-xl font-bold text-white">AI Doubt Solver</h1>
        </div>
        <p className="text-muted-foreground text-xs leading-relaxed">
          Submit complex equations, programming snippets, or attach an image. We will resolve the doubt, link it to matching syllabus PYQs, and generate a customized practice sheet.
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Left Column: Form Input */}
        <div className="space-y-6">
          <form onSubmit={submitDoubt} className="glass p-6 rounded-2xl border border-white/5 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Select Subject</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-primary"
              >
                <option value="Operating Systems">Operating Systems</option>
                <option value="Computer Networks">Computer Networks</option>
                <option value="Algorithms">Algorithms & Data Structures</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Doubt Query (or Equation/Snippet)</label>
              <textarea
                required
                rows={5}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Paste code snippet or explain your doubt..."
                className="w-full glass bg-white/5 border border-white/10 rounded-xl p-3.5 text-sm text-white placeholder-muted-foreground/60 focus:border-primary focus:outline-none transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">Image Attachment (URL)</label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://r2.padhakuportal.in/assets/img.png"
                className="w-full glass bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white placeholder-muted-foreground/60 focus:border-primary focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/95 text-primary-foreground font-semibold rounded-xl py-3 text-sm flex items-center justify-center space-x-2 transition-all cursor-pointer"
            >
              <span>{loading ? 'Resolving Doubt...' : 'Submit Doubt'}</span>
            </button>
          </form>
        </div>

        {/* Right Column: Explanations & Practices */}
        <div className="space-y-6">
          {error && (
            <div className="glass p-6 rounded-2xl border border-destructive/20 bg-destructive/5 text-destructive text-xs flex items-center space-x-2">
              <AlertCircle className="h-5 w-5" />
              <span>{error}</span>
            </div>
          )}

          {!result && !loading && (
            <div className="glass p-12 rounded-2xl border border-white/5 text-center text-muted-foreground space-y-2">
              <Sparkles className="h-8 w-8 mx-auto text-muted-foreground/40 animate-pulse" />
              <p className="text-xs font-semibold">Awaiting Doubt Submission</p>
              <p className="text-[11px] text-muted-foreground/60">Resolved formulas and practice questions will render here.</p>
            </div>
          )}

          {loading && (
            <div className="glass p-12 rounded-2xl border border-white/5 text-center text-muted-foreground space-y-4">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-semibold text-white animate-pulse">Running Doubt Analysis...</p>
            </div>
          )}

          {result && (
            <div className="space-y-6 animate-fade-in">
              {/* Solution Block */}
              <div className="glass p-6 rounded-2xl border border-white/5 space-y-4">
                <div className="flex items-center space-x-2 border-b border-white/5 pb-2">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  <span className="font-bold text-white text-xs uppercase tracking-wider">Solution explanation</span>
                </div>
                <div className="text-xs text-white/90 leading-relaxed whitespace-pre-line">
                  {result.resolvedExplanation}
                </div>
              </div>

              {/* Practice Sheet Block */}
              {result.practiceQuestions && result.practiceQuestions.length > 0 && (
                <div className="glass p-6 rounded-2xl border border-white/5 space-y-4">
                  <div className="flex items-center space-x-2 border-b border-white/5 pb-2">
                    <FileText className="h-4 w-4 text-accent" />
                    <span className="font-bold text-white text-xs uppercase tracking-wider">AI Practice questions</span>
                  </div>
                  <div className="space-y-4">
                    {result.practiceQuestions.map((q, idx) => (
                      <div key={idx} className="space-y-1.5 p-3 rounded-xl bg-white/5 border border-white/5 text-xs">
                        <span className="font-bold text-white">Q{idx + 1}: {q.questionText}</span>
                        <p className="text-muted-foreground leading-relaxed pt-1">
                          <strong>Key:</strong> {q.answerText}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
