import type { ApiRequestLike, ApiResponseLike } from "../../server/controllers.ts";
import { handleExportPdf } from "../../server/controllers.ts";

export default async function handler(req: ApiRequestLike, res: ApiResponseLike) {
  await handleExportPdf(req, res);
}
