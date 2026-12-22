// Fired on window, with the outcome as detail, when the native app is
// opened via havenportal://discord?discord=<outcome> after linking Discord
// (see keycloak.ts's deep-link listener and DiscordCard.vue).
export const DISCORD_RETURN_EVENT = 'haven:discord-return'

export const DISCORD_OUTCOMES = ['linked', 'denied', 'expired', 'taken', 'not_eligible', 'failed'] as const

export type DiscordOutcome = typeof DISCORD_OUTCOMES[number]

export const isDiscordOutcome = (value: unknown): value is DiscordOutcome =>
    typeof value === 'string' && (DISCORD_OUTCOMES as readonly string[]).includes(value)
