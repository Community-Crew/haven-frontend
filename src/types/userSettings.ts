export type Locale = 'nl' | 'en';

export type Theme = 'system' | 'light' | 'dark';

export type AgendaDesign = 'classic' | 'new';

// Kept together on the account (one JSON field), so adding an option needs
// no API change beyond the backend's UserPreferences list.
export interface UserPreferences {
    agenda_design: AgendaDesign;
}

export interface UserSettings {
    locale: Locale;
    theme: Theme;
    preferences: UserPreferences;
}

// What PATCH /user/settings takes: any subset, preferences included.
export type UserSettingsUpdate = Partial<Omit<UserSettings, 'preferences'>> & {
    preferences?: Partial<UserPreferences>;
};

export const DEFAULT_PREFERENCES: UserPreferences = {
    agenda_design: 'classic',
};
