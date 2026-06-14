import { axiosInstance } from './axiosInstance'
import type { LoginRequest, LoginResponse } from '@/types/auth'
import type { ApiResponse } from '@/types/appoint'

export async function login(request: LoginRequest): Promise<LoginResponse> {
  const response = await axiosInstance.post<ApiResponse<LoginResponse>>('/api/auth/login', request)

  return response.data.data
}
