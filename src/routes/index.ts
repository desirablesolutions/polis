/**
 * POLIS routes — registry (data) + match (pure) + generate (build-time data).
 * Client code imports registry/match only; generate is server/build only.
 */
export {
  ROUTES,
  ROUTE_GROUPS,
  ERROR_ROUTE,
  NOT_FOUND_ROUTE,
  routeById,
  type RouteDef,
  type Expansion,
  type ExpansionSource,
} from './registry';
export { matchRoute, hrefFor, fillPattern, normalizePath, patternParams, type RouteMatch } from './match';
