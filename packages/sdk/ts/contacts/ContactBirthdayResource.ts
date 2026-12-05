export type ContactBirthdayResource = {
    object: 'contact_birthday'
    cardId: string
    contactId: string | null
    email: string | null
    name: string | null
    birthday: string
    date: string
    age: number | null
    photoUrl: string | null
}