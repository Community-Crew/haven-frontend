const t = (key: string) => key;

export interface NavItem {
    to: string;
    icon: string;
    labelKey: string;
    child?: boolean;
    mobilePriority?: boolean;
    // Only shown to people who have a Haven pass.
    needsPass?: boolean;
}

export const navigationItems: NavItem[] = [
    { to: 'home.index', icon: '🏠', labelKey: t('navigation.home'), mobilePriority: true },
    { to: 'rooms.index', icon: '🚪', labelKey: t('navigation.rooms'), mobilePriority: true },
    { to: 'reservations.index', icon: '🎟️', labelKey: t('navigation.reservations'), child: true },
    { to: 'agenda.index', icon: '📅', labelKey: t('navigation.agenda'), mobilePriority: true },
    // One tap from anywhere: the pass is what people need fast, at a door.
    { to: 'user.member-card', icon: '🪪', labelKey: t('navigation.pass'), mobilePriority: true, needsPass: true },
    { to: 'faq.index', icon: '❓', labelKey: t('navigation.faq') },
];