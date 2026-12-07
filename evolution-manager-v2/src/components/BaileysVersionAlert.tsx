import { useEffect } from "react";
import { toast } from "react-toastify";

import { useServerInfo } from "@/lib/queries/serverInfo";

const TOAST_ID = "baileys-update-toast";
const BAILEYS_RELEASES_URL = "https://github.com/WhiskeySockets/Baileys/releases";

const BaileysUpdateToast = ({ current, latest }: { current: string; latest: string }) => (
  <div className="flex flex-col gap-2">
    <span>
      Nova versão do Baileys disponível: instalada {current}, mais recente {latest}. Atualize a Revolution API para
      reduzir problemas de conexão.
    </span>
    <button
      type="button"
      onClick={() => window.open(BAILEYS_RELEASES_URL, "_blank", "noopener,noreferrer")}
      className="self-start rounded bg-white/20 px-2 py-1 text-xs font-medium hover:bg-white/30"
    >
      Ver changelog do Baileys
    </button>
  </div>
);

// Reports the baileys update status every time /manager is loaded, so operators
// always know where they stand - a warning when outdated (with a link to the
// changelog), or a brief confirmation when already current. Silent no-op only
// if the check itself failed (e.g. registry unreachable) or the version fields
// are missing. Uses a fixed toastId (instead of a sessionStorage flag) so
// re-renders/refetches update the same toast rather than stacking duplicates.
const BaileysVersionAlert = () => {
  const { data } = useServerInfo();

  useEffect(() => {
    const baileysVersion = data?.baileysVersion;
    if (!baileysVersion || baileysVersion.error || !baileysVersion.latest) return;

    if (baileysVersion.outdated) {
      toast.warn(<BaileysUpdateToast current={baileysVersion.current} latest={baileysVersion.latest} />, {
        toastId: TOAST_ID,
        autoClose: false,
      });
    } else {
      toast.success(`Baileys atualizado (${baileysVersion.current}).`, {
        toastId: TOAST_ID,
      });
    }
  }, [data]);

  return null;
};

export default BaileysVersionAlert;
