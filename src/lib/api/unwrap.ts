import axios, { type AxiosResponse } from "axios";
import { ApiError, type ApiResponse } from "@/types/api";

export async function unwrap<T>(
  promise: Promise<AxiosResponse<ApiResponse<T>>>
): Promise<T> {
  try {
    const { data } = await promise;
    if (!data.success || data.data === null) {
      throw new ApiError(data.message ?? "Erro desconhecido", data.errors ?? []);
    }
    return data.data;
  } catch (e) {
    if (e instanceof ApiError) throw e;

    if (axios.isAxiosError(e)) {
      const body = e.response?.data as ApiResponse<unknown> | undefined;
      if (body && typeof body === "object" && "message" in body && body.message) {
        throw new ApiError(body.message, body.errors ?? []);
      }

      if (e.code === "ERR_NETWORK" || e.message === "Network Error") {
        throw new ApiError(
          `Não foi possível conectar ao servidor (${process.env.NEXT_PUBLIC_API_URL}). Verifique se o backend está rodando e se o certificado HTTPS está confiável.`
        );
      }

      if (e.response?.status) {
        throw new ApiError(
          `Erro ${e.response.status}: ${e.response.statusText || "Falha na requisição"}`
        );
      }

      throw new ApiError(e.message || "Erro de comunicação com o servidor");
    }

    throw e;
  }
}
