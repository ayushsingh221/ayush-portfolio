import details from './profile.json'

export type Experience = {
  organization: string
  title: string
  dates: string
  description?: string
}

export const profile = {
  ...details,
  // Add dated employment and internship entries to profile.json in display order.
  roles: details.roles as Experience[],
}
