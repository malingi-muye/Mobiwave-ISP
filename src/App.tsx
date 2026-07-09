import React, { Suspense, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { collection, deleteDoc, deleteField, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from 'firebase/firestore/lite';
import { db, googleSignIn, logoutUser, signInWithPasscode, createPasscodeAccount, auth } from './lib/firebase';
import { UserProfile, UserRole } from './types';

const LandingPage = React.lazy(() => import('./pages/LandingPage'));
const AuthPage = React.lazy(() => import('./pages/AuthPage'));
const DashboardPage = React.lazy(() => import('./pages/DashboardPage'));
const RequestLinkView = React.lazy(() => import('./components/RequestLinkView'));

function AppLoader({ label }: { label: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg-main px-6 text-slate-700">
      <div className="one-card w-full max-w-md p-8 text-center">
        <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-one-blue/15 border-t-one-blue" />
        <h1 className="text-xl font-black tracking-tight text-slate-950">{label}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Preparing secure workspace.
        </p>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [spreadsheetId, setSpreadsheetId] = useState<string | null>(null);
  const [shellView, setShellView] = useState<'landing' | 'auth'>('landing');
  const [publicReqId, setPublicReqId] = useState<string | null>(null);
  const [showPublicCreator, setShowPublicCreator] = useState(false);
  const [activeTab, setActiveTab] = useState<'google' | 'passcode'>('google');
  const [bypassEmail, setBypassEmail] = useState('');
  const [bypassCode, setBypassCode] = useState('');
  const [bypassError, setBypassError] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reqValue = params.get('reqId');
    if (reqValue) setPublicReqId(reqValue);

    const mode = params.get('mode');
    if (mode === 'fill-request') setShowPublicCreator(true);

    const savedSheet = localStorage.getItem('central_spreadsheet_id');
    if (savedSheet) setSpreadsheetId(savedSheet);

    getDoc(doc(db, 'settings', 'sheets'))
      .then((sheetDoc) => {
        if (sheetDoc.exists()) {
          const cloudSpreadsheetId = sheetDoc.data()?.spreadsheetId;
          if (cloudSpreadsheetId) {
            setSpreadsheetId(cloudSpreadsheetId);
            localStorage.setItem('central_spreadsheet_id', cloudSpreadsheetId);
          } else if (savedSheet) {
            setDoc(doc(db, 'settings', 'sheets'), {
              spreadsheetId: savedSheet,
              updatedAt: new Date().toISOString(),
            }).catch(() => {});
          }
        } else if (savedSheet) {
          setDoc(doc(db, 'settings', 'sheets'), {
            spreadsheetId: savedSheet,
            updatedAt: new Date().toISOString(),
          }).catch(() => {});
        }
      })
      .catch((error) => {
        console.warn('Failed to load sheet settings:', error);
      });

    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      if (currentUser) {
        try {
          const syncedProfile = await loadUserProfile(currentUser);
          setUser(currentUser);
          setProfile(syncedProfile);
          setAuthError(null);
        } catch (error) {
          console.error('Auth state rejected:', error);
          setAuthError(error instanceof Error ? error.message : 'Account access blocked.');
          setUser(null);
          setProfile(null);
          await logoutUser().catch(() => {});
        }
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loadUserProfile = async (currentUser: User): Promise<UserProfile> => {
    const userEmail = currentUser.email?.toLowerCase().trim() || '';
    const docRef = doc(db, 'users', currentUser.uid);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data() as UserProfile & { password?: string };
      if (data.disabled) {
        throw new Error('This account is disabled.');
      }
      const isAdminEmail = userEmail === 'malingib9@gmail.com';
      const nextProfile = { ...data };
      if (data.password) {
        if (!nextProfile.passcode) {
          nextProfile.passcode = data.password;
        }
        await updateDoc(docRef, {
          passcode: nextProfile.passcode,
          password: nextProfile.passcode,
        });
      }
      if (isAdminEmail && nextProfile.role !== 'admin') {
        nextProfile.role = 'admin';
        await updateDoc(docRef, { role: 'admin' });
      }
      return nextProfile;
    }

    const usersQuery = query(collection(db, 'users'), where('email', '==', userEmail));
    const querySnap = await getDocs(usersQuery);

    if (!querySnap.empty) {
      const preRegDoc = querySnap.docs[0];
      const preRegData = preRegDoc.data() as UserProfile & { password?: string };
      if (preRegData.disabled) {
        throw new Error('This account is disabled.');
      }
      if (preRegDoc.id !== currentUser.uid) await deleteDoc(doc(db, 'users', preRegDoc.id));

      const passcode = preRegData.passcode || preRegData.password;
      const { password: _legacyPassword, ...profileData } = preRegData;

      const mergedProfile: UserProfile = {
        ...profileData,
        uid: currentUser.uid,
        email: userEmail,
        displayName: currentUser.displayName || preRegData.displayName || 'Coastal Agent',
        passcode,
      };

      await setDoc(docRef, {
        ...mergedProfile,
        password: passcode,
      } as any);
      return mergedProfile;
    }

    const isAdminEmail = userEmail === 'malingib9@gmail.com';
    const defaultRole: UserRole = isAdminEmail ? 'admin' : 'reseller';
    const newProfile: UserProfile = {
      uid: currentUser.uid,
      email: userEmail,
      displayName: currentUser.displayName || 'Coastal Agent',
      role: defaultRole,
      area: 'Mombasa',
    };
    await setDoc(docRef, newProfile);
    return newProfile;
  };

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setAuthError(null);
    setBypassError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        const syncedProfile = await loadUserProfile(result.user);
        setUser(result.user);
        setProfile(syncedProfile);
      }
    } catch (err) {
      console.error('Sign in failed:', err);
      setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
      setUser(null);
      setProfile(null);
      await logoutUser().catch(() => {});
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handlePasscodeLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setBypassError(null);
    setAuthError(null);
    try {
      const currentUser = await signInWithPasscode(bypassEmail.toLowerCase().trim(), bypassCode.trim());
      const syncedProfile = await loadUserProfile(currentUser);
      setUser(currentUser);
      setProfile(syncedProfile);
    } catch (err) {
      console.error('Passcode login failed:', err);
      setUser(null);
      setProfile(null);
      const typedEmail = bypassEmail.toLowerCase().trim();
      const typedPassword = bypassCode.trim();
      const authCode = (err as { code?: string } | null)?.code;

      if (authCode === 'auth/user-not-found') {
        try {
          const legacySnap = await getDocs(query(collection(db, 'users'), where('email', '==', typedEmail)));
          if (!legacySnap.empty) {
            const legacyProfile = legacySnap.docs[0].data() as UserProfile;
            const legacyPasscode = String((legacyProfile as any).passcode || (legacyProfile as any).password || '').trim();
            if (legacyPasscode && legacyPasscode === typedPassword) {
              await createPasscodeAccount(typedEmail, legacyPasscode, legacyProfile.displayName || undefined);
              await signInWithPasscode(typedEmail, legacyPasscode);
              const migratedUser = auth.currentUser;
              if (migratedUser) {
                await setDoc(doc(db, 'users', migratedUser.uid), {
                  ...legacyProfile,
                  uid: migratedUser.uid,
                  email: typedEmail,
                  displayName: migratedUser.displayName || legacyProfile.displayName,
                  role: legacyProfile.role,
                  area: legacyProfile.area || 'Mombasa',
                  disabled: false,
                  passcode: legacyPasscode,
                  password: deleteField(),
                } as any, { merge: true });
                setUser(migratedUser);
                const migratedProfile = await loadUserProfile(migratedUser);
                setProfile(migratedProfile);
                return;
              }
            }
          }
        } catch (migrationError) {
          console.warn('Legacy passcode migration failed:', migrationError);
        }
      }

      setBypassError('Invalid email or passcode.');
      await logoutUser().catch(() => {});
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    setUser(null);
    setProfile(null);
    setShellView('landing');
    setAuthError(null);
    setBypassError(null);
    setBypassEmail('');
    setBypassCode('');
  };

  const saveSpreadsheetId = async (id: string) => {
    setSpreadsheetId(id);
    localStorage.setItem('central_spreadsheet_id', id);
    await setDoc(doc(db, 'settings', 'sheets'), {
      spreadsheetId: id,
      updatedAt: new Date().toISOString(),
    });
  };

  if (publicReqId) {
    return (
      <Suspense fallback={<AppLoader label="Loading public request" />}>
        <RequestLinkView
        requestId={publicReqId}
        onBackToApp={() => {
          window.history.replaceState({}, '', window.location.pathname);
          setPublicReqId(null);
        }}
        />
      </Suspense>
    );
  }

  if (showPublicCreator) {
    return (
      <Suspense fallback={<AppLoader label="Loading request form" />}>
        <RequestLinkView
          requestId={null}
        onBackToApp={() => {
          window.history.replaceState({}, '', window.location.pathname);
          setShowPublicCreator(false);
        }}
      />
      </Suspense>
    );
  }

  if (user && profile) {
    return (
      <Suspense fallback={<AppLoader label="Loading dashboard" />}>
        <DashboardPage
          user={user}
          profile={profile}
          loading={loading}
          spreadsheetId={spreadsheetId}
          onLogout={handleLogout}
          onOpenPublicForm={() => setShowPublicCreator(true)}
          onSaveSpreadsheetId={saveSpreadsheetId}
        />
      </Suspense>
    );
  }

  if (user && !profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg-main px-6 text-slate-700">
        <div className="one-card w-full max-w-md p-8 text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-one-blue/15 border-t-one-blue" />
          <h1 className="text-xl font-black tracking-tight text-slate-950">Loading account</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Verifying permissions and syncing your dashboard profile.
          </p>
        </div>
      </div>
    );
  }

  if (shellView === 'auth') {
    return (
      <Suspense fallback={<AppLoader label="Loading login" />}>
        <AuthPage
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          bypassEmail={bypassEmail}
          setBypassEmail={setBypassEmail}
          bypassCode={bypassCode}
          setBypassCode={setBypassCode}
          bypassError={bypassError}
          authError={authError}
          isLoggingIn={isLoggingIn}
          onGoogleLogin={handleGoogleLogin}
          onBypassLogin={handlePasscodeLogin}
          onBackToLanding={() => {
            setShellView('landing');
            setAuthError(null);
            setBypassError(null);
          }}
          onOpenPublicForm={() => setShowPublicCreator(true)}
        />
      </Suspense>
    );
  }

  return (
    <Suspense fallback={<AppLoader label="Loading landing page" />}>
      <LandingPage
        onLoginClick={() => setShellView('auth')}
        onOpenPublicForm={() => setShowPublicCreator(true)}
      />
    </Suspense>
  );
}
