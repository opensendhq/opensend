export interface MemberAccessLevels {
  MEMBER: 'member'
  VIEWER: 'viewer'
}

export const MEMBER_ACCESS_LEVELS: MemberAccessLevels = {
    MEMBER: 'member',
    VIEWER: 'viewer'
}

export interface DirectoryPersonStates {
    MEMBER: 'member'
    INVITED: 'invited'
    WAITING: 'waiting'
    INACTIVE: 'inactive'
}
