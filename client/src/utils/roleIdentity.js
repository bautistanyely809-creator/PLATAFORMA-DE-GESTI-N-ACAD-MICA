/**
 * Identidad Visual Global por Rol en EDUNOVA (Liquid Glass)
 */

export const ROLE_IDENTITY = {
  ADMIN: {
    emoji: '🛡️',
    label: 'Administrador',
    shortLabel: 'ADMIN',
    badgeClass: 'bg-[#1F2F98]/15 dark:bg-[#787FF6]/20 text-[#1F2F98] dark:text-[#7BD5F5] border-[#1F2F98]/30 dark:border-[#7BD5F5]/30',
    greeting: 'Panel de Dirección'
  },
  INSTRUCTOR: {
    emoji: '👨‍🏫',
    label: 'Instructor',
    shortLabel: 'DOCENTE',
    badgeClass: 'bg-[#787FF6]/15 text-[#585FE0] dark:text-[#787FF6] border-[#787FF6]/30',
    greeting: 'Portal Docente'
  },
  APRENDIZ: {
    emoji: '🎓',
    label: 'Aprendiz',
    shortLabel: 'ADSO',
    badgeClass: 'bg-[#4ADEDE]/18 text-[#0D9488] dark:text-[#4ADEDE] border-[#4ADEDE]/35',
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
