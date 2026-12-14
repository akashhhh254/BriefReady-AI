import type { ApiRequestLike, ApiResponseLike } from "../server/controllers.ts";
import { handleValidate } from "../server/controllers.ts";

export default async function handler(req: ApiRequestLike, res: ApiResponseLike) {
  await handleValidate(req, res);
}
