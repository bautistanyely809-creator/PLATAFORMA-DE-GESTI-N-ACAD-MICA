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
  KeyRound,
  RotateCcw,
  Sparkles,
  BookOpen
} from 'lucide-react';

export default function Auth({ onLoginSuccess }) {
  const { addToast } = useToast();
  const [mode, setMode] = useState('login'); // 'login' | 'registro' | 'recuperar'
  const [selectedRole, setSelectedRole] = useState('APRENDIZ');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [cargando, setCargando] = useState(false);

  // Login (HU-01)
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Registro (HU-02)
  const [regData, setRegData] = useState({
    nombre: '',
    apellido: '',
    documento: '',
    telefono: '',
    correo: '',
    password: '',
    confirmPassword: '',
    ficha: 'ADSO-3413988'
  });

  // Recuperación (HU-03)
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryToken, setRecoveryToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [stepRecovery, setStepRecovery] = useState(1);

  const roleConfig = {
    APRENDIZ: {
      title: 'Aprendiz',
      subtitle: 'Seguimiento académico, evidencias y asistencia',
      icon: Users,
      demoEmail: 'anyely.valeria@edunova.edu.co',
      demoPass: 'edunova2026'
    },
    INSTRUCTOR: {
      title: 'Instructor',
      subtitle: 'Evaluación de RAPs, evidencias y fichas',
      icon: GraduationCap,
      demoEmail: 'carlos.mendoza@edunova.edu.co',
      demoPass: 'edunova2026'
    },
    ADMIN: {
      title: 'Administrador',
      subtitle: 'Gestión de usuarios, programas y reportes',
      icon: ShieldCheck,
      demoEmail: 'admin@edunova.edu.co',
      demoPass: 'edunova2026'
    }
  };

  const currentRoleInfo = roleConfig[selectedRole];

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

      const userObj = {
        ...res.user,
        token: res.token
      };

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

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!regData.nombre || !regData.apellido || !regData.correo || !regData.documento || !regData.password) {
      setErrorMsg('Todos los campos obligatorios deben ser diligenciados.');
      return;
    }
    if (regData.password.length < 6) {
      setErrorMsg('La contraseña debe contener al menos 6 caracteres.');
      return;
    }
    if (regData.password !== regData.confirmPassword) {
      setErrorMsg('Las contraseñas no coinciden.');
      return;
    }

    setCargando(true);
    try {
      const res = await api.auth.registro({
        nombre: regData.nombre,
        apellido: regData.apellido,
        correo: regData.correo,
        documento: regData.documento,
        telefono: regData.telefono,
        password: regData.password,
        confirmPassword: regData.confirmPassword
      });

      const userObj = { ...res.user, token: res.token };
      localStorage.setItem('edunova_current_user', JSON.stringify(userObj));
      setSuccessMsg(res.message || 'Cuenta creada exitosamente.');
      addToast('Registro completado correctamente', 'success');
      setTimeout(() => onLoginSuccess(userObj), 800);
    } catch (err) {
      setErrorMsg(err.message || 'Error al procesar el registro.');
    } finally {
      setCargando(false);
    }
  };

  const handleSolicitarToken = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!recoveryEmail) {
      setErrorMsg('Por favor ingrese su correo institucional.');
      return;
    }
    setCargando(true);
    try {
      const res = await api.auth.solicitarRecuperacion(recoveryEmail);
      setSuccessMsg(res.message);
      if (res.tokenRecuperacion) setRecoveryToken(res.tokenRecuperacion);
      setStepRecovery(2);
    } catch (err) {
      setErrorMsg(err.message || 'Error al solicitar el restablecimiento.');
    } finally {
      setCargando(false);
    }
  };

  const handleRestablecerPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!recoveryToken || !newPassword) {
      setErrorMsg('El token y la nueva contraseña son requeridos.');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMsg('Las contraseñas no coinciden.');
      return;
    }
    setCargando(true);
    try {
      const res = await api.auth.restablecerPassword({
        token: recoveryToken,
        nuevoPassword: newPassword,
        confirmPassword: confirmNewPassword
      });
      setSuccessMsg(res.message || 'Contraseña actualizada.');
      addToast('Contraseña restablecida con éxito', 'success');
      setTimeout(() => {
        setMode('login');
        setLoginEmail(recoveryEmail);
        setLoginPassword(newPassword);
        setStepRecovery(1);
      }, 900);
    } catch (err) {
      setErrorMsg(err.message || 'Token inválido o expirado.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col lg:flex-row">
      {/* Panel Izquierdo Institucional */}
      <div className="lg:w-[44%] bg-[#2563EB] text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden">
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center border border-white/20">
            <GraduationCap size={22} />
          </div>
          <div>
            <span className="font-display font-bold text-lg tracking-tight block leading-none">EDUNOVA</span>
            <span className="text-xs text-blue-100">Sistema de Gestión Académica</span>
          </div>
        </div>

        <div className="relative z-10 my-10 space-y-6 max-w-md">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold border border-white/20">
            <Sparkles size={13} /> Ficha ADSO 3413988 · SENA
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
            Gestión formativa inteligente, clara y conectada.
          </h1>
          <p className="text-sm sm:text-base text-blue-100 leading-relaxed">
            Centraliza competencias, evidencias versionadas, control de asistencia, planes de mejoramiento y analítica académica en tiempo real.
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3.5 rounded-xl bg-white/10 border border-white/15">
              <BookOpen size={18} className="mb-2 text-blue-100" />
              <p className="text-xs font-semibold">Evaluación por RAPs</p>
              <p className="text-[11px] text-blue-100/90 mt-0.5">Trazabilidad y juicios SENA</p>
            </div>
            <div className="p-3.5 rounded-xl bg-white/10 border border-white/15">
              <ShieldCheck size={18} className="mb-2 text-blue-100" />
              <p className="text-xs font-semibold">Acceso por Roles</p>
              <p className="text-[11px] text-blue-100/90 mt-0.5">Aprendiz, Instructor y Admin</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-blue-100/80 flex items-center justify-between">
          <span>EDUNOVA Academic Management System</span>
          <span>v3.0</span>
        </div>
      </div>

      {/* Panel Derecho: Formularios */}
      <div className="flex-1 flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => { setMode('login'); setErrorMsg(''); setSuccessMsg(''); }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${mode === 'login' ? 'bg-[#DBEAFE] text-[#2563EB] dark:bg-blue-500/20 dark:text-[#60A5FA]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={() => { setMode('registro'); setErrorMsg(''); setSuccessMsg(''); }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${mode === 'registro' ? 'bg-[#DBEAFE] text-[#2563EB] dark:bg-blue-500/20 dark:text-[#60A5FA]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
            >
              Registro Aprendiz
            </button>
          </div>
          <ThemeToggle />
        </div>

        <div className="w-full max-w-md mx-auto my-8 space-y-6">
          {mode === 'login' && (
            <>
              <div>
                <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  Bienvenido de nuevo
                </h2>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                  Selecciona tu portal e ingresa tus credenciales institucionales.
                </p>
              </div>

              {/* Selector de Rol */}
              <div className="grid grid-cols-3 gap-2">
                {Object.entries(roleConfig).map(([key, cfg]) => {
                  const Icon = cfg.icon;
                  const active = selectedRole === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedRole(key)}
                      className={`p-3 rounded-xl border text-left transition-all ${active
                        ? 'border-[#2563EB] bg-[#DBEAFE]/50 dark:bg-blue-500/15 dark:border-[#60A5FA]'
                        : 'border-[var(--border-color)] bg-[var(--bg-surface)] hover:border-[#3B82F6]'
                      }`}
                    >
                      <Icon size={18} className={active ? 'text-[#2563EB] dark:text-[#60A5FA]' : 'text-[var(--text-secondary)]'} />
                      <span className={`block text-xs font-semibold mt-1.5 ${active ? 'text-[#2563EB] dark:text-[#60A5FA]' : 'text-[var(--text-primary)]'}`}>
                        {cfg.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              {errorMsg && (
                <div role="alert" className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}
              {successMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle2 size={16} className="shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label htmlFor="login-email" className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5">
                    Correo institucional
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
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="login-password" className="block text-xs font-semibold text-[var(--text-primary)]">
                      Contraseña
                    </label>
                    <button
                      type="button"
                      onClick={() => { setMode('recuperar'); setErrorMsg(''); setSuccessMsg(''); }}
                      className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                    >
                      ¿Olvidaste tu clave?
                    </button>
                  </div>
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
                  <span>{cargando ? 'Verificando...' : `Ingresar como ${currentRoleInfo.title}`}</span>
                  <ArrowRight size={16} />
                </button>
              </form>

              <div className="pt-2 border-t border-[var(--border-color)] flex items-center justify-between text-xs">
                <span className="text-[var(--text-secondary)]">Acceso rápido de prueba:</span>
                <button
                  type="button"
                  onClick={fillDemoCredentials}
                  className="font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                >
                  Cargar credenciales {currentRoleInfo.title}
                </button>
              </div>
            </>
          )}

          {mode === 'registro' && (
            <>
              <div>
                <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">Crear cuenta de Aprendiz</h2>
                <p className="text-sm text-[var(--text-secondary)] mt-1">Regístrate con tu correo institucional y documento.</p>
              </div>
              {errorMsg && (
                <div role="alert" className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs">
                  {errorMsg}
                </div>
              )}
              {successMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs">
                  {successMsg}
                </div>
              )}
              <form onSubmit={handleRegisterSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <input type="text" placeholder="Nombre *" value={regData.nombre} onChange={(e) => setRegData({ ...regData, nombre: e.target.value })} className="edunova-input" required />
                  <input type="text" placeholder="Apellido *" value={regData.apellido} onChange={(e) => setRegData({ ...regData, apellido: e.target.value })} className="edunova-input" required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input type="text" placeholder="Documento *" value={regData.documento} onChange={(e) => setRegData({ ...regData, documento: e.target.value })} className="edunova-input" required />
                  <input type="text" placeholder="Teléfono" value={regData.telefono} onChange={(e) => setRegData({ ...regData, telefono: e.target.value })} className="edunova-input" />
                </div>
                <input type="email" placeholder="Correo institucional *" value={regData.correo} onChange={(e) => setRegData({ ...regData, correo: e.target.value })} className="edunova-input" required />
                <div className="grid grid-cols-2 gap-3">
                  <input type="password" placeholder="Contraseña *" value={regData.password} onChange={(e) => setRegData({ ...regData, password: e.target.value })} className="edunova-input" required />
                  <input type="password" placeholder="Confirmar *" value={regData.confirmPassword} onChange={(e) => setRegData({ ...regData, confirmPassword: e.target.value })} className="edunova-input" required />
                </div>
                <button type="submit" disabled={cargando} className="w-full edunova-btn-primary h-11">
                  {cargando ? 'Registrando...' : 'Crear Cuenta'}
                </button>
              </form>
            </>
          )}

          {mode === 'recuperar' && (
            <>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">Recuperar contraseña</h2>
                  <p className="text-sm text-[var(--text-secondary)] mt-1">Restablece el acceso a tu cuenta institucional.</p>
                </div>
                <button type="button" onClick={() => setMode('login')} className="text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] flex items-center gap-1">
                  <RotateCcw size={13} /> Volver
                </button>
              </div>
              {errorMsg && <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs">{errorMsg}</div>}
              {successMsg && <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs">{successMsg}</div>}
              {stepRecovery === 1 ? (
                <form onSubmit={handleSolicitarToken} className="space-y-4">
                  <input type="email" placeholder="Correo institucional" value={recoveryEmail} onChange={(e) => setRecoveryEmail(e.target.value)} className="edunova-input" required />
                  <button type="submit" disabled={cargando} className="w-full edunova-btn-primary h-11">
                    <KeyRound size={16} /> {cargando ? 'Enviando...' : 'Solicitar Token de Recuperación'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRestablecerPassword} className="space-y-3">
                  <input type="text" placeholder="Token de recuperación" value={recoveryToken} onChange={(e) => setRecoveryToken(e.target.value)} className="edunova-input" required />
                  <input type="password" placeholder="Nueva contraseña" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="edunova-input" required />
                  <input type="password" placeholder="Confirmar nueva contraseña" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} className="edunova-input" required />
                  <button type="submit" disabled={cargando} className="w-full edunova-btn-primary h-11">
                    {cargando ? 'Actualizando...' : 'Restablecer Contraseña'}
                  </button>
                </form>
              )}
            </>
          )}
        </div>

        <p className="text-center text-xs text-[var(--text-secondary)]">
          © 2026 EDUNOVA · Centro de Formación Industrial SENA
        </p>
      </div>
    </div>
  );
}
