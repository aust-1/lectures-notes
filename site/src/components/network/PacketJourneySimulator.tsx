import clsx from "clsx";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import React, { useState, type ReactNode } from "react";

import { LAB4 } from "./lab4";
import styles from "./network.module.scss";
import r from "./routing.module.scss";
import {
  cidr,
  formatStaticRoute,
  getNetwork,
  simulateJourney,
  type JourneyStep,
  type Topology,
} from "./routing";

// Géométrie du schéma (unités du viewBox) : une colonne par équipement traversé.
const COLUMN = 130;
const BOX = { width: 112, height: 60, y: 52 };
const PACKET = { width: 34, height: 24, y: 6 };

interface Props {
  topology?: Topology;
  /** Hôte émetteur. */
  source?: string;
  /** Hôte destinataire. */
  destination?: string;
}

/**
 * Trajet d'un paquet IP étape par étape : chaque routeur consulte sa propre
 * table de routage et choisit seul le prochain saut.
 */
export default function PacketJourneySimulator({
  topology = LAB4,
  source = "pc1",
  destination = "web",
}: Props): ReactNode {
  const [index, setIndex] = useState(0);

  const from = topology.hosts.find((h) => h.id === source)!;
  const to = topology.hosts.find((h) => h.id === destination)!;
  const steps = simulateJourney(topology, from.id, to.address);
  const step = steps[index];
  const last = steps.length - 1;
  const centerX = (i: number) => (i + 0.5) * COLUMN;

  return (
    <div className={styles.card}>
      <svg
        className={r.diagram}
        style={{ marginTop: 0 }}
        viewBox={`0 0 ${steps.length * COLUMN} ${BOX.y + BOX.height + 4}`}
        aria-hidden="true"
      >
        {steps.slice(1).map((_, i) => (
          <line
            key={i}
            x1={centerX(i) + BOX.width / 2}
            x2={centerX(i + 1) - BOX.width / 2}
            y1={BOX.y + BOX.height / 2}
            y2={BOX.y + BOX.height / 2}
            className={clsx(r.link, i < index && r.pathLink)}
          />
        ))}

        {steps.map((s, i) => (
          <g
            key={i}
            className={clsx(i === index ? r.current : i < index ? r.onPath : r.idle)}
          >
            <rect
              x={centerX(i) - BOX.width / 2}
              y={BOX.y}
              width={BOX.width}
              height={BOX.height}
              rx={6}
              className={r.node}
            />
            <text x={centerX(i)} y={BOX.y + BOX.height / 2} className={clsx(r.nodeText, i === index && r.nodeName)}>
              {s.device.name}
            </text>
          </g>
        ))}

        <g className={r.packet} style={{ transform: `translateX(${centerX(index)}px)` }}>
          <line x1={0} x2={0} y1={PACKET.y + PACKET.height} y2={BOX.y} className={r.packetStem} />
          <rect
            x={-PACKET.width / 2}
            y={PACKET.y}
            width={PACKET.width}
            height={PACKET.height}
            rx={3}
            className={r.packetBody}
          />
          <path
            d={`M${-PACKET.width / 2 + 3},${PACKET.y + 4} L0,${PACKET.y + PACKET.height / 2 + 2} L${PACKET.width / 2 - 3},${PACKET.y + 4}`}
            className={r.packetFlap}
          />
        </g>
      </svg>

      <p className={r.destinationLine}>
        {from.address} → {to.address}
      </p>

      <div aria-live="polite">
        <p className={clsx(styles.label, r.stepHead)}>
          Étape {index + 1}/{steps.length}
        </p>
        <p className={r.stepTitle}>{step.device.name}</p>
        <p className={r.stepText}>{explain(step)}</p>
        {step.route?.type === "static" && step.nextHop && (
          <div className={r.command}>
            <code>{formatStaticRoute(step.route.network, step.nextHop)}</code>
          </div>
        )}
      </div>

      <div className={r.nav}>
        <button
          type="button"
          className={r.button}
          onClick={() => setIndex((i) => i - 1)}
          disabled={index === 0}
        >
          <ChevronLeft size={16} aria-hidden="true" /> Précédent
        </button>
        <button
          type="button"
          className={r.button}
          onClick={() => setIndex(0)}
          disabled={index === 0}
          aria-label="Revenir à la première étape"
          title="Revenir à la première étape"
        >
          <RotateCcw size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          className={clsx(r.button, r.primary)}
          onClick={() => setIndex((i) => i + 1)}
          disabled={index === last}
        >
          Suivant <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  function explain(s: JourneyStep): string {
    const name = s.device.name;
    const target = to.address;

    if (s.outcome === "received") {
      return `${name} reçoit le paquet : l'adresse de destination ${target} est la sienne.`;
    }
    if (s.outcome === "dropped") {
      if (s.reason === "no-route") return `${name} n'a aucune route vers ${target} : le paquet est abandonné.`;
      if (s.reason === "loop") return `Le paquet tourne en boucle entre les routeurs : il est abandonné.`;
      return `Aucun équipement ne répond à l'adresse ${s.nextHop} : le paquet est abandonné.`;
    }

    const next = s.next!.name;
    if (s.device.kind === "host") {
      const network = cidr(getNetwork(topology, from.network));
      return s.local
        ? `${name} compare ${target} à son réseau ${network} : la destination est locale, il envoie le paquet directement à ${next}.`
        : `${name} compare ${target} à son réseau ${network} : la destination n'est pas locale. Il transmet le paquet à sa passerelle par défaut ${s.nextHop} (${next}).`;
    }

    const route = s.route!;
    const exit = route.exitInterface.name;
    return route.type === "connected"
      ? `${name} consulte sa table de routage : ${cidr(route.network)} est directement connecté à son interface ${exit}. Il remet le paquet à ${next} (${s.nextHop}).`
      : `${name} consulte sa table de routage. La destination appartient à ${cidr(route.network)}, joignable par une route statique : il transmet le paquet à ${s.nextHop} (${next}) par son interface ${exit}.`;
  }
}
