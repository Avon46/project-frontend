export type SaveResult = '完成' | '失敗' | '異常' | ''

export type ArrangeMode = 'TODAY' | 'WORKDAY' | 'SPECIFY'

export type ApiResponse<T> = {
  returnCode: string
  data: T
  msg: string
}

export type EmptyResponse = Record<string, never>

export type AppointQueryRequest = {
  startTime: string
  endTime: string
}

export type AppointItem = {
  sno: number
  listNo: string
  campName: string
  custName: string
  recallTime: string
  listLastphone: string
  campServiceDt: string

  checked: boolean
  result: SaveResult
}

export type AppointQueryResponse = {
  sno: number
  listNo: string
  campName: string
  custName: string
  recallTime: string
  listLastphone: string
  campServiceDt: string
}

export type UpdateAppointRequest = {
  sno: number
  recallTime: string
}
export type WorkDateRequest = {
  theDATE: string
  DAY: number
  DIRECTION: boolean
}

export type WorkDateResponse = {
  workDate: string
}
