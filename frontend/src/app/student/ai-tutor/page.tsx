// src/app/student/ai-tutor/page.tsx
'use client';

import React, { useState, useRef } from 'react';
import { streamAiResponse } from '../../../lib/api-client';
import { Send, Sparkles, MessageSquare, Terminal, RefreshCw, XCircle } from 'lucide-react';

interface ChatMessage {
  sender: 'student' | 'ai';
  text: string;
}

export default function AiTutorConsole() {
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('Operating Systems');
  const [tutoringType, setTutoringType] = useState<'concept' | 'derivation' | 'numerical' | 'code'>('concept');
  const [chatLog, setChatLog] = useState<ChatMessage[]>([
    { sender: 'ai', text: 'Hello! I am your AI Academic Mentor. Select a topic and tutoring style, and let\'s break down complex STEM concepts together.' },
  ]);
  const [streamingToken, setStreamingToken] = useState('');
  const [loading, setLoading] = useState(false);
  
  const abortControllerRef = useRef<AbortController | null>(null);

  const triggerTutoring = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    const studentMessage = query;
    setQuery('');
    setChatLog(prev => [...prev, { sender: 'student', text: studentMessage }]);
    setLoading(true);
    setStreamingToken('');

    // Setup AbortController for cancelable streams
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const endpoint = tutoringType === 'concept' ? '/v1/ai/tutor/stream' : '/v1/ai/solve/stream';
      const payload = {
        studentId: 'stud_123',
        query: studentMessage,
        subject,
        tutoringType,
      };

      await streamAiResponse(
        endpoint,
        payload,
        (token) => {
          setStreamingToken(prev => prev + token);
        },
        () => {
          // Streaming completed successfully
          setChatLog(prev => [...prev, { sender: 'ai', text: streamingToken || 'Explanation compiled.' }]);
          setStreamingToken('');
          setLoading(false);
          abortControllerRef.current = null;
        },
        (err) => {
          setChatLog(prev => [...prev, { sender: 'ai', text: `Failed to compile response: ${err.message}` }]);
          setLoading(false);
          abortControllerRef.current = null;
        },
        controller.signal,
      );
    } catch (err) {
      setLoading(false);
    }
  };

  const cancelStreaming = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setChatLog(prev => [...prev, { sender: 'ai', text: streamingToken + ' [Generation Cancelled]' }]);
      setStreamingToken('');
      setLoading(false);
      abortControllerRef.current = null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 flex flex-col h-[calc(100vh-10rem)]">
      {/* Top Config Controls */}
      <div className="glass p-4 rounded-2xl border border-white/5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold text-white/90">
        <div className="space-y-1.5">
          <label className="text-muted-foreground">Select Subject</label>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white focus:outline-none focus:border-primary"
          >
            <option value="Operating Systems">Operating Systems</option>
            <option value="Computer Networks">Computer Networks</option>
            <option value="Algorithms">Algorithms & Data Structures</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-muted-foreground">Tutoring Mode</label>
          <select
            value={tutoringType}
            onChange={(e: any) => setTutoringType(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-white focus:outline-none focus:border-primary"
          >
            <option value="concept">Concept Explanation</option>
            <option value="derivation">Mathematical Derivation</option>
            <option value="numerical">Numerical Walkthrough</option>
            <option value="code">Programming Breakdown</option>
          </select>
        </div>

        <div className="flex items-end justify-end">
          <button
            onClick={() => setChatLog([{ sender: 'ai', text: 'Chat logs reset. What shall we study next?' }])}
            className="glass border border-white/10 hover:border-white/20 text-white/80 hover:text-white px-4 py-2 rounded-lg transition-all flex items-center space-x-1.5 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Clear History</span>
          </button>
        </div>
      </div>

      {/* Chat Logs Window */}
      <div className="flex-1 glass border border-white/5 p-6 rounded-2xl overflow-y-auto space-y-4 font-sans text-sm">
        {chatLog.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.sender === 'student' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl p-4 leading-relaxed ${
              msg.sender === 'student'
                ? 'bg-primary/10 text-white border border-primary/20 rounded-tr-none'
                : 'bg-white/5 text-white/90 border border-white/5 rounded-tl-none'
            }`}>
              <div className="flex items-center space-x-1 text-[10px] text-muted-foreground font-semibold tracking-wider uppercase mb-1">
                {msg.sender === 'student' ? <UserIcon /> : <Sparkles className="h-3 w-3 text-primary" />}
                <span>{msg.sender === 'student' ? 'Student' : 'AI Mentor'}</span>
              </div>
              <div className="whitespace-pre-line">{msg.text}</div>
            </div>
          </div>
        ))}

        {/* Live Streaming Token Output */}
        {streamingToken && (
          <div className="flex justify-start">
            <div className="max-w-[80%] rounded-2xl p-4 bg-white/5 text-white/90 border border-primary/20 rounded-tl-none">
              <div className="flex items-center space-x-1 text-[10px] text-primary font-semibold tracking-wider uppercase mb-1 animate-pulse">
                <Sparkles className="h-3 w-3" />
                <span>AI Tutor is writing...</span>
              </div>
              <div className="whitespace-pre-line">{streamingToken}</div>
            </div>
          </div>
        )}
      </div>

      {/* Input controls */}
      <form onSubmit={triggerTutoring} className="relative flex items-center gap-3">
        <input
          type="text"
          value={query}
          disabled={loading}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Ask anything about ${subject} (e.g. Derive Page Table Address Translation offsets)...`}
          className="flex-1 glass bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-sm text-white placeholder-muted-foreground/60 focus:border-primary focus:outline-none transition-colors pr-24"
        />
        
        <div className="absolute right-3 flex items-center space-x-2">
          {loading ? (
            <button
              type="button"
              onClick={cancelStreaming}
              className="text-destructive hover:text-destructive/80 p-2 cursor-pointer"
              title="Cancel streaming"
            >
              <XCircle className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!query.trim()}
              className="bg-primary hover:bg-primary/95 text-primary-foreground p-2 rounded-lg disabled:opacity-40 transition-opacity cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

function UserIcon() {
  return (
    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  );
}
