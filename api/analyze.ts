import type { ApiRequestLike, ApiResponseLike } from "../server/controllers.ts";
import { handleAnalyze } from "../server/controllers.ts";

export default async function handler(req: ApiRequestLike, res: ApiResponseLike) {
  await handleAnalyze(req, res);
}
