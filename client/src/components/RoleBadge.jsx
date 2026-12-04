import React from 'react';
import { ShieldCheck, GraduationCap, BookOpenCheck } from 'lucide-react';
import { getRoleIdentity } from '../utils/roleIdentity';

const ROLE_ICON = {
  ADMIN: ShieldCheck,
  INSTRUCTOR: BookOpenCheck,
  APRENDIZ: GraduationCap,
};

const ROLE_COLORS = {
  ADMIN: 'bg-[#1F2F98]/12 dark:bg-[#787FF6]/20 text-[#1F2F98] dark:text-[#7BD5F5] border-[#1F2F98]/25 dark:border-[#7BD5F5]/30',
  INSTRUCTOR: 'bg-[#787FF6]/15 text-[#565DE0] dark:text-[#7BD5F5] border-[#787FF6]/30',
  APRENDIZ: 'bg-[#4ADEDE]/18 text-[#0D9488] dark:text-[#4ADEDE] border-[#4ADEDE]/35',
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
      className={`inline-flex items-center justify-center rounded-xl border backdrop-blur-md shrink-0 select-none ${color} ${sizes[size] || sizes.md} ${className}`}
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
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border backdrop-blur-sm text-[11px] font-medium tracking-wide ${color} ${className}`}
    >
      <Icon size={11} />
      <span>{label}</span>
    </span>
  );
}
