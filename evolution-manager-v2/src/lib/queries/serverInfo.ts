import { useQuery } from "@tanstack/react-query";

import { apiGlobal } from "./api";
import { getProvider } from "./token";
import { UseQueryParams } from "./types";

export interface BaileysVersionInfo {
  current: string;
  latest: string | null;
  outdated: boolean;
  error?: string;
}

export interface ServerInfoResponse {
  version: string;
  baileysVersion?: BaileysVersionInfo;
}

const queryKey = ["server", "info"];

export const fetchServerInfo = async (): Promise<ServerInfoResponse> => {
  const response = await apiGlobal.get(`/`);
  return response.data;
};

export const useServerInfo = (props?: UseQueryParams<ServerInfoResponse>) => {
  const provider = getProvider();

  return useQuery<ServerInfoResponse>({
    ...props,
    queryKey,
    queryFn: () => fetchServerInfo(),
    enabled: (props?.enabled ?? true) && provider === "api",
    staleTime: 1000 * 60 * 60, // 1h - this is a low-priority background check, not live data
    retry: false,
  });
};
