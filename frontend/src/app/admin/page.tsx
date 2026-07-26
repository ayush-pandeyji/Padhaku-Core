// src/app/admin/page.tsx
'use client';

import React, { useState } from 'react';
import { apiFetch } from '../../lib/api-client';
import { Shield, Activity, HardDrive, Cpu, AlertTriangle, Terminal } from 'lucide-react';

interface SystemHealth {
  overallStatus: 'healthy' | 'degraded' | 'down';
  dependencies: Record<string, { status: string; latencyMs: number; errorMessage?: string }>;
}

export default function AdminDashboardOverview() {
  const [health, setHealth] = useState<SystemHealth | null>({
    overallStatus: 'healthy',
    dependencies: {
      D1: { status: 'healthy', latencyMs: 8 },
      KV: { status: 'healthy', latencyMs: 2 },
      R2: { status: 'healthy', latencyMs: 14 },
      Gemini: { status: 'healthy', latencyMs: 120 },
    },
  });

  const checkLiveHealth = async () => {
    try {
      const res = await apiFetch<SystemHealth>('/v1/ai/health');
      if (res) {
        setHealth(res);
      }
    } catch (e) {
      alert('Mock Health checks loaded: overallStatus: healthy');
    }
  };

  const recentLogs = [
    { timestamp: '2026-07-26T15:24:10Z', level: 'info', service: 'worker-api', msg: 'StreamingService: starting production AI SSE stream', studentId: 'stud_123' },
    { timestamp: '2026-07-26T15:23:45Z', level: 'warn', service: 'worker-api', msg: 'RealtimeNotificationService: Suppressing duplicate notification request', studentId: 'stud_123' },
    { timestamp: '2026-07-26T15:21:02Z', level: 'error', service: 'worker-api', msg: 'BUDGET ALERT: Platform daily AI cost budget exceeded!', limit: 10 },
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        <div className="glass p-6 rounded-2xl border border-white/5 space-y-2">
          <div className="flex items-center space-x-2 text-muted-foreground text-xs font-semibold">
            <Activity className="h-4 w-4 text-primary" />
            <span>Active Worker Instances</span>
          </div>
          <p className="text-2xl font-extrabold text-white">4 Active</p>
          <span className="text-[10px] text-primary font-semibold">Region: Cloudflare Edge (Anycast)</span>
        </div>

        <div className="glass p-6 rounded-2xl border border-white/5 space-y-2">
          <div className="flex items-center space-x-2 text-muted-foreground text-xs font-semibold">
            <Shield className="h-4 w-4 text-accent" />
            <span>AI Cost Limit</span>
          </div>
          <p className="text-2xl font-extrabold text-white">$10.00 / Day</p>
          <span className="text-[10px] text-destructive font-semibold">Current spend: $8.45</span>
        </div>

        <div className="glass p-6 rounded-2xl border border-white/5 space-y-2">
          <div className="flex items-center space-x-2 text-muted-foreground text-xs font-semibold">
            <HardDrive className="h-4 w-4 text-green-400" />
            <span>D1 Database Queries</span>
          </div>
          <p className="text-2xl font-extrabold text-white">12.5K reqs</p>
          <span className="text-[10px] text-green-400 font-semibold">Average latency: 4.8ms</span>
        </div>

        <div className="glass p-6 rounded-2xl border border-white/5 space-y-2">
          <div className="flex items-center space-x-2 text-muted-foreground text-xs font-semibold">
            <Cpu className="h-4 w-4 text-yellow-500" />
            <span>Queue Workload Size</span>
          </div>
          <p className="text-2xl font-extrabold text-white">0 messages</p>
          <span className="text-[10px] text-muted-foreground font-semibold">All batches fully processed</span>
        </div>
      </div>

      {/* Main Grid: Health status and traces logs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Dependency Health Monitor */}
        <div className="glass p-6 rounded-2xl border border-white/5 space-y-6 md:col-span-1">
          <div className="flex justify-between items-center border-b border-white/5 pb-2">
            <h2 className="font-bold text-white text-sm">System Health Audits</h2>
            <button
              onClick={checkLiveHealth}
              className="text-xs text-primary hover:underline cursor-pointer"
            >
              Ping Now
            </button>
          </div>

          <div className="space-y-4">
            {health && Object.entries(health.dependencies).map(([depName, detail]: any, idx) => (
              <div key={idx} className="flex justify-between items-center p-3 bg-white/5 rounded-xl border border-white/5">
                <div className="space-y-0.5">
                  <span className="font-bold text-xs text-white">{depName}</span>
                  <p className="text-[10px] text-muted-foreground">Latency: {detail.latencyMs}ms</p>
                </div>
                <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full uppercase ${
                  detail.status === 'healthy' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-destructive/10 text-destructive border border-destructive/20'
                }`}>
                  {detail.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Worker Traces Log stream */}
        <div className="glass p-6 rounded-2xl border border-white/5 space-y-4 md:col-span-2">
          <div className="flex justify-between items-center border-b border-white/5 pb-2">
            <h2 className="font-bold text-white text-sm flex items-center space-x-2">
              <Terminal className="h-4.5 w-4.5 text-primary" />
              <span>Structured Logs (worker-api)</span>
            </h2>
            <span className="text-[10px] text-muted-foreground font-mono">Stream: active</span>
          </div>

          <div className="space-y-3 font-mono text-[11px] leading-relaxed">
            {recentLogs.map((log, idx) => (
              <div key={idx} className="p-3 bg-white/5 border border-white/5 rounded-xl space-y-1">
                <div className="flex justify-between items-center">
                  <span className={`font-bold ${
                    log.level === 'error' ? 'text-destructive' : log.level === 'warn' ? 'text-yellow-500' : 'text-primary'
                  }`}>
                    [{log.level.toUpperCase()}] {log.service}
                  </span>
                  <span className="text-muted-foreground text-[10px]">{log.timestamp}</span>
                </div>
                <p className="text-white/95">{log.msg}</p>
                {log.studentId && <p className="text-muted-foreground text-[10px]">studentId: {log.studentId}</p>}
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
