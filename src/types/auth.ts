export type LoginRequest = {
  cathayNo: string
  password: string
}

export type LoginResponse = {
  token: string
  tokenType: string
  cathayNo: string
}
