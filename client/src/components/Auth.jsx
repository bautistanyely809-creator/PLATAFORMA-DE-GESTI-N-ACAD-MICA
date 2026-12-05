import React, { useState } from 'react';
import { api } from '../services/api';
import { ThemeToggle } from './ui/SharedUI';
import { useToast } from './ui/ToastContext';
import {
  ShieldCheck,
  GraduationCap,
  Users,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  BookOpen
} from 'lucide-react';

export default function Auth({ onLoginSuccess }) {
  const { addToast } = useToast();
  const [selectedRole, setSelectedRole] = useState('APRENDIZ');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [cargando, setCargando] = useState(false);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const roleConfig = {
    APRENDIZ: {
      title: 'Aprendiz',
      portalTitle: 'Portal del Aprendiz',
      badge: 'ADSO · ESTUDIANTE',
      subtitle: 'Consulta tus calificaciones, entregas de evidencias, asistencia y tutor IA.',
      icon: Users,
      demoEmail: 'anyely.valeria@edunova.edu.co',
      demoPass: 'edunova2026'
    },
    INSTRUCTOR: {
      title: 'Instructor',
      portalTitle: 'Portal del Instructor',
      badge: 'DOCENTE TITULAR',
      subtitle: 'Evalúa evidencias, gestiona competencias (RAPs), asistencia y planes de mejora.',
      icon: GraduationCap,
      demoEmail: 'carlos.mendoza@edunova.edu.co',
      demoPass: 'edunova2026'
    },
    ADMIN: {
      title: 'Administrador',
      portalTitle: 'Administración Central',
      badge: 'DIRECCIÓN ACADÉMICA',
      subtitle: 'Administra usuarios, programas, fichas de formación y reportes institucionales.',
      icon: ShieldCheck,
      demoEmail: 'admin@edunova.edu.co',
      demoPass: 'edunova2026'
    }
  };

  const currentRoleInfo = roleConfig[selectedRole];
  const CurrentRoleIcon = currentRoleInfo.icon;

  const handleSelectRole = (roleKey) => {
    setSelectedRole(roleKey);
    setErrorMsg('');
    setSuccessMsg('');
  };

  const fillDemoCredentials = () => {
    setLoginEmail(currentRoleInfo.demoEmail);
    setLoginPassword(currentRoleInfo.demoPass);
    setErrorMsg('');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!loginEmail || !loginPassword) {
      setErrorMsg('Por favor ingrese su correo institucional y contraseña.');
      return;
    }

    setCargando(true);
    try {
      const res = await api.auth.login({
        correo: loginEmail,
        password: loginPassword,
        rol: selectedRole
      });

      const userObj = { ...res.user, token: res.token };
      localStorage.setItem('edunova_current_user', JSON.stringify(userObj));
      setSuccessMsg('Acceso autorizado. Cargando plataforma...');
      addToast(`Bienvenido, ${userObj.nombre}`, 'success');
      setTimeout(() => onLoginSuccess(userObj), 350);
    } catch (err) {
      const msg = err.message || 'Credenciales de autenticación no válidas para el portal seleccionado.';
      setErrorMsg(msg);
      addToast(msg, 'error');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col lg:flex-row">
      {/* Panel Izquierdo: Selección de Rol Institucional */}
      <div className="lg:w-[44%] bg-[#303F78] text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden">
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#4056A1] flex items-center justify-center border border-[#8F9FE8]/40">
            <GraduationCap size={22} className="text-[#B9A8F5]" />
          </div>
          <div>
            <span className="font-display font-bold text-lg tracking-tight block leading-none">EDUNOVA</span>
            <span className="text-xs text-[#B9A8F5]">Digital Learning Experience</span>
          </div>
        </div>

        <div className="relative z-10 my-8 space-y-5 max-w-md">
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#4056A1] text-xs font-semibold border border-[#8F9FE8]/30 text-[#F1F2F8] mb-3">
              <Sparkles size={13} className="text-[#B9A8F5]" /> Portal de Acceso Institucional
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold leading-tight text-white">
              Selecciona tu perfil de ingreso
            </h1>
            <p className="text-xs sm:text-sm text-[#E9ECF8]/80 mt-1.5 leading-relaxed">
              El formulario de inicio de sesión se adaptará automáticamente según tu rol en el centro de formación.
            </p>
          </div>

          <div className="space-y-2.5">
            {Object.entries(roleConfig).map(([key, cfg]) => {
              const Icon = cfg.icon;
              const active = selectedRole === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSelectRole(key)}
                  className={`w-full p-4 rounded-xl border text-left transition-all flex items-center gap-3.5 ${active
                    ? 'bg-[#4056A1] border-[#B9A8F5] shadow-md'
                    : 'bg-[#4056A1]/30 border-[#8F9FE8]/25 hover:bg-[#4056A1]/55'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${active ? 'bg-white/15 text-[#62C4BB]' : 'bg-white/10 text-[#E9ECF8]/80'}`}>
                    <Icon size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-white">{cfg.portalTitle}</span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/10 text-[#E9ECF8] border border-white/15">
                        {cfg.title.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-[#E9ECF8]/75 mt-0.5 line-clamp-1">{cfg.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 text-xs text-[#E9ECF8]/70 flex items-center justify-between">
          <span>EDUNOVA AMS · SENA Regional Huila</span>
          <span className="text-[#62C4BB] font-medium flex items-center gap-1">
            <BookOpen size={13} /> Ficha 3413988
          </span>
        </div>
      </div>

      {/* Panel Derecho: Solo Inicio de Sesión según el rol elegido */}
      <div className="flex-1 flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary)] text-xs font-semibold">
            <CurrentRoleIcon size={15} />
            <span>Inicio de Sesión · {currentRoleInfo.title}</span>
          </div>
          <ThemeToggle />
        </div>

        <div className="w-full max-w-md mx-auto my-8 space-y-6">
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-turquoise)]">
              {currentRoleInfo.badge}
            </span>
            <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
              {currentRoleInfo.portalTitle}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              {currentRoleInfo.subtitle}
            </p>
          </div>

          {errorMsg && (
            <div role="alert" className="p-3 rounded-xl bg-[#FCE8E9] dark:bg-[#482B33] border border-[#D95B63]/30 text-[#D95B63] dark:text-[#F28B92] text-xs flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
          {successMsg && (
            <div className="p-3 rounded-xl bg-[#E1F3E9] dark:bg-[#203B30] border border-[#299D69]/30 text-[#299D69] dark:text-[#62C4BB] text-xs flex items-center gap-2">
              <CheckCircle2 size={16} className="shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5">
                Correo institucional ({currentRoleInfo.title})
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                <input
                  id="login-email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder={currentRoleInfo.demoEmail}
                  className="edunova-input pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5">
                Contraseña
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="edunova-input pl-10 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={cargando} className="w-full edunova-btn-primary h-11">
              <span>{cargando ? 'Verificando...' : `Iniciar sesión como ${currentRoleInfo.title}`}</span>
              <ArrowRight size={16} />
            </button>
          </form>

          <div className="pt-3 border-t border-[var(--border-color)] flex items-center justify-between text-xs">
            <span className="text-[var(--text-secondary)]">Acceso rápido {currentRoleInfo.title}:</span>
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="font-semibold text-[var(--color-primary)] hover:underline"
            >
              Cargar credenciales
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-[var(--text-secondary)]">
          © 2026 EDUNOVA · Digital Learning Experience
        </p>
      </div>
    </div>
  );
}
