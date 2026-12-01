import type {
  ApiRequestMiddleware,
  ApiRequestMiddlewareContext,
  ApiRequestMiddlewareResult,
} from "./api-request-middleware.js";
import { LiveEndpointApiRequestMiddleware } from "./live-endpoint-api-request-middleware.js";
import { ResolveGotoUrlsApiRequestMiddleware } from "./resolve-goto-urls-api-request-middleware.js";
import { ResolvePoisonedResultsApiRequestMiddleware } from "./resolve-poisoned-results-api-request-middleware.js";

export class ApiRequestMiddlewarePipeline {
  constructor(private readonly middlewares: readonly ApiRequestMiddleware[]) {}

  apply(
    ctx: ApiRequestMiddlewareContext
  ): ApiRequestMiddlewareResult & { path: string } {
    let path = ctx.path;
    let body = ctx.body;
    const warnings: string[] = [];

    for (const middleware of this.middlewares) {
      const result = middleware.apply({ ...ctx, path, body });
      path = result.path ?? path;
      body = result.body;
      warnings.push(...result.warnings);
    }

    return { path, body, warnings };
  }
}

/**
 * Default pre-request middleware for api_request.
 * Add new ApiRequestMiddleware implementations here to extend behavior.
 */
export const apiRequestMiddlewarePipeline = new ApiRequestMiddlewarePipeline([
  new LiveEndpointApiRequestMiddleware(),
  new ResolvePoisonedResultsApiRequestMiddleware(),
  new ResolveGotoUrlsApiRequestMiddleware(),
]);
