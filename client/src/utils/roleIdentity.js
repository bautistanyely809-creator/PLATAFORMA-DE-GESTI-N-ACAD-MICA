/**
 * Identidad Visual Global por Rol en EDUNOVA (Marfil / Grafito / Champagne)
 */

export const ROLE_IDENTITY = {
  ADMIN: {
    emoji: '🛡️',
    label: 'Administrador',
    shortLabel: 'ADMIN',
    badgeClass: 'bg-[#B69A69]/15 text-[#B69A69] dark:text-[#C5A875] border-[#B69A69]/35',
    greeting: 'Panel de Dirección'
  },
  INSTRUCTOR: {
    emoji: '👨‍🏫',
    label: 'Instructor',
    shortLabel: 'DOCENTE',
    badgeClass: 'bg-[#EAE5DA] dark:bg-[#302E28] text-[#292824] dark:text-[#F0EDE5] border-[#E5E0D6] dark:border-[#3B3830]',
    greeting: 'Portal Docente'
  },
  APRENDIZ: {
    emoji: '🎓',
    label: 'Aprendiz',
    shortLabel: 'ADSO',
    badgeClass: 'bg-[#52745D]/12 text-[#52745D] dark:text-[#82A58A] border-[#52745D]/30',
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
