import clsx from "clsx";
import React, { useId, useState, type ReactNode } from "react";

import { bitColumn, formatNumber, maskOctets, type BitRole } from "./ipv4";
import styles from "./network.module.scss";

/** Exemple du cours : un /24 découpé avec 3 bits empruntés (8 sous-réseaux de 30 hôtes). */
const COURSE_EXAMPLE = { prefix: 24, borrowed: 3 };
/** On garde au moins 2 bits d'hôte (/30) pour avoir des hôtes utilisables. */
const MAX_PREFIX = 30;
const PREFIXES = Array.from({ length: MAX_PREFIX - 8 + 1 }, (_, i) => 8 + i);

const ROLE_LABEL: Record<BitRole, string> = {
  network: "Réseau",
  subnet: "Sous-réseau",
  host: "Hôte",
};

/**
 * Simulateur de subnetting à masque fixe : on choisit le préfixe du bloc
 * de départ et le nombre S de bits empruntés à la partie hôte.
 */
export default function SubnetSimulator(): ReactNode {
  const [prefix, setPrefix] = useState(COURSE_EXAMPLE.prefix);
  const [borrowed, setBorrowed] = useState(COURSE_EXAMPLE.borrowed);
  const prefixId = useId();
  const borrowedId = useId();

  const maxBorrowed = MAX_PREFIX - prefix;
  const newPrefix = prefix + borrowed;
  const hostBits = 32 - newPrefix;
  const subnets = 2 ** borrowed;
  const hostsPerSubnet = 2 ** hostBits - 2;
  const total = 2 ** (32 - prefix);
  const reserved = 2 * subnets;
  const usable = total - reserved;
  const usableShare = (usable / total) * 100;

  const roleOf = (bit: number): BitRole =>
    bit < prefix ? "network" : bit < newPrefix ? "subnet" : "host";
  const counts: Record<BitRole, number> = { network: prefix, subnet: borrowed, host: hostBits };

  const changePrefix = (value: number) => {
    setPrefix(value);
    setBorrowed((s) => Math.min(s, MAX_PREFIX - value));
  };

  return (
    <div className={styles.card}>
      <div className={styles.controlRow}>
        <label htmlFor={prefixId} className={styles.label}>
          Préfixe initial
        </label>
        <select
          id={prefixId}
          className={styles.select}
          value={prefix}
          onChange={(e) => changePrefix(Number(e.target.value))}
        >
          {PREFIXES.map((p) => (
            <option key={p} value={p}>
              /{p}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.sliderHead}>
        <label htmlFor={borrowedId} className={styles.label}>
          Bits empruntés (S)
        </label>
        <output htmlFor={borrowedId} className={styles.sliderValue}>
          {borrowed}
        </output>
      </div>
      <input
        id={borrowedId}
        type="range"
        className={styles.slider}
        min={0}
        max={maxBorrowed}
        value={borrowed}
        onChange={(e) => setBorrowed(Number(e.target.value))}
        aria-valuetext={`${borrowed} bits empruntés, préfixe /${newPrefix}`}
      />

      <div className={styles.bitGrid} aria-hidden="true">
        {Array.from({ length: 32 }, (_, i) => (
          <span
            key={i}
            className={clsx(styles.bit, styles.bitTall, styles[roleOf(i)])}
            style={{ gridColumn: bitColumn(i), gridRow: 1 }}
          />
        ))}
      </div>
      <ul className={styles.legend}>
        {(Object.keys(ROLE_LABEL) as BitRole[]).map((role) => (
          <li key={role}>
            <span className={clsx(styles.swatch, styles[role])} />
            {ROLE_LABEL[role]} : {counts[role]}
          </li>
        ))}
      </ul>

      <div className={styles.results} aria-live="polite">
        <div>
          <p className={styles.label}>Nouveau préfixe</p>
          <p className={styles.value}>/{newPrefix}</p>
        </div>
        <div>
          <p className={styles.label}>Nouveau masque</p>
          <p className={clsx(styles.value, styles.valueMono)}>{maskOctets(newPrefix).join(".")}</p>
        </div>
        <div>
          <p className={styles.label}>Nombre de sous-réseaux</p>
          <p className={clsx(styles.value, styles.textSubnet)}>{formatNumber(subnets)}</p>
          <p className={styles.formula}>
            2<sup>{borrowed}</sup>
          </p>
        </div>
        <div>
          <p className={styles.label}>Hôtes utiles par sous-réseau</p>
          <p className={styles.value}>{formatNumber(hostsPerSubnet)}</p>
          <p className={styles.formula}>
            2<sup>{hostBits}</sup> − 2
          </p>
        </div>
      </div>

      <div className={styles.addressSplit}>
        <p className={styles.label}>Nombre total d'adresses : {formatNumber(total)}</p>
        <div className={styles.splitBar} aria-hidden="true">
          <span className={styles.splitUsable} style={{ width: `${usableShare}%` }} />
          <span className={styles.splitReserved} />
        </div>
        <div className={styles.splitLegend}>
          <span>{formatNumber(usable)} utilisables</span>
          <span className={styles.textSubnet}>
            {formatNumber(reserved)} réservées (réseau + broadcast)
          </span>
        </div>
      </div>

      <button
        type="button"
        className={styles.reset}
        onClick={() => {
          setPrefix(COURSE_EXAMPLE.prefix);
          setBorrowed(COURSE_EXAMPLE.borrowed);
        }}
      >
        Réinitialiser à l'exemple du cours
      </button>
    </div>
  );
}
