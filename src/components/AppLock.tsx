import { useEffect, useRef, useState } from 'react';
import { Lock, Unlock, Eye, EyeOff, ShieldCheck, KeyRound, AlertCircle, X } from 'lucide-react';

const STORAGE_KEY = 'app_lock_hash';
const SESSION_KEY = 'app_unlocked';

// Simple hash using Web Crypto API
async function hashPassword(password: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

type Mode = 'unlock' | 'setup' | 'change';

interface AppLockProps {
  children: React.ReactNode;
}

export default function AppLock({ children }: AppLockProps) {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [hasPassword, setHasPassword] = useState(false);
  const [mode, setMode] = useState<Mode>('unlock');
  const [showChangeModal, setShowChangeModal] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    const session = sessionStorage.getItem(SESSION_KEY);
    setHasPassword(!!stored);
    if (stored && session === 'true') {
      setIsUnlocked(true);
    } else if (!stored) {
      // No password set yet — show setup
      setMode('setup');
    } else {
      setMode('unlock');
    }
  }, []);

  function handleUnlocked() {
    sessionStorage.setItem(SESSION_KEY, 'true');
    setIsUnlocked(true);
  }

  function handlePasswordSet() {
    setHasPassword(true);
    handleUnlocked();
  }

  function handleLock() {
    sessionStorage.removeItem(SESSION_KEY);
    setIsUnlocked(false);
    setMode('unlock');
  }

  if (!isUnlocked) {
    return (
      <LockScreen
        mode={mode}
        onUnlocked={handleUnlocked}
        onPasswordSet={handlePasswordSet}
      />
    );
  }

  return (
    <>
      {children}
      {/* Lock button overlay */}
      <LockButton onLock={handleLock} onChangePassword={() => setShowChangeModal(true)} />
      {showChangeModal && (
        <ChangePasswordModal
          onClose={() => setShowChangeModal(false)}
          onChanged={() => setShowChangeModal(false)}
        />
      )}
    </>
  );
}

// ─── Lock Screen ────────────────────────────────────────────────────────────

function LockScreen({
  mode,
  onUnlocked,
  onPasswordSet,
}: {
  mode: Mode;
  onUnlocked: () => void;
  onPasswordSet: () => void;
}) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!password.trim()) {
      setError('Password tidak boleh kosong');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'setup') {
        if (password.length < 4) {
          setError('Password minimal 4 karakter');
          return;
        }
        if (password !== confirm) {
          setError('Password tidak cocok');
          return;
        }
        const hash = await hashPassword(password);
        localStorage.setItem(STORAGE_KEY, hash);
        onPasswordSet();
      } else {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) {
          setError('Tidak ada password tersimpan');
          return;
        }
        const hash = await hashPassword(password);
        if (hash === stored) {
          onUnlocked();
        } else {
          setError('Password salah');
          setPassword('');
          inputRef.current?.focus();
        }
      }
    } finally {
      setLoading(false);
    }
  }

  const isSetup = mode === 'setup';

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Background dots */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.4) 1px, transparent 0)',
          backgroundSize: '32px 32px',
        }}
      />

      <div className="relative z-10 w-full max-w-sm px-4">
        {/* Icon */}
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-sm ring-1 ring-white/20">
            {isSetup ? (
              <ShieldCheck className="h-8 w-8 text-emerald-400" />
            ) : (
              <Lock className="h-8 w-8 text-white" />
            )}
          </div>
          <div className="text-center">
            <h1 className="text-xl font-semibold text-white">
              {isSetup ? 'Buat Password' : 'Masukkan Password'}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              {isSetup
                ? 'Buat password untuk mengamankan aplikasi ini'
                : 'Masukkan password untuk membuka aplikasi'}
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Password */}
          <div className="relative">
            <input
              ref={inputRef}
              type={showPass ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(null);
              }}
              placeholder={isSetup ? 'Password baru' : 'Password'}
              className="w-full rounded-xl border border-white/10 bg-white/10 px-4 py-3 pr-12 text-sm text-white placeholder:text-slate-500 outline-none backdrop-blur-sm transition focus:border-white/30 focus:ring-2 focus:ring-white/20"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {/* Confirm (setup only) */}
          {isSetup && (
            <div className="relative">
              <input
                type={showConfirm ? 'text' : 'password'}
                value={confirm}
                onChange={(e) => {
                  setConfirm(e.target.value);
                  setError(null);
                }}
                placeholder="Konfirmasi password"
                className="w-full rounded-xl border border-white/10 bg-white/10 px-4 py-3 pr-12 text-sm text-white placeholder:text-slate-500 outline-none backdrop-blur-sm transition focus:border-white/30 focus:ring-2 focus:ring-white/20"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
              >
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-rose-500/20 px-3 py-2 text-sm text-rose-300 ring-1 ring-rose-500/30">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 active:scale-[0.98] disabled:opacity-60"
          >
            {loading ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-900/30 border-t-slate-900" />
            ) : isSetup ? (
              <ShieldCheck className="h-4 w-4" />
            ) : (
              <Unlock className="h-4 w-4" />
            )}
            {isSetup ? 'Simpan & Buka' : 'Buka Aplikasi'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-600">
          Password tersimpan lokal di browser ini
        </p>
      </div>
    </div>
  );
}

