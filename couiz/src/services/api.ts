import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { Platform } from 'react-native';
import {
  UserProfile,
  UpdateProfileDTO,
  CodeSnippet,
  CreateSnippetDTO,
  QuizAttempt,
  SubmitQuizAttemptDTO,
  AuthTokenResponse,
} from '../types/api';

// Base URL detection for Localhost / Android Emulator / Physical Device
const getBaseUrl = (): string => {
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8000/api';
  }
  return 'http://localhost:8000/api';
};

export const API_BASE_URL = getBaseUrl();

// Token storage in memory (can be integrated with SecureStore or AsyncStorage)
let authToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
};

export const getAuthToken = (): string | null => {
  return authToken;
};

export const clearAuthToken = () => {
  authToken = null;
};

// Create Axios Instance with 60,000ms (1 minute) timeout for Gemini AI generation
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request Interceptor: Attach Auth Header if available
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (authToken && config.headers) {
      config.headers.Authorization = `Token ${authToken}`;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

// Response Interceptor for central error logging
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError<{ detail?: string }>) => {
    if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
      console.warn(`[API Network Warning]: Backend server at ${API_BASE_URL} is offline or unreachable. Using fallback client state.`);
    } else {
      const errorMsg = error.response?.data?.detail || error.message || 'An unexpected API error occurred';
      console.error(`[API Error ${error.response?.status || 'NETWORK'}]:`, errorMsg);
    }
    return Promise.reject(error);
  }
);

// API Service Methods
export const apiService = {
  /**
   * Fetch User Profile with streak & XP stats
   */
  async getUserProfile(): Promise<UserProfile> {
    const response = await apiClient.get<UserProfile>('/profile/');
    return response.data;
  },

  /**
   * Update User Profile (e.g. custom display name)
   */
  async updateUserProfile(data: UpdateProfileDTO): Promise<UserProfile> {
    const response = await apiClient.patch<UserProfile>('/profile/', data);
    return response.data;
  },

  /**
   * Fetch all code snippets created by the user
   */
  async getSnippets(): Promise<CodeSnippet[]> {
    const response = await apiClient.get<CodeSnippet[]>('/snippets/');
    return response.data;
  },

  /**
   * Fetch a single code snippet by ID (includes AI explanation and quiz questions)
   */
  async getSnippetById(id: number): Promise<CodeSnippet> {
    const response = await apiClient.get<CodeSnippet>(`/snippets/${id}/`);
    return response.data;
  },

  /**
   * Submit a new code snippet to generate AI explanation and Quiz
   */
  async createSnippet(data: CreateSnippetDTO): Promise<CodeSnippet> {
    const response = await apiClient.post<CodeSnippet>('/snippets/', data);
    return response.data;
  },

  /**
   * Explicitly trigger Gemini API generation for a specific snippet.
   * Requirement 5: Increased network timeout to 60,000ms (1 minute) specifically for AI generation.
   */
  async generateSnippetAI(id: number): Promise<CodeSnippet> {
    const response = await apiClient.post<CodeSnippet>(`/snippets/${id}/generate_ai/`, {}, {
      timeout: 60000,
    });
    return response.data;
  },

  /**
   * Delete a code snippet from history by ID
   */
  async deleteSnippet(id: number): Promise<void> {
    await apiClient.delete(`/snippets/${id}/`);
  },

  /**
   * Submit a completed Quiz attempt to earn XP and record score
   */
  async submitQuizAttempt(data: SubmitQuizAttemptDTO): Promise<QuizAttempt> {
    const response = await apiClient.post<QuizAttempt>('/quiz-attempts/', data);
    return response.data;
  },

  /**
   * Fetch history of quiz attempts
   */
  async getQuizAttempts(): Promise<QuizAttempt[]> {
    const response = await apiClient.get<QuizAttempt[]>('/quiz-attempts/');
    return response.data;
  },

  /**
   * Authenticate user and store Auth Token
   */
  async login(username: string, password: string): Promise<AuthTokenResponse> {
    const response = await apiClient.post<AuthTokenResponse>('/auth/token/', {
      username,
      password,
    });
    if (response.data.token) {
      setAuthToken(response.data.token);
    }
    return response.data;
  },
};

export default apiClient;
