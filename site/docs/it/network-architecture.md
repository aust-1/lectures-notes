---
title: Network Architecture
description: Notes de cours sur les réseaux informatiques, du modèle OSI au routage IP, en passant par TCP/UDP, les services applicatifs, les VLAN, STP, les ACL et le NAT, avec la méthode de subnetting.
slug: network-architecture
tags: [lecture notes, A4, it, occ, network architecture]
last_update:
  date: 2026-12-12
  author: Eliott A. Roussille
---

import IpAddressBits from "@site/src/components/network/IpAddressBits";
import PacketJourneySimulator from "@site/src/components/network/PacketJourneySimulator";
import StaticRoutingSimulator from "@site/src/components/network/StaticRoutingSimulator";
import SubnetSimulator from "@site/src/components/network/SubnetSimulator";

Cours en 6 CMO (introduction, couches 1-2, couche 3, couche 4, couche 7, sécurité et commutation) et TP sous Cisco Packet Tracer. La couche 3 (adressage, subnetting, routage) est le cœur du cours et de l'évaluation.

## Chapitre 1 : Introduction aux réseaux

### Définition et intérêt

Un réseau informatique est un ensemble de moyens matériels et logiciels qui assurent la communication entre ordinateurs, terminaux et équipements d'interconnexion. Il sert à partager des ressources physiques (imprimantes), logicielles (applications) et des données, à communiquer (messagerie, visio) et à rechercher de l'information.

- **Matériel** : terminaux (PC, serveurs, téléphones IP...), supports (paire torsadée, coaxial, fibre, radio), équipements réseau (hub, switch, routeur, modem, pare-feu).
- **Logiciel** : protocoles (TCP, IP, HTTP, FTP...) et applications réseau.

### Classification des réseaux

| Critère   | Catégories                                                                                                                                                                                            |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Topologie | Bus (un seul câble partagé), anneau (boucle fermée), étoile (nœud central), hiérarchique (arbre de couches), maillée (chaque station reliée à plusieurs autres). Aujourd'hui : étoiles hiérarchiques. |
| Étendue   | PAN (~10 m, USB, Bluetooth ; cas particulier du BAN médical), LAN (~100 m, Ethernet, switchs), MAN (~10 km, ville, Metro-Ethernet, FDDI), WAN (~100 km et plus, fibre, MPLS), Internet (planétaire).  |
| Mode      | Connecté ou non connecté (voir ci-dessous).                                                                                                                                                           |

:::note[Mode connecté et non connecté]

- **Connecté** (principe du téléphone) : 3 phases, établissement de la connexion, transfert, libération. Un circuit (virtuel) est établi avant l'échange.
- **Non connecté** (principe du courrier) : chaque paquet est routé indépendamment, peut prendre un chemin différent et arriver dans le désordre. C'est le cas d'IP et d'Internet.

:::

### Équipements

| Équipement | Couche OSI | Fonctionnement                                                                                                        |
| ---------- | ---------- | --------------------------------------------------------------------------------------------------------------------- |
| Hub        | 1          | Non intelligent : répète le signal sur tous les ports (« répéteur multiport »). Un répéteur régénère juste le signal. |
| Switch     | 1-2        | Apprend les adresses MAC et transmet la trame sur le seul port de destination (table MAC).                            |
| Routeur    | 1-3        | Relie des réseaux différents et achemine les paquets selon l'adresse IP, à l'aide d'une table de routage.             |

Chaque carte réseau (NIC) possède une adresse **MAC de 48 bits** (6 octets, 12 caractères hexadécimaux). Les 24 premiers bits forment l'**OUI** (identifiant du fabricant attribué par l'IEEE), les 24 suivants un numéro de série. Commandes : `ipconfig` (Windows), `ifconfig` / `ip a` (Linux).

### Protocoles et normes

Un protocole est un ensemble de règles qui définit le format, l'ordre et l'interprétation des messages échangés. Les normes ouvertes (IEEE, IETF, ISO, ITU...) garantissent l'interopérabilité entre constructeurs. Fonctions d'un protocole : adressage, fiabilité, contrôle de flux, séquencement, détection d'erreurs, interface avec l'application.

Modes de remise : **unicast** (un vers un), **multicast** (un vers un groupe), **broadcast** (un vers tous). IPv6 n'a pas de broadcast mais ajoute l'**anycast**.

### Modèle OSI et modèle TCP/IP

Le modèle OSI n'est pas un protocole : c'est un modèle de référence en 7 couches qui range les protocoles par fonction et facilite le dépannage. À l'émission, les données descendent les couches ; à la réception, elles les remontent.

| N°  | Couche OSI   | Rôle                                                         | PDU                          | Exemples                     | TCP/IP       |
| --- | ------------ | ------------------------------------------------------------ | ---------------------------- | ---------------------------- | ------------ |
| 7   | Application  | Services réseau aux applications                             | Données                      | HTTP, DNS, DHCP, FTP, SMTP   | Application  |
| 6   | Présentation | Format, compression, chiffrement                             | Données                      | TLS, JPEG, UTF-8             | Application  |
| 5   | Session      | Ouvre, maintient et ferme les dialogues                      | Données                      | RPC, NetBIOS                 | Application  |
| 4   | Transport    | Bout en bout, ports, fiabilité, contrôle de flux             | Segment TCP / datagramme UDP | TCP, UDP                     | Transport    |
| 3   | Réseau       | Adressage logique et routage                                 | Paquet                       | IPv4, IPv6, ICMP, OSPF       | Internet     |
| 2   | Liaison      | Trames, adressage MAC, accès au support, détection d'erreurs | Trame                        | Ethernet 802.3, Wi-Fi 802.11 | Accès réseau |
| 1   | Physique     | Transmission des signaux électriques, optiques ou radio      | Bits                         | Cuivre, fibre, radio         | Accès réseau |

:::tip[Encapsulation]
Chaque couche ajoute son en-tête (une « enveloppe » dans une autre) :

- Transport : ports source et destination, donne un **segment**.
- Réseau : adresses IP source et destination, donne un **paquet**.
- Liaison : adresses MAC **et un trailer (FCS)** pour la détection d'erreurs, donne une **trame**.
- Physique : conversion de la trame en bits.

La décapsulation fait l'inverse chez le destinataire.
:::

:::caution[Pièges QCM]

- Le switch lit l'**en-tête de trame** (MAC), le routeur lit l'**en-tête IP**. Les en-têtes transport et application ne sont traités que par l'hôte final.
- La détection d'erreurs de couche 2 se fait dans le **trailer** (FCS), pas dans un en-tête.
- Les hôtes source et destination utilisent les 7 couches ; le switch surtout 1-2 ; le routeur 1-3.

:::

## Chapitre 2 : Couches physique et liaison

### Couche physique

Elle reçoit une trame complète de la couche liaison et l'encode en signaux sur le support. Elle ne « comprend » pas les bits. Elle concerne aussi bien le filaire que le sans-fil, et les bits sont émis **les uns après les autres**.

:::note[Grandeurs de performance]

- **Bande passante** (au sens physique) : plage de fréquences où la puissance reçue est au moins la moitié de la puissance émise. Par abus, on appelle aussi bande passante le **débit** (bit/s), c'est-à-dire la capacité du support.
- **Débit effectif (throughput)** : ce qui est réellement transféré, toujours inférieur ou égal à la bande passante.
- **Latence** : délai total, dépend notamment des équipements traversés.

:::

