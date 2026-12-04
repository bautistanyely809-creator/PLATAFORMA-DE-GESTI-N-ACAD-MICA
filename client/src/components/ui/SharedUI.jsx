import React from 'react';
import { Sun, Moon, Inbox, AlertTriangle, X } from 'lucide-react';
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
      className={`inline-flex items-center justify-center gap-2 px-3 h-9 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[#2563EB] dark:hover:border-[#60A5FA] transition-colors text-xs font-medium ${className}`}
    >
      {isDark ? (
        <>
          <Sun size={15} className="text-amber-400" />
          <span className="hidden sm:inline">Claro</span>
        </>
      ) : (
        <>
          <Moon size={15} className="text-[#2563EB]" />
          <span className="hidden sm:inline">Oscuro</span>
        </>
      )}
    </button>
  );
}

export function StatusBadge({ status, label }) {
  const normalized = String(status || '').toUpperCase();
  let styles = 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700';

  if (['APROBADO', 'APROBADA', 'ACTIVO', 'VERIFICADO', 'ASISTIO', 'PRESENTE', 'RESUELTA', 'DISPONIBLE'].includes(normalized)) {
    styles = 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800';
  } else if (['PENDIENTE', 'EN_PROCESO', 'EN_REVISION', 'RETARDO', 'MANTENIMIENTO'].includes(normalized)) {
    styles = 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800';
  } else if (['NO_APROBADO', 'NO_APROBADA', 'REPROBADO', 'INACTIVO', 'BLOQUEADO', 'AUSENTE', 'CRITICO', 'RECHAZADA'].includes(normalized)) {
    styles = 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800';
  } else if (['INFO', 'ADMIN', 'INSTRUCTOR', 'APRENDIZ'].includes(normalized)) {
    styles = 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800';
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles}`}>
      {label || status}
    </span>
  );
}

export function EmptyState({ icon: Icon = Inbox, title = 'Sin registros disponibles', description = 'No hay información para mostrar con los filtros actuales.', action = null }) {
  return (
    <div className="edunova-card p-10 text-center flex flex-col items-center justify-center gap-3">
      <div className="w-12 h-12 rounded-2xl bg-[#DBEAFE] dark:bg-blue-950/60 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center">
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
    ? 'bg-rose-600 hover:bg-rose-700 text-white'
    : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4" role="dialog" aria-modal="true">
      <div className="edunova-card w-full max-w-md p-6 shadow-elevated space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${variant === 'danger' ? 'bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400' : 'bg-[#DBEAFE] text-[#2563EB] dark:bg-blue-950/60 dark:text-[#60A5FA]'}`}>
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
