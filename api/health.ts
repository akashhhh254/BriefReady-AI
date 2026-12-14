import type { ApiRequestLike, ApiResponseLike } from "../server/controllers.ts";
import { handleHealth } from "../server/controllers.ts";

export default async function handler(req: ApiRequestLike, res: ApiResponseLike) {
  await handleHealth(req, res);
}
