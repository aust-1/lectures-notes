/**
 * Logique de routage IPv4 des simulateurs : topologie, routes statiques,
 * tables de routage et trajet d'un paquet. Fonctions pures, sans React.
 */
import { maskOctets, parseAddress } from "./ipv4";

// == Modèle ==

export interface Network {
  id: string;
  name: string;
  address: string;
  prefix: number;
}

export interface RouterInterface {
  name: string;
  address: string;
  /** Identifiant du réseau auquel l'interface appartient. */
  network: string;
}

export interface Router {
  id: string;
  name: string;
  interfaces: RouterInterface[];
}

export interface Host {
  id: string;
  name: string;
  address: string;
  network: string;
  gateway: string;
}

export interface Topology {
  networks: Network[];
  routers: Router[];
  hosts: Host[];
}

// == Adresses ==

export function ipToInt(ip: string): number {
  return parseAddress(ip).reduce((acc, octet) => acc * 256 + octet, 0);
}

export function intToIp(value: number): string {
  return [24, 16, 8, 0].map((shift) => (value >>> shift) & 255).join(".");
}

export function prefixToMask(prefix: number): string {
  return maskOctets(prefix).join(".");
}

function maskInt(prefix: number): number {
  return prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
}

export function isInNetwork(ip: string, network: Pick<Network, "address" | "prefix">): boolean {
  const mask = maskInt(network.prefix);
  return (ipToInt(ip) & mask) >>> 0 === (ipToInt(network.address) & mask) >>> 0;
}

export function cidr(network: Pick<Network, "address" | "prefix">): string {
  return `${network.address}/${network.prefix}`;
}

// == Topologie ==

function byId<T extends { id: string }>(items: T[], id: string): T {
  const item = items.find((i) => i.id === id);
  if (!item) throw new Error(`Élément inconnu : ${id}`);
  return item;
}

export const getNetwork = (topology: Topology, id: string): Network => byId(topology.networks, id);
export const getRouter = (topology: Topology, id: string): Router => byId(topology.routers, id);

/** Routeurs qui ont une interface dans le réseau donné. */
export function routersOn(topology: Topology, networkId: string): Router[] {
  return topology.routers.filter((r) => r.interfaces.some((i) => i.network === networkId));
}

/** Interface d'un routeur dans un réseau donné, s'il y en a une. */
export function interfaceOn(router: Router, networkId: string): RouterInterface | undefined {
  return router.interfaces.find((i) => i.network === networkId);
}

/** Voisins d'un routeur : routeurs avec qui il partage un réseau. */
export function neighbours(topology: Topology, routerId: string): Router[] {
  const router = getRouter(topology, routerId);
  return topology.routers.filter(
    (other) => other.id !== routerId && other.interfaces.some((i) => interfaceOn(router, i.network)),
  );
}

/**
 * Plus court chemin (en nombre de routeurs, BFS) du routeur `from` jusqu'à
 * un routeur directement connecté au réseau `networkId`.
 */
export function shortestPath(topology: Topology, from: string, networkId: string): string[] | null {
  const targets = new Set(routersOn(topology, networkId).map((r) => r.id));
  const previous = new Map<string, string | null>([[from, null]]);
  const queue = [from];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (targets.has(current)) {
      const path: string[] = [];
      for (let id: string | null = current; id !== null; id = previous.get(id) ?? null) {
        path.unshift(id);
      }
      return path;
    }
    for (const next of neighbours(topology, current)) {
      if (!previous.has(next.id)) {
        previous.set(next.id, current);
        queue.push(next.id);
      }
    }
  }
  return null;
}

// == Route statique à configurer ==

export type StaticRouteResult =
  | { kind: "connected"; network: Network; exitInterface: RouterInterface }
  | {
      kind: "static";
      network: Network;
      /** Identifiants des routeurs, du routeur configuré jusqu'au réseau. */
      path: string[];
      nextRouter: Router;
      nextHop: string;
      exitInterface: RouterInterface;
    }
  | { kind: "unreachable"; network: Network };

