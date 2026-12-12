import clsx from "clsx";
import React, { type ReactNode } from "react";

import { bitColumn, maskOctets, parseAddress, toBits } from "./ipv4";
import styles from "./network.module.scss";

type Props = {
  /** Adresse en notation pointée, ex. "192.168.1.42". */
  address: string;
  /** Longueur du préfixe CIDR, de 1 à 31. */
  prefix: number;
};

/**
 * Adresse IPv4 éclatée en 32 bits : partie réseau et partie hôte délimitées
 * par le préfixe, puis le masque correspondant en binaire et en décimal.
 */
export default function IpAddressBits({ address, prefix }: Props): ReactNode {
  const octets = parseAddress(address);
  const bits = octets.map(toBits).join("");
  const mask = maskOctets(prefix);
  const hostBits = 32 - prefix;

  return (
    <figure
      className={styles.card}
      aria-label={`${address}/${prefix} : ${prefix} bits de réseau et ${hostBits} bits d'hôte`}
    >
      <div className={styles.bitGrid}>
        {octets.map((octet, i) => (
          <span
            key={`dec-${i}`}
            className={styles.octetValue}
            style={{ gridColumn: `${bitColumn(8 * i)} / span 8`, gridRow: 1 }}
          >
            {octet}
          </span>
        ))}

        {[...bits].map((bit, i) => (
          <span
            key={`bit-${i}`}
            className={clsx(styles.bit, i < prefix ? styles.network : styles.host)}
            style={{ gridColumn: bitColumn(i), gridRow: 2 }}
          >
            {bit}
          </span>
        ))}

        <Bracket
          label="Réseau"
          count={prefix}
          role="network"
          column={`${bitColumn(0)} / ${bitColumn(prefix - 1) + 1}`}
        />
        <Bracket
          label="Hôte"
          count={hostBits}
          role="host"
          column={`${bitColumn(prefix)} / ${bitColumn(31) + 1}`}
        />
      </div>

      <p className={styles.label}>Masque de sous-réseau en binaire</p>
      <div className={styles.maskTiles}>
        {mask.map((octet, i) => (
          <div key={i} className={styles.maskTile}>
            <span className={styles.maskBits}>
              {[...toBits(octet)].map((bit, j) => (
                <span key={j} className={8 * i + j < prefix ? styles.textNetwork : styles.textHost}>
                  {bit}
                </span>
              ))}
            </span>
            <span className={styles.maskValue}>{octet}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}

function Bracket({
  label,
  count,
  role,
  column,
}: {
  label: string;
  count: number;
  role: "network" | "host";
  column: string;
}): ReactNode {
  return (
    <div className={styles.bracket} style={{ gridColumn: column, gridRow: 3 }}>
      <span className={clsx(styles.bracketLine, role === "network" ? styles.lineNetwork : styles.lineHost)} />
      <span className={clsx(styles.bracketLabel, role === "network" ? styles.textNetwork : styles.textHost)}>
        {label}
      </span>
      <span className={styles.bracketCount}>{count} bits</span>
    </div>
  );
}
