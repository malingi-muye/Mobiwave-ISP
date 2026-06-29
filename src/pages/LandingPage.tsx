import React from 'react';
import { ArrowRight, BarChart3, Globe2, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { Logo } from '../components/Logo';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

interface LandingPageProps {
  onLoginClick: () => void;
  onOpenPublicForm: () => void;
}

const highlights = [
  {
    title: 'Regional coverage',
    text: 'Track field activity across Mombasa, Kilifi, Malindi, Kwale, Lamu, and Tana River.',
    icon: Globe2,
  },
  {
    title: 'Operational control',
    text: 'Manage reseller performance, approvals, and finance workflows from one workspace.',
    icon: ShieldCheck,
  },
  {
    title: 'Live reporting',
    text: 'Use synced dashboards to monitor leads, plans, and status reports in real time.',
    icon: BarChart3,
  },
];

export default function LandingPage({ onLoginClick, onOpenPublicForm }: LandingPageProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#eef3ff] text-slate-900">
      <div className="spline-grid-overlay opacity-20" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(0,122,255,0.18),_transparent_32%),radial-gradient(circle_at_80%_20%,_rgba(88,86,214,0.14),_transparent_30%),linear-gradient(180deg,_#f8fbff_0%,_#eef3ff_54%,_#e8f0ff_100%)]" />

      <header className="relative z-10 mx-auto flex max-w-7xl flex-col gap-4 px-6 py-6 sm:flex-row sm:items-center sm:justify-between lg:px-10">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-white p-2 shadow-lg shadow-one-blue/10">
            <Logo size={34} />
          </div>
          <div>
            <p className="text-sm font-black tracking-tight">Mobiwave ISP</p>
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Coastal Network Control</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="ghost" onClick={onOpenPublicForm} type="button">Public Form</Button>
          <Button onClick={onLoginClick} type="button">Login to Dashboard</Button>
        </div>
      </header>

      <main className="relative z-10 mx-auto grid max-w-7xl gap-10 px-6 pb-16 pt-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:px-10 lg:py-16">
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="max-w-2xl"
        >
          <Badge variant="blue" className="mb-5 inline-flex">Regional ISP Operations Platform</Badge>
          <h1 className="text-5xl font-black tracking-tighter text-slate-950 sm:text-6xl">
            One landing page for the network, one login for the dashboard.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
            Mobiwave keeps public entry, portal access, and internal operations separate so the dashboard stays protected while the business stays easy to reach.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" onClick={onLoginClick} className="shadow-xl shadow-one-blue/20" type="button">
              Login to Dashboard
              <ArrowRight size={18} className="ml-2" />
            </Button>
            <Button size="lg" variant="outline" onClick={onOpenPublicForm} type="button">
              Open Public Request
            </Button>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Badge variant="indigo">Google Sign-In</Badge>
            <Badge variant="green">Passcode Access</Badge>
            <Badge variant="orange">Public Requests</Badge>
          </div>
        </motion.section>

        <motion.aside
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="relative"
        >
          <div className="absolute -left-8 -top-8 h-32 w-32 rounded-full bg-one-blue/20 blur-3xl" />
          <div className="absolute -bottom-10 right-0 h-40 w-40 rounded-full bg-one-indigo/15 blur-3xl" />
          <Card className="relative overflow-hidden border-white/70 bg-white/75 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.12)] backdrop-blur-xl lg:p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Portal Preview</p>
                <h2 className="mt-2 text-2xl font-black tracking-tight">Dashboard entry point</h2>
              </div>
              <div className="rounded-2xl bg-one-blue/10 p-3 text-one-blue">
                <Sparkles size={22} />
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex gap-4 rounded-3xl border border-slate-100 bg-white p-4 shadow-sm">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-one-blue/10 text-one-blue">
                      <Icon size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-950">{item.title}</h3>
                      <p className="mt-1 text-sm leading-6 text-slate-500">{item.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 rounded-3xl bg-slate-950 px-5 py-4 text-white">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/45">Access</p>
                  <p className="mt-1 text-sm font-semibold text-white/90">Public requests and dashboard login stay separated.</p>
                </div>
                <Users className="text-white/70" size={22} />
              </div>
            </div>
          </Card>
        </motion.aside>
      </main>
    </div>
  );
}
