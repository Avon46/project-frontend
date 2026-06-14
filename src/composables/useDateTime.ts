export function pad2(value: number) {
  return String(value).padStart(2, '0')
}

export function formatDateOnly(date: Date) {
  const year = date.getFullYear()
  const month = pad2(date.getMonth() + 1)
  const day = pad2(date.getDate())

  return `${year}-${month}-${day}`
}

export function formatTimeOnly(date: Date) {
  const hour = pad2(date.getHours())
  const minute = pad2(date.getMinutes())
  const second = pad2(date.getSeconds())

  return `${hour}:${minute}:${second}`
}

export function formatDateTimeLocal(date: Date) {
  return `${formatDateOnly(date)}T${formatTimeOnly(date)}`
}

export function isEarlierThanNowPlusFiveMinutes(newRecallTime: string) {
  const newTime = new Date(newRecallTime)
  const limitTime = new Date()

  limitTime.setMinutes(limitTime.getMinutes() + 5)

  return newTime <= limitTime
}