// ─── Lock Button (shown when unlocked) ──────────────────────────────────────

function LockButton({
  onLock,
  onChangePassword,
}: {
  onLock: () => void;
  onChangePassword: () => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2">
      {open && (
        <div className="mb-1 flex flex-col gap-1.5 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg shadow-slate-200/80">
          <button
            onClick={() => {
              setOpen(false);
              onChangePassword();
            }}
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 whitespace-nowrap"
          >
            <KeyRound className="h-4 w-4" />
            Ganti Password
          </button>
          <button
            onClick={() => {
              setOpen(false);
              onLock();
            }}
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50 whitespace-nowrap"
          >
            <Lock className="h-4 w-4" />
            Kunci Aplikasi
          </button>
        </div>
      )}
      <button
        onClick={() => setOpen((v) => !v)}
        title={open ? 'Tutup' : 'Kunci / Pengaturan'}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg shadow-slate-900/30 transition hover:bg-slate-700 active:scale-[0.95]"
      >
        {open ? <X className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
      </button>
    </div>
  );
}

// ─── Change Password Modal ───────────────────────────────────────────────────

function ChangePasswordModal({
  onClose,
  onChanged,
}: {
  onClose: () => void;
  onChanged: () => void;
}) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!current || !next || !confirm) {
      setError('Semua field wajib diisi');
      return;
    }
    if (next.length < 4) {
      setError('Password baru minimal 4 karakter');
      return;
    }
    if (next !== confirm) {
      setError('Password baru tidak cocok');
      return;
    }

    setLoading(true);
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const currentHash = await hashPassword(current);
      if (currentHash !== stored) {
        setError('Password saat ini salah');
        return;
      }
      const newHash = await hashPassword(next);
      localStorage.setItem(STORAGE_KEY, newHash);
      onChanged();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-sm rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100">
              <KeyRound className="h-4 w-4 text-slate-600" />
            </div>
            <h2 className="text-sm font-semibold text-slate-900">Ganti Password</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 p-5">
          {/* Current */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-500">
              Password Saat Ini
            </label>
            <div className="relative">
              <input
                autoFocus
                type={showCurrent ? 'text' : 'password'}
                value={current}
                onChange={(e) => { setCurrent(e.target.value); setError(null); }}
                placeholder="Password lama"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 pr-10 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
              >
                {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* New */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-500">
              Password Baru
            </label>
            <div className="relative">
              <input
                type={showNext ? 'text' : 'password'}
                value={next}
                onChange={(e) => { setNext(e.target.value); setError(null); }}
                placeholder="Min. 4 karakter"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 pr-10 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
              />
              <button
                type="button"
                onClick={() => setShowNext((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
              >
                {showNext ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Confirm */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-500">
              Konfirmasi Password Baru
            </label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => { setConfirm(e.target.value); setError(null); }}
              placeholder="Ulangi password baru"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-60"
            >
              {loading && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              )}
              Simpan Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
