import { API } from "../../../lib/apiClient";
import type { Mod } from "../../../types/Mod";

export function getScreenshotPlayset(screenshotId: string): Promise<Mod[]> {
  return API.get<Mod[]>(`/v1/screenshots/${screenshotId}/playset`);
}
