/**
 * Identidad Visual Global por Rol en EDUNOVA — Digital Learning Experience
 */

export const ROLE_IDENTITY = {
  ADMIN: {
    emoji: '🛡️',
    label: 'Administrador',
    shortLabel: 'ADMIN',
    badgeClass: 'bg-[#4056A1]/12 text-[#4056A1] dark:text-[#8F9FE8] border-[#4056A1]/30',
    greeting: 'Panel de Dirección'
  },
  INSTRUCTOR: {
    emoji: '👨‍🏫',
    label: 'Instructor',
    shortLabel: 'DOCENTE',
    badgeClass: 'bg-[#7968C9]/12 text-[#7968C9] dark:text-[#A99AEF] border-[#7968C9]/30',
    greeting: 'Portal Docente'
  },
  APRENDIZ: {
    emoji: '🎓',
    label: 'Aprendiz',
    shortLabel: 'ADSO',
    badgeClass: 'bg-[#DDF3F0] dark:bg-[#263F40] text-[#268F88] dark:text-[#62C4BB] border-[#268F88]/30',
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
