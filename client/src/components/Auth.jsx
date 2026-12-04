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
  Sun,
  Moon
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function Auth({ onLoginSuccess }) {
  const { theme, toggleTheme } = useTheme();
  const [mode, setMode] = useState('login'); // 'login' | 'registro' | 'recuperar'
  const [selectedRole, setSelectedRole] = useState('APRENDIZ');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [cargando, setCargando] = useState(false);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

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

  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryToken, setRecoveryToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [stepRecovery, setStepRecovery] = useState(1);

  const roleConfig = {
    APRENDIZ: {
      title: 'Portal del Aprendiz',
      subtitle: 'Calificaciones, evidencias, asistencia y tutor IA',
      icon: Users,
      badge: 'ADSO'
    },
    INSTRUCTOR: {
      title: 'Portal del Instructor',
      subtitle: 'Evaluación de evidencias, seguimiento y fichas',
      icon: GraduationCap,
      badge: 'DOCENTE'
    },
    ADMIN: {
      title: 'Administración Central',
      subtitle: 'Directorio institucional, currículos y analítica',
      icon: ShieldCheck,
      badge: 'ADMIN'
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

  const selectPortal = (role) => {
    setSelectedRole(role);
    setErrorMsg('');
  };

  const handleDemoLogin = async (role) => {
    const demoMap = {
      APRENDIZ: 'anyely.valeria@edunova.edu.co',
      INSTRUCTOR: 'carlos.mendoza@edunova.edu.co',
      ADMIN: 'admin@edunova.edu.co',
    };
    const demoPass = 'edunova2026';
    setSelectedRole(role);
    setMode('login');
    setLoginEmail(demoMap[role]);
    setLoginPassword(demoPass);
    setErrorMsg('');
    setSuccessMsg('');
    setCargando(true);
    try {
      const res = await api.auth.login({
        correo: demoMap[role],
        password: demoPass,
        rol: role,
      });
      const userObj = { ...res.user, token: res.token };
      localStorage.setItem('edunova_current_user', JSON.stringify(userObj));
      setSuccessMsg(`Acceso demo autorizado (${role}). Redirigiendo...`);
      setTimeout(() => onLoginSuccess(userObj), 350);
    } catch (err) {
      setErrorMsg(err.message || 'No se pudo iniciar sesión en modo demo.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101010] text-[#eeeeee] flex flex-col justify-between font-sans antialiased selection:bg-[#eeeeee] selection:text-[#101010]">
      
      {/* Encabezado Superior */}
      <header className="h-16 px-6 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[var(--brand-primary)] text-[var(--brand-on-primary)] flex items-center justify-center font-bold overflow-hidden shadow-sm">
            <img
              src="/edunova-logo.png"
              alt="EDUNOVA"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.parentElement.textContent = 'E';
              }}
            />
          </div>
          <div>
            <span className="font-display text-sm font-bold tracking-tight text-[var(--text-primary)] block">EDUNOVA</span>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Plataforma Educativa Institucional · SENA
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-xs text-[var(--text-secondary)] px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-2)]">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>Centro de Formación Industrial · Huila</span>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="p-2 rounded-lg bg-[var(--bg-surface-2)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            {theme === 'dark' ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} className="text-slate-700" />}
          </button>
        </div>
      </header>

      {/* Contenedor Principal */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-8 flex items-center justify-center my-auto">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 rounded-[10px] border border-[#3d3a39] bg-[#1d1a18] overflow-hidden shadow-2xl">
          
          {/* Panel Izquierdo: Selector de Rol y Terminal */}
          <div className="lg:col-span-5 p-6 sm:p-8 bg-[#101010] border-b lg:border-b-0 lg:border-r border-[#3d3a39] flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] text-[#8a8380] uppercase tracking-wider">
                <Terminal size={12} className="text-[#ee6018]" />
                <span>Seleccionar Rol de Destino</span>
              </div>

              <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                Portal de Acceso Institucional
              </h2>

              <p className="text-xs text-[#8a8380] leading-relaxed">
                Seleccione el portal operativo correspondiente a su rol asignado en el centro de formación.
              </p>

              {/* Botones de Roles */}
              <div className="space-y-2.5 pt-2">
                {(['APRENDIZ', 'INSTRUCTOR', 'ADMIN']).map((roleKey) => {
                  const info = roleConfig[roleKey];
                  const Icon = info.icon;
                  const isSelected = selectedRole === roleKey;
                  return (
                    <button
                      key={roleKey}
                      type="button"
                      onClick={() => selectPortal(roleKey)}
                      className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left transition-all duration-150 ${
                        isSelected
                          ? 'bg-[var(--bg-surface)] border-[var(--brand-primary)] shadow-sm ring-1 ring-[var(--brand-primary)]/40'
                          : 'bg-[var(--bg-surface-2)]/60 border-[var(--border-subtle)] hover:bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center border ${
                          isSelected
                            ? 'bg-[var(--brand-light)] border-[var(--brand-primary)]/40 text-[var(--brand-primary)]'
                            : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                        }`}>
                          <Icon size={17} />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[var(--text-primary)]">{info.title}</p>
                          <p className="text-[11px] text-[var(--text-secondary)]">{info.subtitle}</p>
                        </div>
                      </div>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${
                        isSelected
                          ? 'bg-[var(--brand-light)] text-[var(--brand-primary)] border-[var(--brand-primary)]/40'
                          : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                      }`}>
                        {info.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)] space-y-2.5">
              <p className="font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                <Lock size={12} className="text-[var(--brand-primary)]" />
                <span>Entrada Demo por Perfil</span>
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { role: 'APRENDIZ', label: 'Aprendiz' },
                  { role: 'INSTRUCTOR', label: 'Instructor' },
                  { role: 'ADMIN', label: 'Admin' },
                ].map((item) => (
                  <button
                    key={item.role}
                    type="button"
                    disabled={cargando}
                    onClick={() => handleDemoLogin(item.role)}
                    className="px-2 py-1.5 rounded-lg bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] hover:border-[var(--brand-primary)] text-[var(--text-primary)] font-medium text-[11px] transition-colors disabled:opacity-50"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

          {/* Panel Derecho: Formularios Dinámicos */}
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
            {/* Pestañas de Modo */}
            <div className="flex items-center justify-between border-b border-[#3d3a39] pb-4 mb-6">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => { setMode('login'); setErrorMsg(''); setSuccessMsg(''); }}
                  className={`px-3.5 py-1.5 text-xs rounded-lg transition-colors ${
                    mode === 'login'
                      ? 'bg-[var(--brand-primary)] text-[var(--brand-on-primary)] font-semibold shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium'
                  }`}
                >
                  Iniciar Sesión
                </button>

                <button
                  type="button"
                  onClick={() => { setMode('registro'); setErrorMsg(''); setSuccessMsg(''); }}
                  className={`px-3.5 py-1.5 text-xs rounded-lg transition-colors ${
                    mode === 'registro'
                      ? 'bg-[var(--brand-primary)] text-[var(--brand-on-primary)] font-semibold shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium'
                  }`}
                >
                  Registrar Cuenta
                </button>

                <button
                  type="button"
                  onClick={() => { setMode('recuperar'); setErrorMsg(''); setSuccessMsg(''); }}
                  className={`px-3.5 py-1.5 text-xs rounded-lg transition-colors ${
                    mode === 'recuperar'
                      ? 'bg-[var(--brand-primary)] text-[var(--brand-on-primary)] font-semibold shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium'
                  }`}
                >
                  Recuperar Clave
                </button>
              </div>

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
                        ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)]'
                        : 'border-[var(--border-color)] bg-[var(--bg-surface)] hover:border-[var(--color-primary)]'
                      }`}
                    >
                      <Icon size={18} className={active ? 'text-[var(--color-primary)]' : 'text-[var(--text-secondary)]'} />
                      <span className={`block text-xs font-semibold mt-1.5 ${active ? 'text-[var(--color-primary)]' : 'text-[var(--text-primary)]'}`}>
                        {cfg.title}
                      </span>
                    </button>
                  );
                })}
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
                      className="text-xs font-medium text-[var(--color-primary)] hover:underline"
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
                  className="font-semibold text-[var(--color-primary)] hover:underline"
                >
                  Cargar credenciales {currentRoleInfo.title}
                </button>
              </div>
            </>
          )}

          {mode === 'registro' && (
            <>
              <div>
                <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">Crear cuenta de Aprendiz</h2>
                <p className="text-sm text-[var(--text-secondary)] mt-1">Regístrate con tu correo institucional y documento.</p>
              </div>
              {errorMsg && (
                <div role="alert" className="p-3 rounded-xl bg-[#FCE8E9] dark:bg-[#482B33] border border-[#D95B63]/30 text-[#D95B63] dark:text-[#F28B92] text-xs">
                  {errorMsg}
                </div>
              )}
              {successMsg && (
                <div className="p-3 rounded-xl bg-[#E1F3E9] dark:bg-[#203B30] border border-[#299D69]/30 text-[#299D69] dark:text-[#62C4BB] text-xs">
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
                  <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">Recuperar contraseña</h2>
                  <p className="text-sm text-[var(--text-secondary)] mt-1">Restablece el acceso a tu cuenta institucional.</p>
                </div>
                <button type="button" onClick={() => setMode('login')} className="text-xs font-semibold text-[var(--color-primary)] flex items-center gap-1">
                  <RotateCcw size={13} /> Volver
                </button>
              </div>
              {errorMsg && <div className="p-3 rounded-xl bg-[#FCE8E9] dark:bg-[#482B33] border border-[#D95B63]/30 text-[#D95B63] text-xs">{errorMsg}</div>}
              {successMsg && <div className="p-3 rounded-xl bg-[#E1F3E9] dark:bg-[#203B30] border border-[#299D69]/30 text-[#299D69] text-xs">{successMsg}</div>}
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
          © 2026 EDUNOVA · Digital Learning Experience
        </p>
      </div>
    </div>
  );
}
