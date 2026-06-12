import axios from 'axios'
import type {
  ApiResponse,
  AppointQueryRequest,
  AppointQueryResponse,
  EmptyResponse,
  UpdateAppointRequest,
  WorkDateRequest,
  WorkDateResponse,
} from '@/types/appoint'

const API_BASE_URL = 'http://localhost:8080'

export async function queryAppoint(
  request: AppointQueryRequest,
): Promise<ApiResponse<AppointQueryResponse[]>> {
  const response = await axios.post<ApiResponse<AppointQueryResponse[]>>(
    `${API_BASE_URL}/api/customer/queryAppoint`,
    request,
  )

  return response.data
}

export async function updateAppoint(
  request: UpdateAppointRequest,
): Promise<ApiResponse<EmptyResponse>> {
  const response = await axios.post<ApiResponse<EmptyResponse>>(
    `${API_BASE_URL}/api/customer/updateAppoint`,
    request,
  )

  return response.data
}

export async function getCXLXWorkingDate(
  request: WorkDateRequest,
): Promise<ApiResponse<WorkDateResponse>> {
  const response = await axios.post<ApiResponse<WorkDateResponse>>(
    `${API_BASE_URL}/api/workdate/getCXLXWorkingDate`,
    request,
  )

  return response.data
}
