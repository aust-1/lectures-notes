import type { Topology } from "./routing";

/** Topologie du TD4 (multisite) : trois routeurs en ligne, un LAN derrière chacun. */
export const LAB4: Topology = {
  networks: [
    { id: "lan-nantes", name: "LAN Nantes", address: "172.22.99.0", prefix: 24 },
    { id: "wan-nantes-paris", name: "WAN Nantes-Paris", address: "172.22.98.0", prefix: 24 },
    { id: "lan-paris", name: "LAN Paris", address: "172.22.97.0", prefix: 24 },
    { id: "wan-paris-isp", name: "WAN Paris-OrangeISP", address: "10.48.73.16", prefix: 30 },
    { id: "lan-isp", name: "LAN OrangeISP", address: "192.168.175.128", prefix: 26 },
  ],
  routers: [
    {
      id: "nantes",
      name: "Nantes",
      interfaces: [
        { name: "Fa0/0", address: "172.22.99.1", network: "lan-nantes" },
        { name: "S0/0/0", address: "172.22.98.1", network: "wan-nantes-paris" },
      ],
    },
    {
      id: "paris",
      name: "Paris",
      interfaces: [
        { name: "Fa0/0", address: "172.22.97.1", network: "lan-paris" },
        { name: "S0/0/0", address: "172.22.98.2", network: "wan-nantes-paris" },
        { name: "S0/0/1", address: "10.48.73.18", network: "wan-paris-isp" },
      ],
    },
    {
      id: "isp",
      name: "OrangeISP",
      interfaces: [
        { name: "S0/0/1", address: "10.48.73.17", network: "wan-paris-isp" },
        { name: "Fa0/0", address: "192.168.175.129", network: "lan-isp" },
      ],
    },
  ],
  hosts: [
    { id: "pc1", name: "PC1", address: "172.22.99.254", network: "lan-nantes", gateway: "172.22.99.1" },
    { id: "pc2", name: "PC2", address: "172.22.99.253", network: "lan-nantes", gateway: "172.22.99.1" },
    { id: "pc3", name: "PC3", address: "172.22.97.254", network: "lan-paris", gateway: "172.22.97.1" },
    {
      id: "web",
      name: "Serveur",
      address: "192.168.175.150",
      network: "lan-isp",
      gateway: "192.168.175.129",
    },
  ],
};
