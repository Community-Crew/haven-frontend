/**
 * When a general meeting is "live" in the app: from an hour before it
 * starts until the end of that day - as the API lets members join online.
 */
export const isLive = (startsAt: string, now: Date = new Date()): boolean => {
    const start = new Date(startsAt)
    const from = new Date(start.getTime() - 60 * 60 * 1000)
    const until = new Date(start)
    until.setHours(23, 59, 59, 999)

    return now >= from && now <= until
}

export const formatMeetingDate = (value: string, locale: string): string =>
    new Date(value).toLocaleString(locale, {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'})
