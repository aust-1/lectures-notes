import clsx from "clsx";
import React, { useId, useState, type ReactNode } from "react";

import { LAB4 } from "./lab4";
import styles from "./network.module.scss";
import r from "./routing.module.scss";
import {
  cidr,
  formatStaticRoute,
  getRouter,
  prefixToMask,
  resolveStaticRoute,
  routersOn,
  type Topology,
} from "./routing";

// Géométrie du schéma (unités du viewBox) : une colonne par routeur, son LAN au-dessus.
const COLUMN = 200;
const BOX_WIDTH = 170;
const LAN = { y: 10, height: 70 };
const ROUTER = { y: 130, height: 60 };
const CAPTION_Y = 220;
const ARROW_Y = 250;

interface Props {
  topology?: Topology;
  initialRouter?: string;
  initialNetwork?: string;
}

/**
 * Simulateur de routage statique : pour un routeur et un réseau de destination,
 * montre le next-hop et la commande `ip route` à saisir.
 */
export default function StaticRoutingSimulator({
  topology = LAB4,
  initialRouter = "nantes",
  initialNetwork = "lan-isp",
}: Props): ReactNode {
  const [routerId, setRouterId] = useState(initialRouter);
  const [networkId, setNetworkId] = useState(initialNetwork);
  const [copied, setCopied] = useState(false);
  const groupName = useId();
  const selectId = useId();
  const markerId = `arrow${groupName.replace(/[^\w-]/g, "")}`;

  const router = getRouter(topology, routerId);
  const result = resolveStaticRoute(topology, routerId, networkId);
  const command = result.kind === "static" ? formatStaticRoute(result.network, result.nextHop) : null;

  // Mise en page dérivée de la topologie.
  const width = topology.routers.length * COLUMN;
  const centerX = (id: string) => (topology.routers.findIndex((x) => x.id === id) + 0.5) * COLUMN;
  const stubs = topology.networks.filter((n) => routersOn(topology, n.id).length === 1);
  const links = topology.networks.filter((n) => routersOn(topology, n.id).length > 1);

  const path = result.kind === "static" ? result.path : result.kind === "connected" ? [routerId] : [];
  const lastOnPath = path[path.length - 1];
  const nextId = result.kind === "static" ? result.nextRouter.id : null;
  const involved = new Set(path);

  const onPathLink = (networkIdOfLink: string): boolean => {
    const [a, b] = routersOn(topology, networkIdOfLink).map((x) => path.indexOf(x.id));
    return a >= 0 && b >= 0 && Math.abs(a - b) === 1;
  };

  const copy = async () => {
    if (!command) return;
    await navigator.clipboard.writeText(command);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className={styles.card}>
      <fieldset className={r.field}>
        <legend className={clsx(styles.label, r.fieldLabel)}>Routeur à configurer</legend>
        <div className={r.segmented}>
          {topology.routers.map((x) => (
            <label key={x.id}>
              <input
                type="radio"
                name={groupName}
                value={x.id}
                checked={x.id === routerId}
                onChange={() => setRouterId(x.id)}
              />
              {x.name}
            </label>
          ))}
        </div>
      </fieldset>

      <div className={r.field}>
        <label htmlFor={selectId} className={clsx(styles.label, r.fieldLabel)}>
          Réseau de destination
        </label>
        <select
          id={selectId}
          className={clsx(styles.select, r.fullSelect)}
          value={networkId}
          onChange={(e) => setNetworkId(e.target.value)}
        >
          {topology.networks.map((n) => (
            <option key={n.id} value={n.id}>
              {n.name} — {cidr(n)}
            </option>
          ))}
        </select>
      </div>

      <svg
        className={r.diagram}
        viewBox={`0 0 ${width} ${ARROW_Y + 35}`}
        role="img"
        aria-label={describe()}
      >
        <defs>
          <marker
            id={markerId}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0,0 L10,5 L0,10 z" className={r.arrowHead} />
          </marker>
        </defs>

        {links.map((n) => {
          const [a, b] = routersOn(topology, n.id);
          return (
            <line
              key={n.id}
              x1={centerX(a.id)}
              x2={centerX(b.id)}
              y1={ROUTER.y + ROUTER.height / 2}
              y2={ROUTER.y + ROUTER.height / 2}
              className={clsx(
                r.link,
                n.id === networkId ? r.destinationLink : onPathLink(n.id) && r.pathLink,
              )}
            />
          );
        })}

        {stubs.map((n) => {
          const owner = routersOn(topology, n.id)[0];
          const x = centerX(owner.id);
          const isDestination = n.id === networkId;
          return (
            <g key={n.id} className={clsx(isDestination ? r.destination : r.idle)}>
              <line
                x1={x}
                x2={x}
                y1={LAN.y + LAN.height}
                y2={ROUTER.y}
                className={clsx(r.link, isDestination && owner.id === lastOnPath && r.pathLink)}
              />
              <rect x={x - BOX_WIDTH / 2} y={LAN.y} width={BOX_WIDTH} height={LAN.height} rx={6} className={r.node} />
              <text x={x} y={LAN.y + 24} className={r.nodeText}>
                {n.name}
              </text>
              <text x={x} y={LAN.y + 50} className={clsx(r.nodeText, r.nodeAddress)}>
                {cidr(n)}
              </text>
            </g>
          );
        })}

        {topology.routers.map((x) => {
          const cx = centerX(x.id);
          const isCurrent = x.id === routerId;
          const isNext = x.id === nextId;
          return (
            <g
              key={x.id}
              className={clsx(isCurrent ? r.current : involved.has(x.id) ? r.onPath : r.idle)}
            >
              <rect
                x={cx - BOX_WIDTH / 2}
                y={ROUTER.y}
                width={BOX_WIDTH}
                height={ROUTER.height}
                rx={6}
                className={r.node}
              />
              <text x={cx} y={ROUTER.y + ROUTER.height / 2} className={clsx(r.nodeText, r.nodeName)}>
                {x.name}
              </text>
              {(isCurrent || isNext) && (
                <text
                  x={cx}
                  y={CAPTION_Y}
                  className={clsx(r.caption, isCurrent ? r.captionCurrent : r.captionStrong)}
                >
                  {isCurrent ? "Routeur configuré" : "Next-hop"}
                </text>
              )}
            </g>
          );
        })}

        {result.kind === "static" && (
          <g>
            <line
              x1={centerX(routerId) + Math.sign(centerX(result.nextRouter.id) - centerX(routerId)) * 30}
              x2={centerX(result.nextRouter.id) - Math.sign(centerX(result.nextRouter.id) - centerX(routerId)) * 30}
              y1={ARROW_Y}
              y2={ARROW_Y}
              markerEnd={`url(#${markerId})`}
              className={r.arrow}
            />
            <text
              x={(centerX(routerId) + centerX(result.nextRouter.id)) / 2}
              y={ARROW_Y + 26}
              className={r.arrowLabel}
            >
              {result.nextHop}
            </text>
          </g>
        )}
      </svg>

      <div aria-live="polite">
        {result.kind === "unreachable" ? (
          <p className={clsx(r.notice, r.error)}>
            {router.name} n'a aucun chemin vers {cidr(result.network)} : aucune route ne peut être
            générée.
          </p>
        ) : (
          <dl className={r.facts}>
            <Fact label="Directement connecté" value={result.kind === "connected" ? "Oui" : "Non"} />
            <Fact label="Destination" value={cidr(result.network)} />
            <Fact label="Masque" value={prefixToMask(result.network.prefix)} />
            {result.kind === "static" && <Fact label="Next-hop" value={result.nextHop} />}
            <Fact
              label="Interface de sortie"
              value={`${result.exitInterface.name} (${result.exitInterface.address})`}
            />
            {result.kind === "static" && (
              <Fact
                label="Chemin"
                value={result.path.map((id) => getRouter(topology, id).name).join(" → ")}
              />
            )}
          </dl>
        )}

        {result.kind === "connected" && (
          <p className={r.notice}>
            Aucune route statique nécessaire : {router.name} connaît déjà ce réseau, il est
            directement connecté à son interface {result.exitInterface.name}.
          </p>
        )}

        {command && (
          <div className={r.command}>
            <code>{command}</code>
            <button type="button" className={clsx(r.button, r.copyButton)} onClick={copy}>
              {copied ? "Copié" : "Copier"}
            </button>
          </div>
        )}
      </div>
    </div>
  );

  function describe(): string {
    const destination = cidr(result.network);
    if (result.kind === "connected") return `${router.name} est directement connecté à ${destination}.`;
    if (result.kind === "unreachable") return `${router.name} ne peut pas atteindre ${destination}.`;
    return `Pour atteindre ${destination}, ${router.name} transmet au next-hop ${result.nextHop} (${result.nextRouter.name}).`;
  }
}

function Fact({ label, value }: { label: string; value: string }): ReactNode {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
