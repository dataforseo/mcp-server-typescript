import { normalizeEndpointPath } from "../../config/field-configuration.js";
import type {
  ApiRequestMiddleware,
  ApiRequestMiddlewareContext,
  ApiRequestMiddlewareResult,
} from "./api-request-middleware.js";

const FIELD = "resolve_goto_urls";
const DEFAULT_VALUE = true;

const PAYLOAD_ENDPOINT_PATHS: ReadonlySet<string> = new Set([
  "/v3/serp/google/local_finder/live/advanced",
  "/v3/serp/google/local_finder/task_post",
  "/v3/serp/google/search_by_image/task_post",
  "/v3/serp/google/news/task_post",
  "/v3/serp/google/news/live/advanced",
  "/v3/serp/google/organic/task_post",
  "/v3/serp/google/organic/live/regular",
  "/v3/serp/google/organic/live/advanced",
  "/v3/serp/google/local_pack/task_post"
]);

/** The task id follows these paths as the last segment: `.../task_get/advanced/{id}`. */
const QUERY_PARAM_ENDPOINT_PATHS: ReadonlySet<string> = new Set([
  "/v3/serp/google/local_finder/task_get/advanced",
  "/v3/serp/google/search_by_image/task_get/advanced",
  "/v3/serp/google/news/task_get/advanced",
  "/v3/serp/google/organic/task_get/advanced",
  "/v3/serp/google/organic/task_get/regular",
]);

/**
 * Sets `resolve_goto_urls` to true unless the caller specified it explicitly:
 * in every payload task for POST endpoints, and as a query param for task_get.
 */
export class ResolveGotoUrlsApiRequestMiddleware implements ApiRequestMiddleware {
  readonly name = "resolve-goto-urls-default";

  apply(ctx: ApiRequestMiddlewareContext): ApiRequestMiddlewareResult {
    const method = ctx.method.toUpperCase();
    const endpointPath = normalizeEndpointPath(ctx.path);

    if (method === "POST" && PAYLOAD_ENDPOINT_PATHS.has(endpointPath)) {
      return { body: applyToPayload(ctx.body), warnings: [] };
    }

    if (
      method === "GET" &&
      QUERY_PARAM_ENDPOINT_PATHS.has(
        endpointPath.slice(0, endpointPath.lastIndexOf("/"))
      )
    ) {
      return { path: applyToQuery(ctx.path), body: ctx.body, warnings: [] };
    }

    return { body: ctx.body, warnings: [] };
  }
}

function applyToPayload(body: string | undefined): string | undefined {
  if (body === undefined) {
    return body;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    return body;
  }

  if (!Array.isArray(parsed)) {
    return body;
  }

  const tasks = parsed.map((task) =>
    typeof task === "object" &&
    task !== null &&
    !Array.isArray(task) &&
    !(FIELD in task)
      ? { ...task, [FIELD]: DEFAULT_VALUE }
      : task
  );

  return JSON.stringify(tasks);
}

function applyToQuery(path: string): string {
  const queryIndex = path.indexOf("?");
  const query = queryIndex === -1 ? "" : path.slice(queryIndex + 1);

  if (new URLSearchParams(query).has(FIELD)) {
    return path;
  }

  const separator =
    queryIndex === -1 ? "?" : query === "" || query.endsWith("&") ? "" : "&";
  return `${path}${separator}${FIELD}=${DEFAULT_VALUE}`;
}
