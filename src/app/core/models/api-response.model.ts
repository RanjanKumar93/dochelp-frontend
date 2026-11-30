export interface ApiResponse<T = unknown> {
  message?: string;
  data?: T;
}

export interface ErrorResponse {
  status: number;
  error: string;
  message: string;
  path: string;
  timestamp: string;
}
