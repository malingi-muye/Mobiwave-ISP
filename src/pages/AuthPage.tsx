import React from 'react';
import { AlertCircle, FileText, Link, LockKeyhole, RefreshCw, ShieldCheck, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { Logo } from '../components/Logo';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';

interface AuthPageProps {
  activeTab: 'google' | 'passcode';
  setActiveTab: (tab: 'google' | 'passcode') => void;
  bypassEmail: string;
  setBypassEmail: (value: string) => void;
  bypassCode: string;
  setBypassCode: (value: string) => void;
  bypassError: string | null;
  authError: string | null;
  isLoggingIn: boolean;
  onGoogleLogin: () => void;
  onBypassLogin: (e: React.FormEvent) => void;
  onBackToLanding: () => void;
  onOpenPublicForm: () => void;
}

export default function AuthPage({
  activeTab,
  setActiveTab,
  bypassEmail,
  setBypassEmail,
  bypassCode,
  setBypassCode,
  bypassError,
  authError,
  isLoggingIn,
  onGoogleLogin,
  onBypassLogin,
  onBackToLanding,
  onOpenPublicForm,
}: AuthPageProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f2f2f7] text-slate-900">
      <div className="spline-grid-overlay opacity-20" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(0,122,255,0.16),_transparent_32%),radial-gradient(circle_at_bottom_right,_rgba(88,86,214,0.12),_transparent_30%),linear-gradient(180deg,_#f8fbff_0%,_#f2f2f7_100%)]" />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col px-6 py-6 lg:px-10">
        <div className="flex items-center justify-between">
          <button onClick={onBackToLanding} type="button" className="flex items-center gap-3 text-left">
            <div className="rounded-2xl bg-white p-2 shadow-lg shadow-one-blue/10">
              <Logo size={32} />
            </div>
            <div>
              <p className="text-sm font-black tracking-tight">Mobiwave ISP</p>
              <p className="text-[10px] font-black uppercase tracking-[0.28em] text-slate-400">Access Portal</p>
            </div>
          </button>

          <button onClick={onBackToLanding} type="button" className="hidden text-sm font-bold text-slate-500 hover:text-slate-900 md:inline-flex">
            Back to landing
          </button>
        </div>

        <div className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[0.95fr_1.05fr] lg:py-14">
          <motion.section
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="max-w-xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-one-blue/15 bg-white/75 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.35em] text-one-blue shadow-sm backdrop-blur">
              <Sparkles size={12} />
              Secure entry
            </div>

            <h1 className="mt-4 text-5xl font-black tracking-tighter text-slate-950 sm:text-6xl">
              Sign in to the operations dashboard.
            </h1>
            <p className="mt-6 text-lg leading-8 text-slate-600">
              Use Google Workspace for normal staff access or the passcode flow for registered accounts. Public requests remain separate from the private portal.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <div className="rounded-3xl border border-white/80 bg-white/80 p-4 shadow-sm backdrop-blur">
                <ShieldCheck className="text-one-blue" size={18} />
                <p className="mt-3 text-sm font-bold text-slate-950">Restricted</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">Only approved staff can reach the dashboard.</p>
              </div>
              <div className="rounded-3xl border border-white/80 bg-white/80 p-4 shadow-sm backdrop-blur">
                <LockKeyhole className="text-one-indigo" size={18} />
                <p className="mt-3 text-sm font-bold text-slate-950">Fallback login</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">Registered passcodes for accounts without Google SSO.</p>
              </div>
              <button
                onClick={onOpenPublicForm}
                type="button"
                className="rounded-3xl border border-white/80 bg-white/80 p-4 text-left shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <FileText className="text-one-orange" size={18} />
                <p className="mt-3 text-sm font-bold text-slate-950">Public form</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">External requests stay outside staff authentication.</p>
              </button>
            </div>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="mx-auto w-full max-w-[520px]"
          >
            <Card className="rounded-[42px] border-white/70 bg-white/80 p-8 shadow-[0_24px_80px_rgba(15,23,42,0.12)] backdrop-blur-xl sm:p-10">
              <div className="text-center">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-[28px] bg-one-blue/5 shadow-xl shadow-one-blue/5">
                  <Logo size={48} />
                </div>
                <h2 className="text-3xl font-black tracking-tighter text-slate-950">Portal Login</h2>
                <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-500">
                  Continue with Google or use the registered passcode flow for dashboard access.
                </p>
              </div>

              {(authError || bypassError) && (
                <div className="mt-6 flex items-start gap-3 rounded-3xl border border-one-red/15 bg-one-red/5 px-4 py-3 text-left">
                  <AlertCircle size={18} className="mt-0.5 shrink-0 text-one-red" />
                  <p className="text-sm font-semibold text-slate-700">{bypassError || authError}</p>
                </div>
              )}

              <div className="mt-8 rounded-3xl border border-slate-100 bg-slate-50 p-2">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('google')}
                    className={`flex-1 rounded-2xl px-4 py-3 text-xs font-black uppercase tracking-[0.28em] transition ${
                      activeTab === 'google' ? 'bg-white text-one-blue shadow-md' : 'text-slate-400'
                    }`}
                  >
                    Google SSO
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('passcode')}
                    className={`flex-1 rounded-2xl px-4 py-3 text-xs font-black uppercase tracking-[0.28em] transition ${
                      activeTab === 'passcode' ? 'bg-white text-one-blue shadow-md' : 'text-slate-400'
                    }`}
                  >
                    Passcode
                  </button>
                </div>
              </div>

              <div className="mt-6">
                {activeTab === 'google' ? (
                  <div className="space-y-4">
                    <Button onClick={onGoogleLogin} disabled={isLoggingIn} size="lg" className="h-16 w-full text-base">
                      {isLoggingIn ? (
                        <RefreshCw className="mr-2 animate-spin" />
                      ) : (
                        <img
                          src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                          className="mr-3 h-6 w-6 rounded bg-white p-1"
                          alt=""
                        />
                      )}
                      {isLoggingIn ? 'Connecting...' : 'Continue with Google'}
                    </Button>
                    <p className="text-center text-xs leading-5 text-slate-500">
                      Recommended for staff accounts tied to Google Workspace.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={onBypassLogin} className="space-y-4 text-left">
                    <Input
                      label="Email"
                      type="email"
                      autoComplete="email"
                      value={bypassEmail}
                      onChange={(e) => setBypassEmail(e.target.value)}
                      required
                      placeholder="name@gmail.com"
                    />
                    <Input
                      label="Passcode"
                      type="password"
                      autoComplete="current-password"
                      value={bypassCode}
                      onChange={(e) => setBypassCode(e.target.value)}
                      required
                      placeholder="••••••••"
                    />
                    <Button type="submit" disabled={isLoggingIn} className="mt-2 h-16 w-full text-base">
                      {isLoggingIn ? <RefreshCw className="animate-spin" /> : 'Enter Portal'}
                    </Button>
                  </form>
                )}
              </div>
            </Card>

            <div className="mt-4 flex items-center justify-center gap-2 text-xs font-bold text-slate-400">
              <Link size={12} />
              Public links stay separate from dashboard authentication.
            </div>
          </motion.section>
        </div>
      </div>
    </div>
  );
}
