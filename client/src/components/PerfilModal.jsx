import React, { useState } from 'react';
import { api } from '../services/api';
import { useToast } from './ui/ToastContext';
import { StatusBadge } from './ui/SharedUI';
import { User, Phone, CheckCircle2, AlertTriangle, X, Lock } from 'lucide-react';

export default function PerfilModal({ user, onClose, onUserUpdated }) {
  const { addToast } = useToast();
  const [telefono, setTelefono] = useState(user?.telefono || '');
  const [nombre, setNombre] = useState(user?.nombre || '');
  const [apellido, setApellido] = useState(user?.apellido || '');
  const [guardando, setGuardando] = useState(false);
  const [mensajeExito, setMensajeExito] = useState('');
  const [mensajeError, setMensajeError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensajeError('');
    setMensajeExito('');
    if (!nombre.trim() || !apellido.trim()) {
      setMensajeError('Nombre y apellido son obligatorios.');
      return;
    }

    setGuardando(true);
    try {
      const res = await api.auth.actualizarPerfil({
        telefono: telefono.trim(),
        nombre: nombre.trim(),
        apellido: apellido.trim()
      });

      const msg = res.message || 'Perfil actualizado exitosamente.';
      setMensajeExito(msg);
      addToast(msg, 'success');

      const updated = {
        ...user,
        telefono: telefono.trim(),
        nombre: nombre.trim(),
        apellido: apellido.trim()
      };
      localStorage.setItem('edunova_current_user', JSON.stringify(updated));
      if (onUserUpdated) onUserUpdated(updated);
      setTimeout(() => onClose(), 900);
    } catch (err) {
      const msg = err.message || 'Error al actualizar el perfil.';
      setMensajeError(msg);
      addToast(msg, 'error');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="edunova-card max-w-md w-full p-6 space-y-5 shadow-elevated">
        <div className="flex items-center justify-between pb-3 border-b border-[var(--border-color)]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#DBEAFE] dark:bg-blue-500/15 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center">
              <User size={16} />
            </div>
            <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
              Perfil Institucional
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-1 rounded-lg"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-3.5 rounded-xl bg-[var(--bg-surface-secondary)] border border-[var(--border-color)] space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-secondary)] flex items-center gap-1.5">
                <Lock size={12} className="text-[#2563EB] dark:text-[#60A5FA]" />
                Rol Institucional
              </span>
              <StatusBadge status={user?.rol} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-secondary)] flex items-center gap-1.5">
                <Lock size={12} className="text-[#2563EB] dark:text-[#60A5FA]" />
                Correo Institucional
              </span>
              <span className="font-medium text-[var(--text-primary)]">{user?.correo}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-secondary)] flex items-center gap-1.5">
                <Lock size={12} className="text-[#2563EB] dark:text-[#60A5FA]" />
                Documento
              </span>
              <span className="font-mono text-[var(--text-primary)]">{user?.documento || '1075000000'}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-primary)] mb-1">Nombre *</label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="edunova-input"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-primary)] mb-1">Apellido *</label>
              <input
                type="text"
                value={apellido}
                onChange={(e) => setApellido(e.target.value)}
                className="edunova-input"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-primary)] mb-1">Teléfono de contacto</label>
            <div className="relative">
              <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
              <input
                type="text"
                placeholder="Ej. +57 310 1234567"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                className="edunova-input pl-10"
              />
            </div>
          </div>

          {mensajeError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle size={14} /> <span>{mensajeError}</span>
            </div>
          )}

          {mensajeExito && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 size={14} /> <span>{mensajeExito}</span>
            </div>
          )}

          <div className="flex justify-end gap-2.5 pt-2 border-t border-[var(--border-color)]">
            <button type="button" onClick={onClose} className="edunova-btn-secondary">
              Cerrar
            </button>
            <button type="submit" disabled={guardando} className="edunova-btn-primary">
              {guardando ? 'Guardando...' : 'Actualizar Perfil'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
