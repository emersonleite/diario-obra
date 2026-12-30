'use client';

import { HardHat, LogOut } from 'lucide-react';
import type { AuthUser, UserRole } from '@/types/contracts';

interface AppHeaderProps {
  user: AuthUser;
  onLogout: () => void;
}

const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Engenheiro Coordenador',
  FIELD_USER: 'Mestre de Obra',
};

const ROLE_BADGE_STYLES: Record<UserRole, string> = {
  ADMIN: 'bg-amber-100 text-amber-800 border-amber-200',
  FIELD_USER: 'bg-sky-100 text-sky-800 border-sky-200',
};

export function AppHeader({ user, onLogout }: AppHeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-amber-400">
            <HardHat className="h-5 w-5" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-slate-900">
              Diário de Obras
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium text-slate-900">{user.name}</p>
            <p className="text-xs text-slate-500">{user.email}</p>
          </div>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${ROLE_BADGE_STYLES[user.role]}`}
          >
            {ROLE_LABELS[user.role]}
          </span>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sair
          </button>
        </div>
      </div>
    </header>
  );
}