- Capacité de Shannon : $C = B \log_2\left(1 + \dfrac{P_S}{P_N}\right)$ en bit/s, avec $B$ la bande passante en Hz, $P_S$ la puissance du signal et $P_N$ celle du bruit.
- Temps de transmission (mise sur le support) : $T_t = \dfrac{L}{D}$ avec $L$ la taille en bits et $D$ le débit.
- Temps de propagation (trajet du dernier bit) : $T_p = \dfrac{d}{v}$ avec $d$ la distance et $v$ la vitesse de propagation.

:::info[Exemple (délais)]
Message de 2,5 ko à 1 Gbit/s sur 12 000 km, $v = 2{,}4 \times 10^8$ m/s.

- $L = 2500 \times 8 = 20\,000$ bits, donc $T_t = \dfrac{20\,000}{10^9} = 20\ \mu s$.
- $T_p = \dfrac{12 \times 10^6}{2{,}4 \times 10^8} = 50$ ms.

Message court et débit élevé : la propagation domine, la transmission est négligeable.
:::

:::info[Exemple (throughput)]
Réseau à 10 Mbit/s qui ne passe que 12 000 trames par minute de 10 000 bits en moyenne :

$$
\text{throughput} = \frac{12\,000 \times 10\,000}{60} = 2\ \text{Mbit/s}
$$

soit un cinquième de la bande passante.
:::

### Câblage

- Cuivre : peu cher, facile à poser, mais limité en distance et sensible aux interférences. Paire torsadée **UTP** (non blindée) ou **STP** (blindée) ; la torsade limite la diaphonie (crosstalk). Connecteur RJ-45, câblage T568-B ; en 10/100BASE-T seules les broches 1, 2, 3 et 6 servent (Tx et Rx).
- Fibre optique : longues distances, insensible aux perturbations électromagnétiques.
- Sans-fil : mobilité, mais couverture, interférences, sécurité (pas d'accès physique nécessaire) et support partagé en **half-duplex**.

| Câble      | Usage                                                                             |
| ---------- | --------------------------------------------------------------------------------- |
| **Droit**  | Équipements différents : PC-switch, switch-routeur                                |
| **Croisé** | Équipements similaires : switch-switch, PC-PC, routeur-routeur, **et PC-routeur** |

:::caution
PC-routeur se relie en **croisé** : les deux équipements émettent sur les mêmes broches, comme deux PC.
:::

### Couche liaison

Elle échange des trames entre cartes réseau sur un même lien, contrôle l'accès au support partagé, encapsule les paquets IPv4/IPv6 et rejette les trames corrompues. À chaque saut, un routeur reçoit la trame, la décapsule, ré-encapsule le paquet dans une **nouvelle trame** adaptée au support suivant et la transmet.

:::note[Adresses de couche 2 et de couche 3]

| Adresse IP (couche 3)            | Adresse MAC (couche 2)             |
| -------------------------------- | ---------------------------------- |
| Logique, 32 bits en IPv4         | Physique, 48 bits                  |
| Sert à communiquer entre réseaux | Sert à la remise locale sur le LAN |
| Peut changer selon le réseau     | Reste associée à l'interface       |
| Reste la même de bout en bout    | **Change à chaque saut**           |

Si la destination est distante, la trame est adressée à la MAC de la **passerelle par défaut** (le routeur local).
:::

### Ethernet, duplex et CSMA/CD

Ethernet (IEEE 802.3) est la technologie LAN filaire dominante, l'autre étant le WLAN (802.11). Débits : Ethernet 10 Mbit/s, FastEthernet 100 Mbit/s, GigabitEthernet 1 Gbit/s, puis 10, 40 et 100 Gbit/s.

- **Half-duplex** : un seul équipement émet à la fois (talkie-walkie). Il y a des collisions (hubs, WLAN).
- **Full-duplex** : émission et réception simultanées sur deux paires distinctes (téléphone). Plus de collision : c'est le mode des liens vers un switch.

Méthodes d'accès : par **contention** (les nœuds en half-duplex se disputent le support : CSMA/CD pour l'Ethernet historique, **CSMA/CA** pour le Wi-Fi) ou **contrôlé** (chacun son tour).

:::tip[CSMA/CD (Carrier Sense Multiple Access with Collision Detection)]

1. La station écoute le support (carrier sense).
2. Si le support est libre, elle émet **et continue d'écouter**.
3. En cas de collision, elle interrompt l'émission et envoie un signal de brouillage (**jam**) pour prévenir toutes les stations.
4. Chaque station attend un **temps aléatoire** avant de réessayer.

:::

### Trame Ethernet II

| Champ            | Taille      | Rôle                                                               |
| ---------------- | ----------- | ------------------------------------------------------------------ |
| Préambule + SFD  | 8 o         | Synchronisation, début de trame                                    |
| MAC destination  | 6 o         |                                                                    |
| MAC source       | 6 o         |                                                                    |
| Type (EtherType) | 2 o         | Protocole de couche 3 : `0x0800` IPv4, `0x86DD` IPv6, `0x0806` ARP |
| Données          | 46 à 1500 o | Paquet encapsulé                                                   |
| FCS              | 4 o         | CRC calculé de la MAC destination jusqu'à la fin des données       |

À la réception, si le CRC ne correspond pas, la trame est **jetée**. Une carte réseau n'accepte une trame que si la MAC destination est la sienne (ou broadcast `FF:FF:FF:FF:FF:FF`, ou un multicast écouté).