/** Route à configurer sur `routerId` pour atteindre le réseau `networkId`. */
export function resolveStaticRoute(
  topology: Topology,
  routerId: string,
  networkId: string,
): StaticRouteResult {
  const router = getRouter(topology, routerId);
  const network = getNetwork(topology, networkId);

  const direct = interfaceOn(router, networkId);
  if (direct) return { kind: "connected", network, exitInterface: direct };

  const path = shortestPath(topology, routerId, networkId);
  if (!path || path.length < 2) return { kind: "unreachable", network };

  const nextRouter = getRouter(topology, path[1]);
  const exitInterface = router.interfaces.find((i) => interfaceOn(nextRouter, i.network));
  const facing = exitInterface && interfaceOn(nextRouter, exitInterface.network);
  if (!exitInterface || !facing) return { kind: "unreachable", network };

  return { kind: "static", network, path, nextRouter, nextHop: facing.address, exitInterface };
}

export function formatStaticRoute(network: Network, nextHop: string): string {
  return `ip route ${network.address} ${prefixToMask(network.prefix)} ${nextHop}`;
}

// == Table de routage ==

export interface Route {
  network: Network;
  type: "connected" | "static";
  /** Adresse du prochain saut (routes statiques uniquement). */
  nextHop?: string;
  exitInterface: RouterInterface;
}

/**
 * Table de routage d'un routeur : ses réseaux directement connectés, plus une
 * route statique vers chaque réseau distant (la configuration attendue au TD4).
 */
export function buildRoutingTable(topology: Topology, routerId: string): Route[] {
  return topology.networks.flatMap((network): Route[] => {
    const result = resolveStaticRoute(topology, routerId, network.id);
    if (result.kind === "connected") {
      return [{ network, type: "connected", exitInterface: result.exitInterface }];
    }
    if (result.kind === "static") {
      return [{ network, type: "static", nextHop: result.nextHop, exitInterface: result.exitInterface }];
    }
    return [];
  });
}

/** Route retenue pour une destination : celle au préfixe le plus long. */
export function lookupRoute(table: Route[], destination: string): Route | null {
  return table
    .filter((route) => isInNetwork(destination, route.network))
    .reduce<Route | null>((best, route) => (!best || route.network.prefix > best.network.prefix ? route : best), null);
}

// == Trajet d'un paquet ==

export interface Device {
  kind: "host" | "router";
  id: string;
  name: string;
}

export interface JourneyStep {
  device: Device;
  outcome: "forward" | "received" | "dropped";
  /** Hôte émetteur : la destination est-elle dans son propre réseau ? */
  local?: boolean;
  /** Routeur : route retenue dans sa table. */
  route?: Route;
  nextHop?: string;
  next?: Device;
  reason?: string;
}

/** Équipement qui porte une adresse IP donnée. */
export function deviceAt(topology: Topology, address: string): Device | null {
  const host = topology.hosts.find((h) => h.address === address);
  if (host) return { kind: "host", id: host.id, name: host.name };
  const router = topology.routers.find((r) => r.interfaces.some((i) => i.address === address));
  if (router) return { kind: "router", id: router.id, name: router.name };
  return null;
}

/** Nombre maximal de routeurs traversés avant de conclure à une boucle. */
const MAX_HOPS = 16;

/**
 * Trajet d'un paquet de l'hôte `sourceId` vers l'adresse `destination` :
 * chaque routeur décide seul à partir de sa propre table de routage.
 */
export function simulateJourney(topology: Topology, sourceId: string, destination: string): JourneyStep[] {
  const source = byId(topology.hosts, sourceId);
  const local = isInNetwork(destination, getNetwork(topology, source.network));
  const firstHop = local ? destination : source.gateway;

  const steps: JourneyStep[] = [];
  let current: Device = { kind: "host", id: source.id, name: source.name };
  let nextHop = firstHop;
  let pending: Partial<JourneyStep> = { local };

  for (let hop = 0; hop <= MAX_HOPS; hop++) {
    const next = deviceAt(topology, nextHop);
    if (!next) {
      steps.push({ device: current, outcome: "dropped", ...pending, nextHop, reason: "next-hop" });
      return steps;
    }
    steps.push({ device: current, outcome: "forward", ...pending, nextHop, next });

    if (next.kind === "host") {
      const reached = next.id !== source.id && nextHop === destination;
      steps.push(
        reached
          ? { device: next, outcome: "received" }
          : { device: next, outcome: "dropped", reason: "wrong-host" },
      );
      return steps;
    }

    const route = lookupRoute(buildRoutingTable(topology, next.id), destination);
    current = next;
    if (!route) {
      steps.push({ device: current, outcome: "dropped", reason: "no-route" });
      return steps;
    }
    nextHop = route.type === "connected" ? destination : route.nextHop!;
    pending = { route };
  }

  steps.push({ device: current, outcome: "dropped", reason: "loop" });
  return steps;
}
