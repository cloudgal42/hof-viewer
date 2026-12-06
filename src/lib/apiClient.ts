import { FetchError } from "../types/FetchError";
import type { HofErrorRes } from "../types/HofErrorRes";

class ApiClient {
  private baseUrl: string;

  constructor(url: string) {
    this.baseUrl = url;
  }

  private async call<T>(
    method: "GET",
    endpoint: string,
    query?: Record<string, string>,
    body?: object,
    headers?: object,
  ) {
    const queryStr = query ? new URLSearchParams(query).toString() : "";
    const res = await fetch(`${this.baseUrl}${endpoint}?${queryStr}`, {
      method,
      headers: {
        ...headers,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    const data = await res.json();

    if (!res.ok) {
      const result = data as HofErrorRes;
      throw new FetchError(result.message, result.statusCode);
    }

    return data as T;
  }

  public async get<T>(
    endpoint: string,
    query?: Record<string, string>,
    body?: object,
    headers?: object,
  ) {
    return this.call<T>("GET", endpoint, query, body, headers);
  }
}

export const API = new ApiClient(import.meta.env.VITE_HOF_SERVER);
