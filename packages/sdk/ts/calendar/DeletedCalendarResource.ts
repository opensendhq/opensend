export type DeletedCalendarResource = {
    object: 'calendar'
    id: string
    deleted: true
    cancelledMeetings: number
}