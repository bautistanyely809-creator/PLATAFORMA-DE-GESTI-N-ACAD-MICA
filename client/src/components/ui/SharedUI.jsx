import React from 'react';
import {
  Sun,
  Moon,
  Inbox,
  AlertTriangle,
  X,
  CheckCircle2,
  Clock,
  AlertCircle,
  Info,
  RotateCcw
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      className={`inline-flex items-center justify-center gap-2 px-3 h-9 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--color-primary)] transition-colors text-xs font-medium ${className}`}
    >
      {isDark ? (
        <>
          <Sun size={15} className="text-[#F0A85B]" />
          <span className="hidden sm:inline">Claro</span>
        </>
      ) : (
        <>
          <Moon size={15} className="text-[#4056A1]" />
          <span className="hidden sm:inline">Oscuro</span>
        </>
      )}
    </button>
  );
}

export function StatusBadge({ status, label }) {
  const normalized = String(status || '').toUpperCase();

  let bg = 'bg-[var(--bg-surface-secondary)] text-[var(--text-secondary)] border-[var(--border-color)]';
  let Icon = Info;

  if (['APROBADO', 'APROBADA', 'ACTIVO', 'VERIFICADO', 'ASISTIO', 'PRESENTE', 'RESUELTA', 'DISPONIBLE', 'SUPERADA'].includes(normalized)) {
    bg = 'bg-[#E1F3E9] text-[#299D69] border-[#299D69]/25 dark:bg-[#203B30] dark:text-[#62C4BB] dark:border-[#299D69]/40';
    Icon = CheckCircle2;
  } else if (['PENDIENTE', 'EN_PROCESO', 'EN_REVISION', 'RETARDO', 'MANTENIMIENTO', 'PUBLICADA', 'ACTIVA'].includes(normalized)) {
    bg = 'bg-[#FFF2DC] text-[#D99A3D] border-[#D99A3D]/25 dark:bg-[#493B2D] dark:text-[#F0A85B] dark:border-[#F0A85B]/35';
    Icon = Clock;
  } else if (['NO_APROBADO', 'NO_APROBADA', 'REPROBADO', 'INACTIVO', 'BLOQUEADO', 'AUSENTE', 'CRITICO', 'RECHAZADA', 'REQUIERE_CORRECCION'].includes(normalized)) {
    bg = 'bg-[#FCE8E9] text-[#D95B63] border-[#D95B63]/25 dark:bg-[#482B33] dark:text-[#F28B92] dark:border-[#D95B63]/40';
    Icon = AlertCircle;
  } else if (['RECUPERACION', 'REQUIERE_REFUERZO'].includes(normalized)) {
    bg = 'bg-[#EAE4FC] text-[#7968C9] border-[#8B7BD8]/30 dark:bg-[#303957] dark:text-[#B9A8F5] dark:border-[#8B7BD8]/40';
    Icon = RotateCcw;
  } else if (['INFO', 'ADMIN', 'INSTRUCTOR', 'APRENDIZ', 'ENTREGADA'].includes(normalized)) {
    bg = 'bg-[#E5EFFB] text-[#4056A1] border-[#4D91D9]/25 dark:bg-[#263950] dark:text-[#8F9FE8] dark:border-[#4D91D9]/35';
    Icon = Info;
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${bg}`}>
      <Icon size={12} className="shrink-0" aria-hidden="true" />
      <span>{label || status}</span>
    </span>
  );
}

export function EmptyState({ icon: Icon = Inbox, title = 'Sin registros disponibles', description = 'No hay información para mostrar con los filtros actuales.', action = null }) {
  return (
    <div className="edunova-card p-10 text-center flex flex-col items-center justify-center gap-3">
      <div className="w-12 h-12 rounded-2xl bg-[var(--color-primary-soft)] text-[var(--color-primary)] flex items-center justify-center">
        <Icon size={24} />
      </div>
      <div className="space-y-1 max-w-md">
        <h4 className="text-base font-semibold text-[var(--text-primary)]">{title}</h4>
        <p className="text-sm text-[var(--text-secondary)]">{description}</p>
      </div>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function ConfirmModal({ open, title, message, confirmLabel = 'Confirmar', cancelLabel = 'Cancelar', variant = 'danger', onConfirm, onCancel, isLoading = false }) {
  if (!open) return null;

  const btnStyle = variant === 'danger'
    ? 'bg-[#D95B63] hover:bg-[#C2474F] text-white'
    : 'bg-[#4056A1] hover:bg-[#344889] text-white dark:bg-[#8F9FE8] dark:text-[#171923]';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#171923]/60 backdrop-blur-sm p-4" role="dialog" aria-modal="true">
      <div className="edunova-card w-full max-w-md p-6 shadow-elevated space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${variant === 'danger' ? 'bg-[#FCE8E9] text-[#D95B63] dark:bg-[#482B33]' : 'bg-[var(--color-primary-soft)] text-[var(--color-primary)]'}`}>
              <AlertTriangle size={20} />
            </div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">{title}</h3>
          </div>
          <button onClick={onCancel} aria-label="Cerrar diálogo" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-1 rounded-lg">
            <X size={18} />
          </button>
        </div>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{message}</p>
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button type="button" onClick={onCancel} disabled={isLoading} className="edunova-btn-secondary">
            {cancelLabel}
          </button>
          <button type="button" onClick={onConfirm} disabled={isLoading} className={`px-4 h-10 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 ${btnStyle}`}>
            {isLoading ? 'Procesando...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
