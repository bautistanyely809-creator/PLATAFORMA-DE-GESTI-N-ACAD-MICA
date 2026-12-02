import React from 'react';
import { getRoleIdentity } from '../utils/roleIdentity';

export function RoleAvatar({ rol, size = 'md', className = '' }) {
  const { emoji, label } = getRoleIdentity(rol);
  const sizes = {
    sm: 'w-7 h-7 text-sm',
    md: 'w-8 h-8 text-base',
    lg: 'w-11 h-11 text-xl'
  };
  return (
    <span
      title={label}
      className={`inline-flex items-center justify-center rounded-[3px] bg-[#1d1a18] border border-[#3d3a39] shrink-0 select-none ${sizes[size] || sizes.md} ${className}`}
    >
      {emoji}
    </span>
  );
}

export function RoleBadge({ rol, showEmoji = true, className = '' }) {
  const { emoji, label, badgeClass } = getRoleIdentity(rol);
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[3px] border font-mono text-[10px] uppercase tracking-wider ${badgeClass} ${className}`}
    >
      {showEmoji && <span>{emoji}</span>}
      <span>{label}</span>
    </span>
  );
}
