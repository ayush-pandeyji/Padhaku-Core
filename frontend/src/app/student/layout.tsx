// src/app/student/layout.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Brain, LayoutDashboard, MessageSquare, Terminal, Award, HelpCircle, FileText, BarChart3, LogOut, Moon, Sun } from 'lucide-react';

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const menuItems = [
    { name: 'Dashboard', path: '/student', icon: LayoutDashboard },
    { name: 'AI Tutor', path: '/student/ai-tutor', icon: MessageSquare },
    { name: 'AI Doubt Solver', path: '/student/doubt-solver', icon: Terminal },
    { name: 'Syllabus PYQs', path: '/student/pyqs', icon: FileText },
    { name: 'Quiz Battles', path: '/student/quiz', icon: Award },
    { name: 'Analytics', path: '/student/analytics', icon: BarChart3 },
  ];

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_role');
    router.push('/auth/login');
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Sidebar Navigation */}
      <aside className="w-64 glass border-r border-white/5 flex flex-col justify-between fixed top-0 bottom-0 left-0 z-30">
        <div className="p-6">
          <Link href="/student" className="flex items-center space-x-2 mb-10">
            <Brain className="h-6 w-6 text-primary animate-pulse" />
            <span className="text-lg font-bold tracking-tight text-white">
              PADHAKU <span className="text-primary font-light">PORTAL</span>
            </span>
          </Link>

          <nav className="space-y-1">
            {menuItems.map((item, idx) => {
              const Icon = item.icon;
              const active = pathname === item.path;
              return (
                <button
                  key={idx}
                  onClick={() => router.push(item.path)}
                  className={`w-full flex items-center space-x-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-primary/10 text-primary border-l-2 border-primary'
                      : 'text-muted-foreground hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Footer Action */}
        <div className="p-6 border-t border-white/5 space-y-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-ping" />
              <span className="font-semibold text-white">Online Session</span>
            </div>
            <button className="text-muted-foreground hover:text-white transition-colors">
              <Sun className="h-4 w-4" />
            </button>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/10 transition-all cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 pl-64 flex flex-col min-h-screen">
        {/* Global Nav Header */}
        <header className="h-16 glass border-b border-white/5 px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center space-x-2 text-xs font-semibold text-muted-foreground">
            <span>Student Console</span>
            <span>/</span>
            <span className="text-white capitalize">{pathname.split('/').pop() || 'Dashboard'}</span>
          </div>

          <div className="flex items-center space-x-6">
            {/* Gamification Stats */}
            <div className="flex items-center space-x-4 bg-white/5 px-4 py-1.5 rounded-full border border-white/5 text-xs font-semibold">
              <div className="flex items-center space-x-1.5">
                <span className="text-orange-500">🔥</span>
                <span className="text-white">4 Days Streak</span>
              </div>
              <div className="w-px h-3 bg-white/10" />
              <div className="flex items-center space-x-1.5">
                <span className="text-yellow-500">🪙</span>
                <span className="text-white">120 Coins</span>
              </div>
              <div className="w-px h-3 bg-white/10" />
              <div className="flex items-center space-x-1.5 font-mono">
                <span className="text-primary">XP</span>
                <span className="text-white">1,450</span>
              </div>
            </div>
          </div>
        </header>

        <main className="p-8 flex-1 bg-black/10">
          {children}
        </main>
      </div>
    </div>
  );
}
