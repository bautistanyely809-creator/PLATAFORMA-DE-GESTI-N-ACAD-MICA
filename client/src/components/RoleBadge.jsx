import React from 'react';
import { ShieldCheck, GraduationCap, BookOpenCheck } from 'lucide-react';
import { getRoleIdentity } from '../utils/roleIdentity';

const ROLE_ICON = {
  ADMIN: ShieldCheck,
  INSTRUCTOR: BookOpenCheck,
  APRENDIZ: GraduationCap,
};

const ROLE_COLORS = {
  ADMIN: 'bg-[#B69A69]/15 text-[#9A7F52] dark:text-[#C5A875] border-[#B69A69]/35',
  INSTRUCTOR: 'bg-[#EAE5DA] dark:bg-[#302E28] text-[#292824] dark:text-[#F0EDE5] border-[#D4CEC2] dark:border-[#4F4B41]',
  APRENDIZ: 'bg-[#52745D]/12 text-[#52745D] dark:text-[#82A58A] border-[#52745D]/30',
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
