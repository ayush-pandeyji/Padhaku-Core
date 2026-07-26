// src/app/page.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles, Brain, Award, BookOpen, HelpCircle, Code, ChevronRight, User, Terminal } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Premium Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-2">
          <Brain className="h-6 w-6 text-primary animate-pulse" />
          <span className="text-xl font-bold tracking-tight text-white bg-clip-text">
            PADHAKU <span className="text-primary font-light">PORTAL</span>
          </span>
        </Link>
        
        <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-muted-foreground">
          <Link href="#features" className="hover:text-primary transition-colors">AI Features</Link>
          <Link href="#exams" className="hover:text-primary transition-colors">Exams</Link>
          <Link href="#universities" className="hover:text-primary transition-colors">Universities</Link>
          <Link href="#study" className="hover:text-primary transition-colors">Study Resources</Link>
        </nav>

        <div className="flex items-center space-x-4">
          <Link href="/auth/login" className="text-sm font-semibold hover:text-primary transition-colors">
            Login
          </Link>
          <Link href="/auth/signup" className="glass bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 px-4 py-2 rounded-lg text-sm font-semibold transition-all">
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-32 px-6 flex flex-col items-center text-center overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 left-1/3 w-[300px] h-[300px] bg-accent/15 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-4xl mx-auto z-10 space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full glass border border-white/5 text-xs text-primary font-mono tracking-wider uppercase mb-4 animate-bounce">
            <Sparkles className="h-3 w-3" />
            <span>Phase 2 Live: AI Learning Ecosystem</span>
          </div>

          <h1 className="text-4xl md:text-7xl font-extrabold tracking-tight text-white leading-tight">
            Meet Your Personal <br />
            <span className="bg-gradient-to-r from-primary via-cyan-400 to-accent bg-clip-text text-transparent">
              AI Academic Mentor
            </span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Master engineering syllabus, solve previous year questions step-by-step, generate flashcards, and run live multiplayer quiz battles inside an intelligent study planner.
          </p>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/auth/signup" className="w-full sm:w-auto glass bg-primary hover:bg-primary-foreground text-primary-foreground border border-primary px-8 py-4 rounded-xl font-semibold shadow-lg hover:shadow-primary/20 flex items-center justify-center space-x-2 transition-all">
              <span>Start Learning Free</span>
              <ChevronRight className="h-5 w-5" />
            </Link>
            <Link href="/auth/login" className="w-full sm:w-auto glass border border-white/10 hover:border-white/20 text-white px-8 py-4 rounded-xl font-semibold hover:bg-white/5 transition-all flex items-center justify-center space-x-2">
              <User className="h-5 w-5 text-muted-foreground" />
              <span>Student Login</span>
            </Link>
          </div>
        </div>
      </section>

      {/* AI Features Grid */}
      <section id="features" className="py-20 px-6 max-w-7xl mx-auto w-full space-y-16">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight">
            Powered by Padhaku Intelligence
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto text-sm md:text-base">
            Enterprise-grade cognitive models designed specifically for STEM, Engineering, and competitive exam preparation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass p-8 rounded-2xl border border-white/5 space-y-4 hover:border-primary/20 transition-all group">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
              <Brain className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-white">AI Tutor & Chat</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Tutoring tailored to your cognitive level. Asks follow-up questions, explains formulas step-by-step, and formats code blocks on-the-fly.
            </p>
          </div>

          <div className="glass p-8 rounded-2xl border border-white/5 space-y-4 hover:border-primary/20 transition-all group">
            <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center text-accent group-hover:scale-110 transition-transform">
              <Terminal className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-white">AI Doubt Solver</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Upload math equations, programming snippets, or circuit diagrams. Instantly matches with similar PYQs and generates custom practice tests.
            </p>
          </div>

          <div className="glass p-8 rounded-2xl border border-white/5 space-y-4 hover:border-primary/20 transition-all group">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
              <Award className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-white">Adaptive Quiz Engine</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Automatically rebalances question difficulty based on your forgetting curves, current accuracy, and learning gaps.
            </p>
          </div>
        </div>
      </section>

      {/* Target Exams Section */}
      <section id="exams" className="py-20 bg-black/40 border-y border-white/5 px-6">
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-mono tracking-wider uppercase">
              <span>Competitive Exams Focus</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight">
              One Platform. All National Exams.
            </h2>
            <p className="text-muted-foreground leading-relaxed text-sm md:text-base">
              Get targeted study plans, mock tests, and subject-wise chapter weightage trend predictions for elite exams including GATE, JEE, NEET, UPSC, SSC, and state-level engineering modules.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-4">
              {['GATE CS/EC/EE', 'JEE Mains & Advanced', 'NEET Biology/Physics', 'UPSC Engineering services', 'SSC Technical Exams', 'State PSC Modules'].map((exam, idx) => (
                <div key={idx} className="flex items-center space-x-2 text-white/80 font-medium text-sm">
                  <Code className="h-4 w-4 text-primary" />
                  <span>{exam}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="glass p-6 rounded-3xl border border-white/10 relative overflow-hidden space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <span className="font-bold text-white text-lg">Live Analytics & Predictions</span>
              <span className="text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full font-mono font-semibold">GATE CS 2026</span>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-medium text-muted-foreground">
                  <span>Operating Systems Weightage</span>
                  <span className="text-primary font-semibold">14.5% predicted</span>
                </div>
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: '85%' }} />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-medium text-muted-foreground">
                  <span>Algorithms & Data Structures</span>
                  <span className="text-primary font-semibold">18.2% predicted</span>
                </div>
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: '92%' }} />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-medium text-muted-foreground">
                  <span>Database Management System</span>
                  <span className="text-accent font-semibold">8.4% predicted</span>
                </div>
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-accent rounded-full" style={{ width: '45%' }} />
                </div>
              </div>
            </div>
            <div className="bg-primary/5 rounded-2xl p-4 border border-primary/10 text-xs text-primary leading-relaxed">
              <strong>AI Recommendation:</strong> Focus on "Disk Scheduling algorithms" and "Mutual Exclusion derivations" to bridge your current OS syllabus learning gaps.
            </div>
          </div>
        </div>
      </section>

      {/* Target Universities Section */}
      <section id="universities" className="py-20 px-6 max-w-7xl mx-auto w-full space-y-12">
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight">University syllabus custom coverage</h2>
          <p className="text-muted-foreground text-sm max-w-md mx-auto">
            Supporting structural curriculum maps from premier universities including GTU, Mumbai University, AKTU, SPPU and VTU.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
          {['GTU', 'Mumbai University', 'AKTU', 'SPPU', 'VTU'].map((uni, idx) => (
            <div key={idx} className="glass p-6 rounded-xl border border-white/5 font-semibold text-white/80 hover:text-primary transition-colors">
              {uni}
            </div>
          ))}
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-16 bg-primary/5 border-y border-primary/10 text-center">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-3xl md:text-5xl font-extrabold text-primary">100K+</h3>
            <p className="text-muted-foreground text-sm font-medium pt-1">Active Students</p>
          </div>
          <div>
            <h3 className="text-3xl md:text-5xl font-extrabold text-white">4M+</h3>
            <p className="text-muted-foreground text-sm font-medium pt-1">Doubts Resolved</p>
          </div>
          <div>
            <h3 className="text-3xl md:text-5xl font-extrabold text-primary">94%</h3>
            <p className="text-muted-foreground text-sm font-medium pt-1">Grade Improvement</p>
          </div>
          <div>
            <h3 className="text-3xl md:text-5xl font-extrabold text-white">500+</h3>
            <p className="text-muted-foreground text-sm font-medium pt-1">Live Quiz Battle Rooms</p>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 max-w-3xl mx-auto px-6 w-full space-y-8">
        <h2 className="text-3xl md:text-5xl font-bold text-white text-center tracking-tight">Frequently Asked Questions</h2>
        <div className="space-y-4">
          <details className="glass p-6 rounded-xl border border-white/5 text-white/80 group">
            <summary className="font-bold text-sm cursor-pointer list-none flex justify-between items-center">
              <span>How does the AI Tutor customize explanations?</span>
              <HelpCircle className="h-4 w-4 text-primary group-open:rotate-180 transition-transform" />
            </summary>
            <p className="text-muted-foreground text-xs pt-4 leading-relaxed">
              Our tutor service retrieves your active study history, current level (beginner/intermediate/advanced), and preferred languages. It then crafts prompt directives for our STEM LLM engines to deliver step-by-step derivations or coding scripts styled exactly to your requirements.
            </p>
          </details>
          <details className="glass p-6 rounded-xl border border-white/5 text-white/80 group">
            <summary className="font-bold text-sm cursor-pointer list-none flex justify-between items-center">
              <span>Is there a practice mode for competitive exams?</span>
              <HelpCircle className="h-4 w-4 text-primary group-open:rotate-180 transition-transform" />
            </summary>
            <p className="text-muted-foreground text-xs pt-4 leading-relaxed">
              Yes, our Quiz Module supports adaptive mock tests, previous year exams simulated with timer counts, and scorecards with custom marking policies (negative marks and partial scoring metrics).
            </p>
          </details>
        </div>
      </section>

      {/* Premium Footer */}
      <footer className="mt-auto bg-black/60 border-t border-white/5 py-12 px-6">
        <div className="max-w-7xl mx-auto w-full flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-muted-foreground">
          <div className="flex items-center space-x-2">
            <Brain className="h-5 w-5 text-primary" />
            <span className="font-bold text-white">PADHAKU PORTAL</span>
          </div>
          <div className="flex items-center space-x-8">
            <Link href="#features" className="hover:text-primary transition-colors">AI Features</Link>
            <Link href="#exams" className="hover:text-primary transition-colors">Exams</Link>
            <Link href="/auth/signup" className="hover:text-primary transition-colors">Register</Link>
          </div>
          <div>
            <span>&copy; {new Date().getFullYear()} Padhaku Portal. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
