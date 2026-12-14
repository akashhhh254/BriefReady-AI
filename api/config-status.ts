import type { ApiRequestLike, ApiResponseLike } from "../server/controllers.ts";
import { handleConfigStatus } from "../server/controllers.ts";

export default async function handler(req: ApiRequestLike, res: ApiResponseLike) {
  await handleConfigStatus(req, res);
}
