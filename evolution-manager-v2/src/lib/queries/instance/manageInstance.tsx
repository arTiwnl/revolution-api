import { useQueryClient } from "@tanstack/react-query";

import { NewInstance, Settings } from "@/types/evolution.types";

import { api, apiGlobal } from "../api";
import { buildGoInstanceMutations } from "../go/instance/manageInstance";
import { useManageMutation } from "../mutateQuery";
import { getProvider } from "../token";

const createInstance = async (instance: NewInstance) => {
  const response = await apiGlobal.post("/instance/create", instance);
  return response.data;
};

const restart = async (instanceName: string) => {
  const response = await api.post(`/instance/restart/${instanceName}`);
  return response.data;
};

const logout = async (instanceName: string) => {
  // Uses the global admin key (apiGlobal), not the per-instance token (api) - the
  // caller (e.g. deleting an instance straight from the Dashboard list) may never have
  // visited that instance's detail page, so `INSTANCE_TOKEN` in storage could be unset
  // or belong to a different, previously viewed instance. The global key is always
  // valid for any instance's endpoints (see backend authGuard).
  const response = await apiGlobal.delete(`/instance/logout/${instanceName}`);
  return response.data;
};

const deleteInstance = async (instanceName: string) => {
  const response = await apiGlobal.delete(`/instance/delete/${instanceName}`);
  return response.data;
};

interface ConnectParams {
  instanceName: string;
  token: string;
  number?: string;
}
const connect = async ({ instanceName, token, number }: ConnectParams) => {
  const response = await api.get(`/instance/connect/${instanceName}`, {
    headers: { apikey: token },
    params: { number },
  });
  return response.data;
};

interface UpdateSettingsParams {
  instanceName: string;
  token: string;
  data: Settings;
}
const updateSettings = async ({ instanceName, token, data }: UpdateSettingsParams) => {
  const response = await api.post(`/settings/set/${instanceName}`, data, {
    headers: {
      apikey: token,
    },
  });
  return response.data;
};

export function useManageInstance() {
  const queryClient = useQueryClient();
  const provider = getProvider();
  const go = provider === "go" ? buildGoInstanceMutations(queryClient) : null;

  const connectMutation = useManageMutation(go ? go.connect : connect, {
    invalidateKeys: [
      ["instance", "fetchInstance"],
      ["instance", "fetchInstances"],
    ],
  });
  const updateSettingsMutation = useManageMutation(go ? go.updateSettings : updateSettings, {
    invalidateKeys: [["instance", "fetchSettings"]],
  });
  const deleteInstanceMutation = useManageMutation(go ? go.deleteInstance : deleteInstance, {
    invalidateKeys: [
      ["instance", "fetchInstance"],
      ["instance", "fetchInstances"],
    ],
  });
  const logoutMutation = useManageMutation(go ? go.logout : logout, {
    invalidateKeys: [
      ["instance", "fetchInstance"],
      ["instance", "fetchInstances"],
    ],
  });
  const restartMutation = useManageMutation(go ? go.restart : restart, {
    invalidateKeys: [
      ["instance", "fetchInstance"],
      ["instance", "fetchInstances"],
    ],
  });
  const createInstanceMutation = useManageMutation(go ? go.createInstance : createInstance, {
    invalidateKeys: [["instance", "fetchInstances"]],
  });

  return {
    connect: connectMutation,
    updateSettings: updateSettingsMutation,
    deleteInstance: deleteInstanceMutation,
    logout: logoutMutation,
    restart: restartMutation,
    createInstance: createInstanceMutation,
  };
}
