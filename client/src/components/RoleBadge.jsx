import React from 'react';
import { ShieldCheck, GraduationCap, BookOpenCheck } from 'lucide-react';
import { getRoleIdentity } from '../utils/roleIdentity';

const ROLE_ICON = {
  ADMIN: ShieldCheck,
  INSTRUCTOR: BookOpenCheck,
  APRENDIZ: GraduationCap,
};

const ROLE_COLORS = {
  ADMIN: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25',
  INSTRUCTOR: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/25',
  APRENDIZ: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
};

export function RoleAvatar({ rol, size = 'md', className = '' }) {
  const key = (rol || 'APRENDIZ').toUpperCase();
  const { label } = getRoleIdentity(key);
  const Icon = ROLE_ICON[key] || GraduationCap;
  const color = ROLE_COLORS[key] || ROLE_COLORS.APRENDIZ;
  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
  };
  const iconSizes = { sm: 16, md: 18, lg: 22 };

  return (
    <span
      title={label}
      className={`inline-flex items-center justify-center rounded-lg border shrink-0 select-none ${color} ${sizes[size] || sizes.md} ${className}`}
    >
      <Icon size={iconSizes[size] || 18} />
    </span>
  );
}

export function RoleBadge({ rol, className = '' }) {
  const key = (rol || 'APRENDIZ').toUpperCase();
  const { label } = getRoleIdentity(key);
  const Icon = ROLE_ICON[key] || GraduationCap;
  const color = ROLE_COLORS[key] || ROLE_COLORS.APRENDIZ;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-medium tracking-wide ${color} ${className}`}
    >
      <Icon size={11} />
      <span>{label}</span>
    </span>
  );
}