:::tip[Méthode (calcul d'un CRC)]

1. Soit $L$ la longueur du diviseur (polynôme générateur).
2. Ajouter $L - 1$ zéros à droite du message.
3. Faire la division binaire (soustractions par XOR).
4. Le reste, sur $L - 1$ bits, est le CRC. On transmet message + CRC.

Le récepteur divise le mot reçu par le même diviseur : reste nul, pas d'erreur détectée ; sinon la trame est jetée.
:::

:::info[Exemple (CRC)]
Message `1001`, diviseur `1011` ($L = 4$) : on divise `1001000` par `1011`.

```text
1001 XOR 1011 = 010, on abaisse 0 -> 0100
0100 XOR 0000 = 100, on abaisse 0 -> 1000   (bit de tête à 0 : on XOR par 0000)
1000 XOR 1011 = 011, on abaisse 0 -> 0110
0110 XOR 0000 = 110                         (reste)
```

CRC = `110`, mot transmis : `1001110`.
:::

### Switch : apprentissage et filtrage

- Au démarrage, la table MAC est vide.
- **Apprentissage** : pour chaque trame entrante, le switch enregistre la **MAC source** et le port d'arrivée.
- **Filtrage** : si la MAC destination est connue, la trame sort par ce seul port ; sinon elle est **inondée** (flooding) sur tous les ports sauf celui d'arrivée. Un broadcast est toujours inondé.
- **Vieillissement** : une entrée est gardée 5 minutes par défaut.

:::note[Domaines de collision et de broadcast]

- Un hub forme **un seul domaine de collision** pour tous ses ports.
- Chaque port de switch est **son propre domaine de collision** ; un switch ne sépare pas les broadcasts.
- Un **routeur sépare les domaines de broadcast** (chaque interface = un domaine).

:::

### ARP (Address Resolution Protocol)

ARP trouve l'adresse MAC correspondant à une adresse IP sur le réseau local et l'enregistre dans un cache (`arp -a` sur un PC, `show ip arp` sur un routeur).

- **Requête** : broadcast `FF:FF:FF:FF:FF:FF`, opcode **1** (« qui a l'IP X ? »).
- **Réponse** : unicast, opcode **2**.
- Si la destination est sur un autre réseau, l'hôte fait ARP sur l'IP de sa **passerelle**, pas sur celle de la destination.

:::info[Exemple (décoder une trame ARP)]
`FF FF FF FF FF FF | 08 00 20 02 45 9E | 08 06 | 00 01 | 08 00 | 06 | 04 | 00 01 | 08 00 20 02 45 9E | 81 68 FE 06 | 00 00 00 00 00 00 | 81 68 FE 05`

- MAC dest broadcast, MAC src `08:00:20:02:45:9E`, EtherType `0806` = ARP.
- Matériel `0001` = Ethernet, protocole `0800` = IPv4, longueurs 6 (MAC) et 4 (IP), opcode 1 = **requête**.
- `0x81.0x68.0xFE.0x06` = 129.104.254.6 demande la MAC de 129.104.254.5 (MAC cible inconnue, à zéro).

La réponse vient de `08:00:20:07:0B:94` (129.104.254.5), en unicast vers le demandeur, avec opcode 2.
:::

## Chapitre 3 : Couche réseau

### Caractéristiques d'IP

IP fournit un adressage et un routage communs à des réseaux hétérogènes.

- **Sans connexion** : aucun échange préalable, chaque paquet est traité indépendamment.
- **Best effort** : ni garantie de remise, ni d'ordre, ni accusé de réception. La fiabilité est assurée au-dessus (TCP).
- **Indépendant du support** : cuivre, fibre, radio.
- **Routeurs sans état** : ils routent le paquet puis l'oublient.

Quatre opérations : adresser les hôtes, encapsuler (ajout de l'en-tête IP), router, décapsuler à destination.

### Adressage IPv4

Une adresse IPv4 fait **32 bits**, notée en 4 octets décimaux (ex. 192.168.1.3 = `11000000.10101000.00000001.00000011`). Elle se décompose en **partie réseau** et **partie hôte**, séparées par le **masque** : une suite de 1 (réseau) suivie de 0 (hôte). Notation CIDR : 255.255.255.0 = **/24**.

<details>
<summary>Partie réseau, partie hôte et masque de sous-réseau</summary>

Une adresse IP se divise initialement en deux parties :

- **Partie réseau (Network ID)** : identifie le réseau auquel appartient la machine.
- **Partie hôte (Host ID)** : identifie la machine à l'intérieur de ce réseau.

C'est le **masque de sous-réseau** qui permet de déterminer où se trouve la séparation entre ces deux parties.

**Le préfixe CIDR et le masque.** Prenons `192.168.1.42/24`. Le `/24` indique que les **24 premiers bits sont réservés au réseau**. Les bits restants sont réservés aux hôtes. Le masque s'obtient en mettant à 1 les bits de réseau et à 0 les bits d'hôte : ici 255.255.255.0.

<IpAddressBits address="192.168.1.42" prefix={24} />

Toutes les machines du même réseau partagent les 24 premiers bits (192.168.1) ; seul le dernier octet change d'une machine à l'autre. Avec 8 bits d'hôte, l'octet va de 0 (adresse réseau 192.168.1.0) à 255 (broadcast 192.168.1.255), soit 254 hôtes utilisables.

</details>

- **Adresse réseau** : bits hôte tous à 0.
- **Adresse de broadcast** : bits hôte tous à 1.
- Avec $H$ bits d'hôte : $2^H - 2$ **hôtes utilisables**.
- Attribution : manuelle (statique) ou automatique (DHCP).

:::info[Exemple]

- 10.0.0.10/8 : réseau 10.0.0.0, masque 255.0.0.0, broadcast 10.255.255.255, $2^{24} - 2 = 16\,777\,214$ hôtes.
- 10.0.0.10/20 : réseau 10.0.0.0, masque 255.255.240.0, broadcast 10.0.15.255, $2^{12} - 2 = 4094$ hôtes.

:::

| Classe (historique) | Premier octet | Bits de tête | Masque par défaut |
| ------------------- | ------------- | ------------ | ----------------- |
| A                   | 1 à 126       | `0`          | /8                |
| B                   | 128 à 191     | `10`         | /16               |
| C                   | 192 à 223     | `110`        | /24               |

Les classes sont historiques : on utilise aujourd'hui le **CIDR** (préfixe de longueur quelconque : /20, /27...).

:::note[Adresses privées et publiques]
Plages privées (non routées sur Internet, réutilisables dans chaque organisation) :

- 10.0.0.0/8
- 172.16.0.0/12 (172.16.0.0 à 172.31.255.255)
- 192.168.0.0/16

Pour sortir sur Internet, un routeur **NAT** remplace l'adresse privée par une adresse publique. Les adresses publiques sont distribuées par l'IANA aux RIR (registres régionaux), qui les allouent aux LIR et FAI.
:::

### Subnetting

On emprunte $S$ bits à la partie hôte pour créer des sous-réseaux. L'adresse a alors trois parties : réseau, sous-réseau, hôte. Avec $H$ bits d'hôte au départ :

$$
\text{nombre de sous-réseaux} = 2^S \qquad \text{hôtes par sous-réseau} = 2^{H - S} - 2
$$

Exemple : un /24 ($H = 8$) découpé avec $S = 3$ donne 8 sous-réseaux /27 de 30 hôtes. Plus on crée de sous-réseaux, moins il y a d'hôtes par sous-réseau.

#### Simulateur interactif de subnetting

Modifier le préfixe initial et le nombre de bits empruntés pour voir l'influence de chaque paramètre. Chaque sous-réseau perd deux adresses (réseau et broadcast) : plus on emprunte de bits, plus la part d'adresses réservées augmente.

<SubnetSimulator />

| Préfixe | Masque          | Adresses | Hôtes utiles |
| ------- | --------------- | -------- | ------------ |
| /22     | 255.255.252.0   | 1024     | 1022         |
| /23     | 255.255.254.0   | 512      | 510          |
| /24     | 255.255.255.0   | 256      | 254          |
| /25     | 255.255.255.128 | 128      | 126          |
| /26     | 255.255.255.192 | 64       | 62           |
| /27     | 255.255.255.224 | 32       | 30           |
| /28     | 255.255.255.240 | 16       | 14           |
| /29     | 255.255.255.248 | 8        | 6            |
| /30     | 255.255.255.252 | 4        | 2            |

:::tip[Méthode (subnetting en 6 étapes)]

1. Identifier le bloc donné et $H = 32 - \text{préfixe}$.
2. Traduire le besoin : pour $h$ hôtes, plus petit $n$ tel que $2^n - 2 \geq h$ ; pour $s$ sous-réseaux, plus petit $S$ tel que $2^S \geq s$.
3. Nouveau préfixe $= 32 - n$ (ou préfixe $+ S$). Nombre de sous-réseaux $= 2^{\text{nouveau} - \text{ancien}}$.
4. **Nombre magique** $= 256 -$ valeur de l'octet « intéressant » du masque : c'est le pas entre deux sous-réseaux.
5. Pour chaque sous-réseau : adresse réseau, première adresse (réseau + 1), dernière adresse (broadcast − 1), broadcast (réseau suivant − 1).
6. Vérifier que le dernier broadcast est celui du bloc de départ.

:::

:::caution[Erreurs fréquentes]

- Oublier le **− 2** pour les hôtes (réseau + broadcast). Il ne s'applique pas au nombre de sous-réseaux.
- Confondre « sous-réseau 1 » et le premier sous-réseau quand la numérotation commence à 0.
- Donner à un PC une passerelle qui n'est pas dans son sous-réseau.

:::

:::note[VLSM]
Avec un masque fixe, un lien WAN point à point en /24 gaspille 252 adresses alors qu'un **/30** (2 hôtes) suffit. Le **VLSM** (masques de longueur variable) découpe des sous-réseaux de tailles différentes, en allouant **du plus grand au plus petit** besoin.
:::

### Paquet IPv4

L'en-tête fait **20 octets** au minimum et jusqu'à **60** avec options. Les routeurs n'examinent que lui pour acheminer.

| Champ                    | Taille   | Rôle                                                                        |
| ------------------------ | -------- | --------------------------------------------------------------------------- |
| Version, IHL             | 4 + 4 b  | Version (4) et longueur de l'en-tête                                        |
| Type of Service          | 8 b      | Priorité / qualité de service                                               |
| Total Length             | 16 b     | Longueur totale du paquet                                                   |
| Identification           | 16 b     | Identique pour tous les fragments d'un même paquet                          |
| Flags                    | 3 b      | **DF** (Don't Fragment), **MF** (More Fragments)                            |
| Fragment Offset          | 13 b     | Position du fragment, en **unités de 8 octets**                             |
| TTL                      | 8 b      | Décrémenté à chaque routeur ; à 0 le paquet est jeté (base de `traceroute`) |
| Protocol                 | 8 b      | Protocole transporté : **1** ICMP, **6** TCP, **17** UDP                    |
| Header Checksum          | 16 b     | Contrôle de l'en-tête                                                       |
| Adresses source et dest. | 32 b ×2  |                                                                             |
| Options                  | 0 à 40 o |                                                                             |

### Fragmentation

Chaque réseau a une taille maximale de paquet, le **MTU**. Si un paquet dépasse le MTU du réseau suivant, l'émetteur ou un routeur le découpe en fragments. Les fragments voyagent indépendamment et sont **réassemblés uniquement par le destinataire final** (avec un temporisateur : un datagramme incomplet est détruit à expiration).

Les fragments reprennent les champs du paquet d'origine (Identification, TTL, protocole, adresses) sauf : la longueur, le bit MF (0 sur le dernier), le checksum et l'offset.

:::info[Exemple (fragmentation)]
Paquet de 1500 o (20 o d'en-tête + 1480 o de données) vers un réseau de MTU 525 o.

- Données max par fragment : $\left\lfloor \dfrac{525 - 20}{8} \right\rfloor \times 8 = 504$ o (multiple de 8 obligatoire, sauf pour le dernier).
- $1480 = 504 + 504 + 472$.

| Fragment | Données | Offset         | MF  | Identification |
| -------- | ------- | -------------- | --- | -------------- |
| 1        | 504 o   | 0              | 1   | 10             |
| 2        | 504 o   | 504 / 8 = 63   | 1   | 10             |
| 3        | 472 o   | 1008 / 8 = 126 | 0   | 10             |

:::

### Routage

La table de routage contient trois types de routes :

- **Directement connectées** (`C`, et `L` pour l'adresse locale de l'interface) : ajoutées automatiquement dès qu'une interface est active et adressée.
- **Distantes** : apprises statiquement (`S`) ou par un protocole dynamique (`R` RIP, `O` OSPF).
- **Route par défaut** `0.0.0.0/0` : utilisée quand aucune autre route ne correspond.

Le routeur choisit la route au **préfixe le plus long** qui correspond à la destination.

:::info[Exemple (table de routage de R1)]

| Réseau        | Masque          | Passerelle  |
| ------------- | --------------- | ----------- |
| 128.96.39.0   | 255.255.255.128 | Interface 0 |
| 128.96.39.128 | 255.255.255.128 | Interface 1 |
| 128.96.40.0   | 255.255.255.128 | R2          |
| 192.4.153.0   | 255.255.255.192 | R3          |
| 0.0.0.0       | (défaut)        | R4          |

- 128.96.39.10 : dans 128.96.39.0/25 (.0 à .127), donc **Interface 0**.
- 128.96.40.12 : dans 128.96.40.0/25, donc **R2**.
- 128.96.40.151 : hors de 128.96.40.0/25 (.0 à .127), aucune route, donc **R4** (défaut).
- 192.4.153.17 : dans 192.4.153.0/26 (.0 à .63), donc **R3**.
- 192.4.153.96 : hors du /26, donc **R4**.

:::

| Routage   | Avantages                                                                      | Inconvénients                                                                                   |
| --------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Statique  | Simple, sûr, ne consomme ni CPU ni bande passante, chemin prévisible           | Configuration et mises à jour manuelles, ne s'adapte pas aux pannes, ingérable à grande échelle |
| Dynamique | Découvre les réseaux, s'adapte aux changements de topologie, passe à l'échelle | Consomme CPU, RAM et bande passante, plus complexe, questions de sécurité                       |

Le statique convient aux petits réseaux stables et sert souvent à définir la route par défaut, même en complément d'un protocole dynamique.

#### Lire une route statique

Sur un routeur Cisco, une route statique se déclare avec `ip route <réseau> <masque> <next-hop>` :

```text
ip route 172.22.97.0 255.255.255.0 172.22.98.2
```

- **Adresse réseau de destination** (`172.22.97.0`) : le réseau à atteindre.
- **Masque du réseau de destination** (`255.255.255.0`) : la taille de ce réseau, donc la plage d'adresses couverte par la route.
- **Next-hop, ou prochain saut** (`172.22.98.2`) : l'adresse IP de l'interface du routeur voisin à qui transmettre le paquet.

La commande se lit littéralement : « pour atteindre n'importe quelle adresse du réseau 172.22.97.0/24, transmettre le paquet au routeur dont l'adresse est 172.22.98.2 ».

:::warning[Quel masque ?]

Le masque est celui du **réseau de destination**, et non celui de la liaison vers le prochain routeur. Le next-hop, lui, appartient au réseau de cette liaison : il doit être directement joignable depuis le routeur qu'on configure.

:::

Le simulateur ci-dessous reprend la topologie du TD4 : pour chaque routeur et chaque réseau de destination, il indique si une route est nécessaire, le next-hop et la commande à saisir.

<StaticRoutingSimulator />

#### Trajet d'un paquet

Chaque routeur décide seul, à partir de sa propre table de routage, à qui transmettre le paquet. Le next-hop n'est donc presque jamais la destination finale : c'est seulement le prochain routeur du chemin. Les adresses IP source et destination, elles, restent les mêmes de bout en bout (en l'absence de NAT).

<PacketJourneySimulator />

:::note[RIP et OSPF]

- **RIP** : protocole à **vecteur de distance**, algorithme de **Bellman-Ford**, métrique = **nombre de sauts**, maximum **15** (16 = inaccessible). Simple mais convergence lente et faible passage à l'échelle. RIPv2 transporte le masque (classless).
- **OSPF** : protocole à **état de liens**, algorithme de **Dijkstra** (plus court chemin), découpage en aires (area 0 = backbone), convergence rapide.

:::

### IPv6

IPv6 résout l'épuisement des adresses IPv4 avec des adresses de **128 bits**, écrites en hexadécimal en **8 hextets** de 16 bits.

- Compression : on supprime les zéros de tête de chaque hextet, et on remplace **une seule** suite de hextets nuls par `::`. Exemple : `2001:0db8:0000:0000:0200:00ff:fe00:0001` s'écrit `2001:db8::200:ff:fe00:1`.
- Types : **global unicast** (routable, 2000::/3, ex. 2001:db8::/32), **link-local** `FE80::/10` (lien local uniquement, présente sur toute interface IPv6), **multicast** `FF00::/8`.
- **Pas de broadcast**, remplacé par le multicast.
- ARP est remplacé par **NDP** (Neighbor Discovery Protocol), basé sur **ICMPv6**. Autoconfiguration sans serveur : **SLAAC**.
- Commandes : `show ipv6 interface brief`, `show ipv6 neighbors`, `ping` IPv6.

## Chapitre 4 : Couche transport

### Rôles

La couche transport établit une session temporaire entre deux applications et leur livre les données :

- **Suivi des conversations** entre applications source et destination.
- **Identification des applications** grâce aux numéros de port.
- **Segmentation** des données et réassemblage grâce aux informations d'en-tête.

### TCP et UDP

| Critère          | TCP                                                   | UDP                                                         |
| ---------------- | ----------------------------------------------------- | ----------------------------------------------------------- |
| Connexion        | Orienté connexion (handshake)                         | Sans connexion                                              |
| Fiabilité        | Accusés de réception, retransmission                  | Best effort, ni ACK ni retransmission                       |
| Ordre            | Remise dans l'ordre (numéros de séquence)             | Réassemblé dans l'ordre d'arrivée, l'application gère       |
| Contrôle de flux | Oui (fenêtre) + contrôle de congestion                | Non                                                         |
| En-tête          | **20 o**                                              | **8 o** : port source, port destination, longueur, checksum |
| Analogie         | Colis suivi                                           | Lettre simple                                               |
| Applications     | HTTP, HTTPS, FTP, SMTP, Telnet, SSH, bases de données | DNS, DHCP, SNMP, TFTP, VoIP, vidéo en direct                |

TCP a trois responsabilités : numéroter et suivre les segments, acquitter les données reçues, retransmettre ce qui n'est pas acquitté après un délai. UDP privilégie la rapidité : perdre un ou deux segments d'un flux vidéo passe inaperçu.

### Fonctionnement de TCP

- **Ouverture (three-way handshake)** : le client envoie **SYN**, le serveur répond **SYN-ACK**, le client confirme par **ACK**. Le handshake vérifie que la destination est disponible.
- **Fermeture** : flag **FIN** (dans chaque sens, acquitté par ACK).
- 6 flags : **URG, ACK, PSH, RST, SYN, FIN**.
- **Numéro de séquence** : numéro du premier octet de données du segment. Il part d'un ISN (numéro initial) choisi au handshake et augmente du nombre d'octets envoyés, ce qui permet de détecter les segments manquants.
- **Numéro d'acquittement** : prochain octet attendu.
- **Fenêtre** : quantité de données envoyables avant d'attendre un ACK, négociée au handshake et ajustée en cours de session. En cas de congestion (pertes), TCP réduit la quantité envoyée avant ACK.

### Ports et sockets

| Plage         | Type                     | Usage                                                   |
| ------------- | ------------------------ | ------------------------------------------------------- |
| 0 à 1023      | Bien connus (well-known) | Services standards : 80 HTTP, 25 SMTP, 21 FTP...        |
| 1024 à 49151  | Enregistrés (IANA)       | Applications d'éditeurs (visio, jeux...)                |
| 49152 à 65535 | Dynamiques / privés      | Choisis par l'OS du client pour identifier sa connexion |

Un **socket** est le couple adresse IP + port (ex. 192.168.1.5:1305 vers 192.168.1.7:80). La paire de sockets identifie une conversation ; le port source sert d'adresse de retour. `netstat -n` affiche les connexions actives en numérique.

| Port  | Protocole                     | Port | Protocole  |
| ----- | ----------------------------- | ---- | ---------- |
| 20/21 | FTP (données / contrôle), TCP | 69   | TFTP (UDP) |
| 22    | SSH                           | 80   | HTTP       |
| 23    | Telnet                        | 110  | POP3       |
| 25    | SMTP                          | 143  | IMAP       |
| 53    | DNS (UDP, et TCP)             | 443  | HTTPS      |
| 67/68 | DHCP serveur / client (UDP)   | 161  | SNMP (UDP) |

## Chapitre 5 : Couche application

### Couches hautes

- **Présentation** : codage et conversion des données, compression, chiffrement.
- **Session** : crée et maintient les dialogues entre applications, les relance si besoin.
- Dans le modèle TCP/IP, ces deux couches sont fusionnées dans la couche application.

Deux modèles : **client-serveur** (le client demande, le serveur répond) et **pair à pair** (P2P : chaque hôte est à la fois client et serveur, ex. BitTorrent, Bitcoin).

### Web : HTTP et HTTPS

Accès à `https://www.devinci.fr/index.html` :

1. Le navigateur découpe l'URL : protocole (`https`), nom du serveur (`www.devinci.fr`), fichier (`index.html`).
2. Il résout le nom en adresse IP via un serveur **DNS**.
3. Il envoie une requête HTTP **GET** pour `index.html`.
4. Le serveur renvoie le code HTML.
5. Le navigateur interprète le HTML et affiche la page.

Messages HTTP : **GET** (demander des données), **POST** et **PUT** (envoyer des données au serveur). HTTPS ajoute le chiffrement TLS (port 443).

### Messagerie

- **SMTP** (25) : envoi des mails, du client au serveur et entre serveurs (MTA). Le MDA dépose les mails dans les boîtes.
- **POP3** (110) : le client télécharge les mails, **supprimés du serveur** (pratique pour un FAI qui n'a pas à les stocker).
- **IMAP** (143) : le client récupère des copies, les originaux **restent sur le serveur** jusqu'à suppression manuelle.

### DNS

Le DNS résout un nom lisible en adresse IP. Il est hiérarchique (racine, domaines de premier niveau `.fr`, `.com`...) et utilise un cache : un serveur qui ne peut pas répondre interroge d'autres serveurs puis garde la réponse en mémoire.

| Enregistrement | Rôle                                |
| -------------- | ----------------------------------- |
| **A**          | Nom vers adresse IPv4 (AAAA : IPv6) |
| **NS**         | Serveur de noms faisant autorité    |
| **CNAME**      | Alias (nom canonique)               |
| **MX**         | Serveur de messagerie du domaine    |

Outils : `nslookup` (interroger un serveur DNS), `ipconfig /displaydns` (cache DNS sous Windows).

### DHCP

Le serveur DHCP **prête** (bail) une adresse prise dans un **pool** pour une durée donnée, avec masque, passerelle et DNS. Échange **DORA** : **D**iscover (client, broadcast), **O**ffer (serveur), **R**equest (client), **A**ck (serveur).

On utilise DHCP pour les postes utilisateurs et l'adressage **statique** pour les équipements réseau : routeurs (passerelles), switchs, serveurs, imprimantes.

:::caution
Le Discover est un broadcast, qui ne traverse pas un routeur. Si le serveur DHCP est dans un autre réseau, il faut un relais sur le routeur : `ip helper-address <IP du serveur>` sur l'interface côté clients.
:::

### Partage de fichiers

- **FTP** : transfert entre client et serveur avec **deux connexions** TCP, une pour les commandes (port **21**), une pour les données (port **20**).
- **TFTP** : transfert simple sans connexion (UDP 69).
- **SMB** : protocole client-serveur de partage de fichiers Windows ; le client accède aux ressources distantes comme si elles étaient locales.

## Chapitre 6 : Commutation et sécurité

### VLAN

Un VLAN est un réseau logique indépendant de l'emplacement physique : il découpe un LAN commuté en plusieurs **domaines de broadcast**. Sans équipement de couche 3, deux VLAN ne communiquent pas.

Avantages : domaines de broadcast plus petits, sécurité (seuls les membres d'un VLAN se voient), coût réduit (un switch pour plusieurs groupes), meilleures performances, gestion simplifiée.

- **VLAN par défaut** : VLAN 1, qui est aussi le VLAN natif et le VLAN de management par défaut. Il ne peut être ni supprimé ni renommé ; Cisco recommande de déplacer ces rôles sur d'autres VLAN.
- Types : VLAN de données, natif, de management, **voix** (un port d'accès peut porter un VLAN de données + un VLAN voix pour un téléphone IP).
- Plages : normale **1 à 1005** (stockée dans `vlan.dat`), étendue **1006 à 4095** (dans la running-config, utilisée par les opérateurs).

### Trunk 802.1Q et DTP

Un **trunk** est un lien point à point qui transporte plusieurs VLAN (switch-switch, switch-routeur). La norme **802.1Q** insère dans la trame un **tag de 4 octets** : type (`0x8100`), priorité utilisateur (3 bits), CFI (1 bit) et **VLAN ID sur 12 bits**.

- Le trafic du **VLAN natif** circule **non tagué** ; il doit être le même aux deux extrémités.
- **DTP** (Dynamic Trunking Protocol) est propriétaire Cisco et négocie le mode trunk. Bonne pratique : forcer `access` ou `trunk` et le désactiver (`switchport nonegotiate`).

| DTP                   | Dynamic auto | Dynamic desirable | Trunk                | Access               |
| --------------------- | ------------ | ----------------- | -------------------- | -------------------- |
| **Dynamic auto**      | Access       | Trunk             | Trunk                | Access               |
| **Dynamic desirable** | Trunk        | Trunk             | Trunk                | Access               |
| **Trunk**             | Trunk        | Trunk             | Trunk                | Connectivité limitée |
| **Access**            | Access       | Access            | Connectivité limitée | Access               |

```text
S1(config)# vlan 20
S1(config-vlan)# name student
S1(config)# interface fa0/18
S1(config-if)# switchport mode access
S1(config-if)# switchport access vlan 20

S1(config)# interface fa0/1
S1(config-if)# switchport mode trunk
S1(config-if)# switchport trunk native vlan 99
S1(config-if)# switchport trunk allowed vlan 10,20,30,99
```

Vérification : `show vlan brief`, `show interfaces fa0/18 switchport`, `show interfaces trunk`, `show dtp interface`.

### Routage inter-VLAN

| Méthode                | Principe                                                                                       | Limite                            |
| ---------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------- |
| Legacy                 | Une interface physique de routeur par VLAN                                                     | Ne passe pas à l'échelle          |
| **Router-on-a-stick**  | Un seul lien trunk vers le routeur, une **sous-interface** par VLAN avec `encapsulation dot1q` | Au-delà d'environ 50 VLAN         |
| **Switch de couche 3** | Une **SVI** (`interface vlan X`) par VLAN + `ip routing`, routage matériel                     | Méthode moderne, la plus scalable |

```text
R1(config)# interface g0/0/1.10
R1(config-subif)# encapsulation dot1q 10
R1(config-subif)# ip address 192.168.10.1 255.255.255.0
R1(config)# interface g0/0/1
R1(config-if)# no shutdown          ! désactiver la physique désactive toutes les sous-interfaces

D1(config)# ip routing
D1(config)# interface vlan 10
D1(config-if)# ip address 192.168.10.1 255.255.255.0
D1(config)# interface g1/0/1
D1(config-if)# no switchport        ! port routé vers un routeur
```

Pannes classiques : VLAN manquant ou non autorisé sur le trunk, port d'accès dans le mauvais VLAN, sous-interface mal configurée. Outils : `show vlan brief`, `show interfaces trunk`, `show ip interface brief`.

### STP (Spanning Tree Protocol)

La redondance de liens en couche 2 crée des **boucles** : tempêtes de broadcast, instabilité des tables MAC, trames dupliquées (la trame Ethernet n'a pas de TTL). STP bloque logiquement des ports pour obtenir un arbre sans boucle, et les rouvre en cas de panne.

:::tip[Les 4 étapes de STP]

1. **Élire le root bridge** : le switch au **BID le plus bas**. BID = priorité (32768 par défaut) + identifiant de VLAN + adresse MAC (ex. 32769 pour le VLAN 1) ; à priorité égale, la plus petite MAC gagne.
2. **Élire les root ports** : sur chaque switch non racine, le port au plus faible coût vers la racine.
3. **Élire les ports désignés** : sur chaque segment, le port au plus faible coût vers la racine.
4. Les autres ports deviennent **alternatifs** (bloqués).

En cas d'égalité de coût : BID de l'émetteur le plus bas, puis priorité de port, puis numéro de port.
:::

| Débit    | Coût STP (802.1D-1998) | Coût RSTP (802.1w) |
| -------- | ---------------------- | ------------------ |
| 10 Gbps  | 2                      | 2 000              |
| 1 Gbps   | 4                      | 20 000             |
| 100 Mbps | 19                     | 200 000            |
| 10 Mbps  | 100                    | 2 000 000          |

| État       | BPDU             | Table MAC          | Transmet les trames |
| ---------- | ---------------- | ------------------ | ------------------- |
| Blocking   | Reçoit seulement | Pas de mise à jour | Non                 |
| Listening  | Reçoit et envoie | Pas de mise à jour | Non                 |
| Learning   | Reçoit et envoie | Mise à jour        | Non                 |
| Forwarding | Reçoit et envoie | Mise à jour        | Oui                 |
| Disabled   | Rien             | Pas de mise à jour | Non                 |

- Timers : **hello 2 s**, **forward delay 15 s**, **max age 20 s**.
- Variantes : STP/CST (une instance pour tout le réseau), **PVST+** (Cisco, une instance par VLAN), **RSTP** 802.1w (convergence rapide, états réduits à discarding / learning / forwarding, rôles alternate et backup), **Rapid PVST+** (RSTP par VLAN), MSTP (plusieurs VLAN par instance).
- **PortFast** : un port d'accès passe directement en forwarding. **BPDU Guard** : désactive le port s'il reçoit une BPDU. À utiliser sur les ports vers les PC uniquement.

### EtherChannel

EtherChannel agrège jusqu'à **8 liens** identiques en un lien logique (**port-channel**) : plus de bande passante, répartition de charge, redondance, et STP voit un seul lien (rien de bloqué). Les ports doivent avoir mêmes vitesse, duplex et configuration VLAN.

| PAgP (Cisco)          | Canal | LACP (IEEE 802.3ad) | Canal |
| --------------------- | ----- | ------------------- | ----- |
| On + On               | Oui   | On + On             | Oui   |
| On + Desirable/Auto   | Non   | On + Active/Passive | Non   |
| Desirable + Desirable | Oui   | Active + Active     | Oui   |
| Desirable + Auto      | Oui   | Active + Passive    | Oui   |
| Auto + Auto           | Non   | Passive + Passive   | Non   |

```text
S1(config)# interface range fa0/1 - 2
S1(config-if-range)# channel-group 1 mode active
S1(config)# interface port-channel 1
S1(config-if)# switchport mode trunk
```

Vérification : `show etherchannel summary`.

### ACL (listes de contrôle d'accès)

Une ACL est une suite d'entrées (**ACE**) `permit` / `deny` qu'un routeur compare **dans l'ordre** au paquet. À la première correspondance, l'action est appliquée et la lecture s'arrête. À la fin de toute ACL se trouve un **deny implicite** invisible : une ACL doit donc contenir au moins un `permit`.

| Type     | Numéros            | Filtre sur                                         | Placement                  |
| -------- | ------------------ | -------------------------------------------------- | -------------------------- |
| Standard | 1-99, 1300-1999    | **IP source** uniquement                           | **Près de la destination** |
| Étendue  | 100-199, 2000-2699 | IP source et destination, protocole, ports TCP/UDP | **Près de la source**      |

Une seule ACL par interface, par sens et par protocole.

:::note[Masque générique (wildcard)]

- Bit **0** : le bit de l'adresse doit correspondre. Bit **1** : il est ignoré.
- Raccourci : wildcard $= 255.255.255.255 -$ masque. Ex. pour 192.168.3.32/28 : $255.255.255.255 - 255.255.255.240 = 0.0.0.15$.
- `host 192.168.1.1` équivaut au wildcard 0.0.0.0 ; `any` équivaut à 0.0.0.0 255.255.255.255.
- Une plage : 192.168.16.0 à 192.168.31.255 correspond à `192.168.16.0 0.0.15.255`.

:::

```text
! Standard numérotée, appliquée en sortie
R1(config)# access-list 10 permit host 192.168.10.10
R1(config)# access-list 10 permit 192.168.20.0 0.0.0.255
R1(config)# interface s0/1/0
R1(config-if)# ip access-group 10 out

! Étendue nommée
R1(config)# ip access-list extended SURFING
R1(config-ext-nacl)# permit tcp 192.168.10.0 0.0.0.255 any eq 80
R1(config-ext-nacl)# permit tcp 192.168.10.0 0.0.0.255 any eq 443
R1(config)# interface g0/0/0
R1(config-if)# ip access-group SURFING in

! Limiter l'accès SSH/Telnet au routeur
R1(config)# line vty 0 4
R1(config-line)# access-class ADMIN-HOST in
```

- Le mot-clé `established` dans une ACL étendue n'autorise que le trafic TCP de retour (flags **ACK** ou **RST** positionnés).
- Bonnes pratiques : partir de la politique de sécurité, rédiger l'ACL dans un éditeur, documenter avec `remark`, tester avant la production. Vérification : `show access-lists`, `show ip interface`.

### NAT

Le NAT traduit les adresses privées internes en adresses publiques, ce qui économise les adresses IPv4 et masque l'adressage interne. En contrepartie : perte de la traçabilité de bout en bout, latence, certains protocoles perturbés.

| Terme              | Signification                                                    | Exemple         |
| ------------------ | ---------------------------------------------------------------- | --------------- |
| **Inside local**   | Adresse de l'hôte interne vue de l'intérieur (en général privée) | 192.168.10.10   |
| **Inside global**  | Adresse de l'hôte interne vue de l'extérieur                     | 209.165.200.226 |
| **Outside global** | Adresse de la destination externe vue de l'extérieur             | 209.165.201.1   |
| **Outside local**  | Adresse de la destination vue de l'intérieur (souvent identique) | 209.165.201.1   |

- **NAT statique** : correspondance 1 pour 1 fixe, pour les serveurs accessibles depuis l'extérieur.
- **NAT dynamique** : correspondance prise dans un **pool** d'adresses publiques. Il faut autant d'adresses publiques que de sessions simultanées.
- **PAT** (NAT overload) : une seule adresse publique partagée par de nombreux hôtes, distingués par le **port source**. PAT essaie de conserver le port d'origine, sinon prend le premier libre dans le même groupe (0-511, 512-1023, 1024-65535).

```text
R2(config)# ip nat inside source static 192.168.10.254 209.165.201.5
R2(config)# ip nat pool NAT-POOL1 209.165.200.226 209.165.200.240 netmask 255.255.255.224
R2(config)# access-list 1 permit 192.168.0.0 0.0.255.255
R2(config)# ip nat inside source list 1 pool NAT-POOL1            ! dynamique
R2(config)# ip nat inside source list 1 interface s0/1/1 overload ! PAT
R2(config)# interface s0/1/0
R2(config-if)# ip nat inside
R2(config)# interface s0/1/1
R2(config-if)# ip nat outside
```

Vérification : `show ip nat translations`, `show ip nat statistics`, `clear ip nat translation *`. Les traductions dynamiques expirent après 24 h par défaut. Pour IPv6, **NAT64** fait la transition entre IPv6 et IPv4.

## Chapitre 7 : Cisco IOS en pratique

### Modes

| Invite               | Mode                      | Accès                |
| -------------------- | ------------------------- | -------------------- |
| `Router>`            | EXEC utilisateur          | Consultation limitée |
| `Router#`            | EXEC privilégié           | `enable`             |
| `Router(config)#`    | Configuration globale     | `configure terminal` |
| `Router(config-if)#` | Configuration d'interface | `interface g0/0`     |

`exit` remonte d'un niveau, `end` revient en mode privilégié, `?` donne l'aide.

### Configurer un routeur

```text
Router> enable
Router# configure terminal
Router(config)# interface gigabitEthernet 0/0
Router(config-if)# ip address 192.168.1.1 255.255.255.0
Router(config-if)# no shutdown
Router(config-if)# exit
Router(config)# ip route 172.16.0.0 255.255.0.0 10.0.0.2
Router(config)# ip route 0.0.0.0 0.0.0.0 10.0.0.2     ! route par défaut
Router(config)# end
Router# copy running-config startup-config
```

- `ip address` donne l'adresse de l'interface (qui sert de passerelle aux PC du LAN), `no shutdown` l'active administrativement.
- Le **next hop** d'une route statique est l'IP de l'interface du **routeur voisin**, jamais celle du PC distant ni celle du routeur lui-même.
- Penser aux **routes retour** sur chaque routeur.

| Commande                                 | Ce qu'elle montre                                  |
| ---------------------------------------- | -------------------------------------------------- |
| `show ip interface brief`                | Adresses et état des interfaces (chercher up/up)   |
| `show ip route`                          | Table de routage : C connecté, L local, S statique |
| `show ip arp`                            | Correspondances IP-MAC                             |
| `show ip protocols`                      | Protocoles de routage dynamique configurés         |
| `show mac address-table`                 | MAC apprises par le switch et leurs ports          |
| `show interfaces status`                 | Ports connectés, vitesse, duplex (switch)          |
| `show running-config` / `startup-config` | Configuration en RAM / sauvegardée en NVRAM        |

:::tip[Ordre de vérification]

1. Sur chaque PC, `ipconfig` : adresse, masque, passerelle.
2. `ping` d'un PC du même sous-réseau.
3. `ping` de la passerelle, puis d'un PC de l'autre LAN local.
4. `ping` de l'interface WAN du routeur voisin, puis d'un PC du site distant.
5. `tracert` pour voir les sauts de couche 3.
6. Sur les routeurs, `show ip route` et `show ip arp`.

En cas d'échec : liaisons physiques, état des interfaces, IP et masque, passerelle, table de routage, **route retour**.
:::

## Chapitre 8 : Exercice type (TD4 multisite)

Topologie : deux sites, **Nantes** et **Paris Parc**, reliés par une liaison série ; Paris Parc est relié au routeur **OrangeISP** (LAN 192.168.175.128/26 avec un serveur web, lien WAN 10.48.73.16/30). Bloc attribué : **172.22.96.0/22**, avec au moins **240 hôtes** par sous-réseau.

### 1-A : sous-réseaux

- 240 hôtes : $2^8 - 2 = 254 \geq 240$, donc 8 bits d'hôte, préfixe **/24** (255.255.255.0).
- $24 - 22 = 2$ bits empruntés : **4 sous-réseaux** de **254 hôtes**, pas de 1 sur le 3e octet.

| Sous-réseau | Réseau         | 1re adresse | Dernière adresse | Broadcast     | Affectation      |
| ----------- | -------------- | ----------- | ---------------- | ------------- | ---------------- |
| 0           | 172.22.96.0/24 | 172.22.96.1 | 172.22.96.254    | 172.22.96.255 | Réserve          |
| 1           | 172.22.97.0/24 | 172.22.97.1 | 172.22.97.254    | 172.22.97.255 | LAN Paris Parc   |
| 2           | 172.22.98.0/24 | 172.22.98.1 | 172.22.98.254    | 172.22.98.255 | WAN Paris-Nantes |
| 3           | 172.22.99.0/24 | 172.22.99.1 | 172.22.99.254    | 172.22.99.255 | LAN Nantes       |

### 1-B : adressage des interfaces

| Équipement   | Interface | Adresse         | Masque | Passerelle      |
| ------------ | --------- | --------------- | ------ | --------------- |
| Paris Parc   | Fa0/0     | 172.22.97.1     | /24    |                 |
| Paris Parc   | S0/0/0    | 172.22.98.2     | /24    |                 |
| Paris Parc   | S0/0/1    | 10.48.73.18     | /30    |                 |
| Nantes       | Fa0/0     | 172.22.99.1     | /24    |                 |
| Nantes       | S0/0/0    | 172.22.98.1     | /24    |                 |
| OrangeISP    | Fa0/0     | 192.168.175.129 | /26    |                 |
| OrangeISP    | S0/0/1    | 10.48.73.17     | /30    |                 |
| PC3 (Paris)  |           | 172.22.97.254   | /24    | 172.22.97.1     |
| PC1 (Nantes) |           | 172.22.99.254   | /24    | 172.22.99.1     |
| Web Server   |           | 192.168.175.150 | /26    | 192.168.175.129 |

À justifier aussi : LAN ISP 192.168.175.128/26 (broadcast .191, 62 hôtes) ; WAN ISP 10.48.73.16/30 (broadcast .19, 2 hôtes).

:::note[Remarque critique]
Le /24 du lien WAN Paris-Nantes gaspille 252 adresses, alors que l'ISP utilise un /30 pour le même usage. C'est l'argument en faveur du **VLSM**.
:::

### 1-C : routes statiques

```text
Nantes(config)# ip route 172.22.97.0 255.255.255.0 172.22.98.2
Nantes(config)# ip route 192.168.175.128 255.255.255.192 172.22.98.2
Nantes(config)# ip route 10.48.73.16 255.255.255.252 172.22.98.2
! ou plus simplement : ip route 0.0.0.0 0.0.0.0 172.22.98.2

Paris(config)# ip route 172.22.99.0 255.255.255.0 172.22.98.1
Paris(config)# ip route 192.168.175.128 255.255.255.192 10.48.73.17

OrangeISP(config)# ip route 172.22.96.0 255.255.252.0 10.48.73.18
! une seule route résumée (/22) couvre les 4 sous-réseaux
```

### 2-A : routage dynamique

```text
Router(config)# router rip
Router(config-router)# version 2
Router(config-router)# no auto-summary
Router(config-router)# network 172.22.0.0     ! Nantes et Paris
Router(config-router)# network 10.0.0.0       ! Paris et OrangeISP
Router(config-router)# network 192.168.175.0  ! OrangeISP

! Variante OSPF : network <réseau> <wildcard> area 0
Router(config)# router ospf 1
Router(config-router)# network 172.22.97.0 0.0.0.255 area 0
```

Vérification : `show ip route` (routes `R` ou `O`), `show ip protocols`, `ping` et `tracert` depuis les PC.

### 2-B à 2-D : services

- **HTTP sans DNS** : après avoir renommé le serveur en `www.mycompany.fr`, l'accès par URL depuis PC3 échoue, car aucun serveur DNS ne résout ce nom. Le nom d'affichage dans Packet Tracer n'est pas un enregistrement DNS ; l'accès par IP fonctionne toujours.
- **DNS** : sur le serveur DNS de Paris Parc, créer un enregistrement **A** `www.mycompany.fr` vers l'IP du serveur web, puis renseigner l'IP du DNS dans la configuration des PC.
- **Ports observés** : le client prend un port dynamique vers le port **80** (HTTP), **21** (FTP contrôle) ou **53** en UDP (DNS).
- **DHCP** : serveur en IP statique, pool avec plage, passerelle et DNS ; PC et portables en DHCP ; routeurs et serveurs en statique. Si le serveur est dans un autre réseau, ajouter `ip helper-address` sur le routeur.

### Variantes d'entraînement

:::info[Exercices corrigés]

1. **192.168.10.0/24 en 6 sous-réseaux** : $2^3 = 8 \geq 6$, donc /27, 30 hôtes, pas de 32. Le sous-réseau n° 4 (en comptant depuis 0) est 192.168.10.128/27 : hôtes .129 à .158, broadcast .159.
2. **VLSM sur 172.22.96.0/22** avec un LAN A de 240 hôtes, un LAN B de 100 hôtes et un lien WAN : A = 172.22.96.0/24 ; B = 172.22.97.0/25 (.1 à .126, broadcast .127) ; WAN = 172.22.97.128/30 (.129 et .130, broadcast .131).
3. **Réseau de 172.22.98.200/22** : pas de 4 sur le 3e octet, 98 est dans 96-99, donc réseau 172.22.96.0, broadcast 172.22.99.255.
4. **Wildcard pour 192.168.3.32/28** : 0.0.0.15.

:::

## Préparer le partiel

Format : un QCM (définitions, couches, ports, commandes, petits calculs), trois questions de cours rédigées et un exercice de subnetting proche du TD4 (découpage, table des sous-réseaux, adressage des interfaces, routes statiques).

:::tip[Questions de cours probables]
Structure conseillée : définition, fonctionnement, avantages et inconvénients, exemple.

1. Modèle OSI, rôle de chaque couche, encapsulation et PDU.
2. TCP et UDP ; three-way handshake.
3. Routage statique et dynamique ; RIP et OSPF.
4. Rôle du masque, de la passerelle et d'ARP quand un PC joint un hôte d'un autre réseau (les MAC changent, les IP restent).
5. Hub, switch et routeur : couche OSI, domaines de collision et de broadcast.
6. CSMA/CD ; half et full duplex.
7. DHCP (DORA) et DNS ; pourquoi l'URL ne fonctionne pas sans DNS dans le TD4.
8. Fragmentation IP (Identification, MF, Offset).
9. VLAN, trunk 802.1Q et rôle de STP.
10. Adresses privées, NAT et PAT ; IPv4 et IPv6.

:::

:::caution[Pièges récurrents]

- PDU : trame (2), paquet (3), segment TCP ou datagramme UDP (4).
- Câble PC-routeur : croisé.
- Le switch apprend la MAC **source** ; un routeur sépare les domaines de broadcast.
- RIP : 15 sauts maximum ; offset de fragmentation en unités de 8 octets ; `::` une seule fois en IPv6 ; pas de broadcast en IPv6.
- En-têtes : IPv4 20 à 60 o, TCP 20 o, UDP 8 o, tag 802.1Q 4 o avec VID sur 12 bits.
- ACL standard près de la destination, étendue près de la source ; deny implicite final.
- EtherChannel : auto + auto et passive + passive ne forment pas de canal.

:::
