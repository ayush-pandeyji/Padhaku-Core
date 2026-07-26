// src/app/auth/signup/page.tsx
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Brain, Mail, Lock, User, GraduationCap, ChevronRight } from 'lucide-react';

export default function SignupPage() {
  const router = useRouter();
  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Simulate auth token storage matching our platform backend
      localStorage.setItem('auth_token', 'mock_token_' + Math.random().toString(36).substring(2, 10));
      localStorage.setItem('user_role', role);

      if (role === 'teacher') {
        router.push('/teacher');
      } else {
        router.push('/student');
      }
    } catch (err) {
      setError('Registration failed. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-primary/10 rounded-full blur-[80px] pointer-events-none" />

      <div className="w-full max-w-md glass border border-white/5 p-8 rounded-3xl space-y-8 z-10">
        <div className="flex flex-col items-center space-y-2">
          <Brain className="h-10 w-10 text-primary animate-pulse" />
          <h2 className="text-2xl font-bold tracking-tight text-white">Create your account</h2>
          <p className="text-muted-foreground text-xs">Join thousands of engineers learning with AI</p>
        </div>

        {error && (
          <div className="bg-destructive/10 border border-destructive/20 text-destructive text-xs rounded-xl p-3 text-center">
            {error}
          </div>
        )}

        {/* Role Selection */}
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setRole('student')}
            className={`p-4 rounded-xl border flex flex-col items-center space-y-2 transition-all cursor-pointer ${
              role === 'student'
                ? 'bg-primary/10 border-primary text-primary'
                : 'bg-white/5 border-white/10 text-muted-foreground hover:border-white/20'
            }`}
          >
            <GraduationCap className="h-6 w-6" />
            <span className="text-xs font-semibold">I'm a Student</span>
          </button>
          <button
            type="button"
            onClick={() => setRole('teacher')}
            className={`p-4 rounded-xl border flex flex-col items-center space-y-2 transition-all cursor-pointer ${
              role === 'teacher'
                ? 'bg-primary/10 border-primary text-primary'
                : 'bg-white/5 border-white/10 text-muted-foreground hover:border-white/20'
            }`}
          >
            <User className="h-6 w-6" />
            <span className="text-xs font-semibold">I'm a Teacher</span>
          </button>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Full Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full glass bg-white/5 border border-white/10 rounded-xl px-10 py-3 text-sm text-white placeholder-muted-foreground/60 focus:border-primary focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@college.edu"
                className="w-full glass bg-white/5 border border-white/10 rounded-xl px-10 py-3 text-sm text-white placeholder-muted-foreground/60 focus:border-primary focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted-foreground">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full glass bg-white/5 border border-white/10 rounded-xl px-10 py-3 text-sm text-white placeholder-muted-foreground/60 focus:border-primary focus:outline-none transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-primary-foreground text-primary-foreground font-semibold rounded-xl py-3 text-sm hover:shadow-lg hover:shadow-primary/20 transition-all cursor-pointer flex items-center justify-center space-x-2"
          >
            <span>Create Account</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </form>

        <div className="text-center text-xs text-muted-foreground pt-2">
          <span>Already have an account? </span>
          <Link href="/auth/login" className="text-primary font-semibold hover:underline">Log in</Link>
        </div>
      </div>
    </div>
  );
}
