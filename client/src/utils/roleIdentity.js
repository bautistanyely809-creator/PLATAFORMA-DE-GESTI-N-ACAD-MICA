/**
 * Identidad Visual Global y Emojis Fijos por Rol en EDUNOVA
 */

export const ROLE_IDENTITY = {
  ADMIN: {
    emoji: '🛡️',
    label: 'Administrador',
    shortLabel: 'ADMIN',
    badgeClass: 'bg-[#ee6018]/15 text-[#ee6018] border-[#ee6018]/40',
    greeting: 'Panel de Dirección'
  },
  INSTRUCTOR: {
    emoji: '👨‍🏫',
    label: 'Instructor',
    shortLabel: 'DOCENTE',
    badgeClass: 'bg-[#a0ca92]/15 text-[#a0ca92] border-[#a0ca92]/40',
    greeting: 'Portal Docente'
  },
  APRENDIZ: {
    emoji: '🎓',
    label: 'Aprendiz',
    shortLabel: 'ADSO',
    badgeClass: 'bg-[#60a5fa]/15 text-[#60a5fa] border-[#60a5fa]/40',
    greeting: 'Portal del Aprendiz'
  }
};

export function getRoleIdentity(rol) {
  const key = (rol || 'APRENDIZ').toUpperCase();
  return ROLE_IDENTITY[key] || ROLE_IDENTITY.APRENDIZ;
}

export function getRoleEmoji(rol) {
  return getRoleIdentity(rol).emoji;
}
