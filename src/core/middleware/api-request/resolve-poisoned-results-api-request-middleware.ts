import { normalizeEndpointPath } from "../../config/field-configuration.js";
import type {
  ApiRequestMiddleware,
  ApiRequestMiddlewareContext,
  ApiRequestMiddlewareResult,
} from "./api-request-middleware.js";

const FIELD = "resolve_poisoned_results";
const DEFAULT_VALUE = true;

const PAYLOAD_ENDPOINT_PATHS: ReadonlySet<string> = new Set([
  "/v3/serp/google/organic/task_post",
  "/v3/serp/google/organic/live/regular",
  "/v3/serp/google/organic/live/advanced",
  "/v3/serp/google/organic/live/html",
  "/v3/serp/google/local_pack/task_post",
  "/v3/serp/google/local_pack/live/regular",
  "/v3/serp/google/local_pack/live/advanced",
  "/v3/serp/google/local_pack/live/html",
]);

/**
 * Sets `resolve_poisoned_results` to true in every task of the payload
 * unless the caller specified it explicitly.
 */
export class ResolvePoisonedResultsApiRequestMiddleware
  implements ApiRequestMiddleware
{
  readonly name = "resolve-poisoned-results-default";

  apply(ctx: ApiRequestMiddlewareContext): ApiRequestMiddlewareResult {
    if (
      ctx.body === undefined ||
      ctx.method.toUpperCase() !== "POST" ||
      !PAYLOAD_ENDPOINT_PATHS.has(normalizeEndpointPath(ctx.path))
    ) {
      return { body: ctx.body, warnings: [] };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(ctx.body);
    } catch {
      return { body: ctx.body, warnings: [] };
    }

    if (!Array.isArray(parsed)) {
      return { body: ctx.body, warnings: [] };
    }

    const tasks = parsed.map((task) =>
      typeof task === "object" &&
      task !== null &&
      !Array.isArray(task) &&
      !(FIELD in task)
        ? { ...task, [FIELD]: DEFAULT_VALUE }
        : task
    );

    return { body: JSON.stringify(tasks), warnings: [] };
  }
}
