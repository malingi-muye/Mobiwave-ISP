import React, { Suspense, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import { Activity, FileText, LayoutDashboard, LogOut, Menu, RefreshCw, ShieldCheck, X } from 'lucide-react';
import { UserProfile, UserRole } from '../types';
import { Logo } from '../components/Logo';
import { Badge } from '../components/ui/Badge';
import SidebarItem from '../components/dashboard/SidebarItem';

const AdminView = React.lazy(() => import('../components/AdminView'));
const ManagementView = React.lazy(() => import('../components/ManagementView'));
const ResellerView = React.lazy(() => import('../components/ResellerView'));

function DashboardLoading({ label }: { label: string }) {
  return (
    <div className="rounded-[28px] border border-slate-200 bg-white/70 p-8 text-center shadow-sm backdrop-blur">
      <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-one-blue/15 border-t-one-blue" />
      <p className="text-sm font-black uppercase tracking-[0.3em] text-slate-400">{label}</p>
    </div>
  );
}

interface DashboardPageProps {
  user: User;
  profile: UserProfile | null;
  loading: boolean;
  spreadsheetId: string | null;
  onLogout: () => void;
  onOpenPublicForm: () => void;
  onSaveSpreadsheetId: (id: string) => Promise<void>;
}

export default function DashboardPage({
  user,
  profile,
  loading,
  spreadsheetId,
  onLogout,
  onOpenPublicForm,
  onSaveSpreadsheetId,
}: DashboardPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [simulatedRole, setSimulatedRole] = useState<UserRole>(profile?.role || 'reseller');

  const allowedRoles: UserRole[] =
    profile?.role === 'admin'
      ? ['admin', 'management', 'reseller']
      : profile?.role === 'management'
        ? ['management', 'reseller']
        : ['reseller'];

  useEffect(() => {
    const nextRole = profile?.role || 'reseller';
    setSimulatedRole(allowedRoles.includes(nextRole) ? nextRole : allowedRoles[0]);
  }, [profile?.role]);

  return (
    <div className="min-h-screen bg-bg-main text-foreground flex flex-col lg:flex-row antialiased relative">
      <div className="spline-grid-overlay opacity-20" />

      <div className="lg:hidden flex items-center justify-between px-6 py-4 one-glass border-b border-white/30 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <Logo size={28} />
          <span className="font-extrabold text-sm tracking-tight">Mobiwave</span>
        </div>
        <button type="button" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 bg-white/50 rounded-xl">
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <aside className={`
        ${mobileMenuOpen ? 'flex' : 'hidden'} 
        lg:flex w-full lg:w-72 one-glass-dark lg:m-4 lg:rounded-[32px] flex-col h-[calc(100vh-32px)] sticky top-4 z-40 shrink-0
      `}>
        <div className="p-8">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-white rounded-2xl">
              <Logo size={32} />
            </div>
            <div>
              <h2 className="font-black text-lg tracking-tighter leading-none">Mobiwave</h2>
              <p className="text-[10px] font-bold text-white/50 uppercase tracking-widest mt-1">Operations Console</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          <div className="px-4 py-2 text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Dashboards</div>

          {allowedRoles.includes('reseller') && (
            <SidebarItem
              active={simulatedRole === 'reseller'}
              icon={<LayoutDashboard size={20} />}
              label="Field Agent"
              onClick={() => { setSimulatedRole('reseller'); setMobileMenuOpen(false); }}
            />
          )}
          {allowedRoles.includes('management') && (
            <SidebarItem
              active={simulatedRole === 'management'}
              icon={<Activity size={20} />}
              label="Oversight"
              onClick={() => { setSimulatedRole('management'); setMobileMenuOpen(false); }}
            />
          )}
          {allowedRoles.includes('admin') && (
            <SidebarItem
              active={simulatedRole === 'admin'}
              icon={<ShieldCheck size={20} />}
              label="System Admin"
              onClick={() => { setSimulatedRole('admin'); setMobileMenuOpen(false); }}
            />
          )}

          <div className="px-4 py-6 text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Tools</div>
          <SidebarItem
            icon={<FileText size={20} />}
            label="Support Form"
            onClick={() => { onOpenPublicForm(); setMobileMenuOpen(false); }}
          />
        </nav>

        <div className="p-6 mt-auto">
          <div className="mb-6 p-4 bg-white/5 rounded-2xl space-y-2">
            <span className="text-[9px] uppercase font-black text-white/30 tracking-widest block">Sync State</span>
            <p className="text-[10px] text-white/70 font-bold flex items-center gap-2">
              {spreadsheetId ? (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-one-green shadow-[0_0_8px_rgba(52,199,89,0.4)]" />
                  Connected
                </>
              ) : (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-one-orange shadow-[0_0_8px_rgba(255,149,0,0.4)]" />
                  Pending Setup
                </>
              )}
            </p>
          </div>

          <div className="one-glass bg-white/10 rounded-3xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-one-blue flex items-center justify-center font-black text-sm">
                {user.displayName?.charAt(0) || 'A'}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold truncate">{user.displayName || 'Agent'}</p>
                <p className="text-[10px] font-bold text-white/50 truncate uppercase">{simulatedRole}</p>
              </div>
            </div>
            <button type="button" onClick={onLogout} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
              <LogOut size={18} className="text-white/70" />
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
        <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <Badge variant="blue" className="mb-3">Live Network Status: Active</Badge>
            <h1 className="text-4xl font-black tracking-tighter text-slate-900">
              {simulatedRole === 'reseller' && 'Agent Performance'}
              {simulatedRole === 'management' && 'Regional Oversight'}
              {simulatedRole === 'admin' && 'System Administration'}
            </h1>
            <p className="text-slate-400 font-medium mt-2 max-w-xl">
              Monitoring lead procurement, financial disbursements, and regional internet expansion metrics in real-time.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Sector</p>
              <p className="font-bold text-slate-900">{profile?.area || 'All Sectors'}</p>
            </div>
            <div className="w-12 h-12 rounded-2xl one-card flex items-center justify-center text-one-blue">
              <RefreshCw size={24} className={loading ? 'animate-spin' : ''} />
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={simulatedRole}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.4, cubicBezier: [0.4, 0, 0.2, 1] }}
          >
            <Suspense fallback={<DashboardLoading label={`Loading ${simulatedRole} view`} />}>
              {simulatedRole === 'admin' && <AdminView onSpreadsheetCreated={onSaveSpreadsheetId} savedSpreadsheetId={spreadsheetId} />}
              {simulatedRole === 'management' && <ManagementView currentUser={user} />}
              {simulatedRole === 'reseller' && <ResellerView user={user} userArea={profile?.area || 'Mombasa'} spreadsheetId={spreadsheetId} />}
            </Suspense>
          </motion.div>
        </AnimatePresence>

        <footer className="mt-20 py-8 border-t border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
          <span>© 2026 Mobiwave ISP Matrix</span>
          <div className="flex gap-6">
            <span>System Secure</span>
            <span>Google Cloud Connected</span>
          </div>
        </footer>
      </main>
    </div>
  );
}
