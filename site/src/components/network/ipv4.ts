/** Outils IPv4 partagés par les schémas interactifs du cours de réseau. */

export type BitRole = "network" | "subnet" | "host";

/** Octets du masque correspondant à un préfixe CIDR (ex. 26 → [255, 255, 255, 192]). */
export function maskOctets(prefix: number): number[] {
  return [0, 1, 2, 3].map((i) => {
    const ones = Math.max(0, Math.min(8, prefix - 8 * i));
    return ones === 0 ? 0 : 256 - 2 ** (8 - ones);
  });
}

/** Écriture binaire d'un octet sur 8 bits. */
export function toBits(octet: number): string {
  return octet.toString(2).padStart(8, "0");
}

/** Octets d'une adresse en notation pointée ; lève une erreur si elle est invalide. */
export function parseAddress(address: string): number[] {
  const octets = address.split(".").map(Number);
  if (octets.length !== 4 || octets.some((o) => !Number.isInteger(o) || o < 0 || o > 255)) {
    throw new Error(`Adresse IPv4 invalide : ${address}`);
  }
  return octets;
}

/**
 * Colonne CSS d'un bit (0 à 31) dans la grille de 35 colonnes :
 * 32 bits + 3 colonnes d'espacement entre les octets.
 */
export function bitColumn(bit: number): number {
  return bit + 1 + Math.floor(bit / 8);
}

export function formatNumber(n: number): string {
  return n.toLocaleString("fr-FR");
}
