import React, { useState } from 'react';
import { api } from '../services/api';
import { useToast } from './ui/ToastContext';
import { StatusBadge } from './ui/SharedUI';
import { User, Phone, Mail, FileText, CheckCircle2, AlertTriangle, X, Lock } from 'lucide-react';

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
    <div
      onClick={onClose}
      className="fixed inset-0 z-[120] bg-slate-950/65 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1D2130] border border-slate-200 dark:border-slate-700/80 shadow-2xl overflow-hidden"
      >
        {/* Encabezado */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700/80 flex items-center justify-between bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
              <User size={18} />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100 leading-tight">
                Perfil Institucional
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Información de cuenta y contacto
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-700/60 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Datos Institucionales Inmutables */}
          <div className="rounded-xl bg-slate-100/90 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 divide-y divide-slate-200 dark:divide-slate-700/70 text-xs">
            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <span className="text-slate-600 dark:text-slate-300 flex items-center gap-2 font-medium">
                <Lock size={13} className="text-indigo-500 dark:text-indigo-400 shrink-0" />
                Rol Institucional
              </span>
              <StatusBadge status={user?.rol} />
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <span className="text-slate-600 dark:text-slate-300 flex items-center gap-2 font-medium shrink-0">
                <Mail size={13} className="text-indigo-500 dark:text-indigo-400 shrink-0" />
                Correo
              </span>
              <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                {user?.correo}
              </span>
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <span className="text-slate-600 dark:text-slate-300 flex items-center gap-2 font-medium">
                <FileText size={13} className="text-indigo-500 dark:text-indigo-400 shrink-0" />
                Documento
              </span>
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700">
                {user?.documento || 'No registrado'}
              </span>
            </div>
          </div>

          {/* Campos Editables */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Nombre *
              </label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                Apellido *
              </label>
              <input
                type="text"
                value={apellido}
                onChange={(e) => setApellido(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              Teléfono de contacto
            </label>
            <div className="relative">
              <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Ej. +57 310 1234567"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
              />
            </div>
          </div>

          {mensajeError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle size={14} className="shrink-0" /> <span>{mensajeError}</span>
            </div>
          )}

          {mensajeExito && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 size={14} className="shrink-0" /> <span>{mensajeExito}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-700/80">
            <button
              type="button"
              onClick={onClose}
              className="px-4 h-10 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition-colors"
            >
              Cerrar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="px-5 h-10 rounded-xl bg-[#4056A1] hover:bg-[#344889] dark:bg-[#8F9FE8] dark:hover:bg-[#A6B3F0] text-white dark:text-[#171923] text-sm font-semibold transition-colors disabled:opacity-50"
            >
              {guardando ? 'Guardando...' : 'Actualizar Perfil'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
