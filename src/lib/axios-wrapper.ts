import axios, {
  type AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type CreateAxiosDefaults,
} from "axios";
import type { IApiResponse } from "@auxiliary/api-response";
import type { FormErrors } from "@auxiliary/errors";

export type ApiErrorResponse = AxiosError<IApiResponse<FormErrors | null>>;

export class AxiosWrapper {
  private readonly client: AxiosInstance;

  constructor(config: CreateAxiosDefaults = {}) {
    this.client = axios.create({
      baseURL: "/api",
      headers: { "Content-Type": "application/json" },
      ...config,
      withCredentials: true,
    });
  }

  get instance(): AxiosInstance {
    return this.client;
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const { data } = await this.client.get<T>(url, config);
    return data;
  }

  async post<T, B = unknown>(
    url: string,
    body?: B,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const { data } = await this.client.post<T>(url, body, config);
    return data;
  }

  async put<T, B = unknown>(
    url: string,
    body?: B,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const { data } = await this.client.put<T>(url, body, config);
    return data;
  }

  async patch<T, B = unknown>(
    url: string,
    body?: B,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const { data } = await this.client.patch<T>(url, body, config);
    return data;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const { data } = await this.client.delete<T>(url, config);
    return data;
  }
}

export const api = new AxiosWrapper();
