import { axiosInstance } from './axiosInstance'
import type {
  ApiResponse,
  AppointQueryRequest,
  AppointQueryResponse,
  EmptyResponse,
  UpdateAppointRequest,
  WorkDateRequest,
  WorkDateResponse,
} from '@/types/appoint'

export async function queryAppoint(
  request: AppointQueryRequest,
): Promise<ApiResponse<AppointQueryResponse[]>> {
  const response = await axiosInstance.post<ApiResponse<AppointQueryResponse[]>>(
    '/api/customer/queryAppoint',
    request,
  )

  return response.data
}

export async function updateAppoint(
  request: UpdateAppointRequest,
): Promise<ApiResponse<EmptyResponse>> {
  const response = await axiosInstance.post<ApiResponse<EmptyResponse>>(
    '/api/customer/updateAppoint',
    request,
  )

  return response.data
}

export async function getCXLXWorkingDate(
  request: WorkDateRequest,
): Promise<ApiResponse<WorkDateResponse>> {
  const response = await axiosInstance.post<ApiResponse<WorkDateResponse>>(
    '/api/workdate/getCXLXWorkingDate',
    request,
  )

  return response.data
}
