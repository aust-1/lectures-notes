---
title: Securing Embedded Software
description: Notes de cours sur la sécurisation du logiciel embarqué, de la représentation des données à l'assembleur x86-64, aux buffer overflows, à la qualité logicielle et aux outils d'analyse statique et dynamique.
slug: securing-embedded-software
tags: [lecture notes, A4, it, occ, securing embedded software]
last_update:
  date: 2026-12-13
  author: Eliott A. Roussille
---

Objectif : comprendre ce que la machine fait réellement d'un programme pour trouver les bugs et protéger un système embarqué des attaques.

## Chapitre 1 : Stockage de l'information

### Architecture et chaîne de compilation

| Architecture | Mémoire et bus                                                                     |
| ------------ | ---------------------------------------------------------------------------------- |
| von Neumann  | Une seule mémoire et un seul bus pour les données et les instructions              |
| Harvard      | Mémoires et bus séparés pour instructions et données : accès concurrents possibles |

Exemples du cours : Pentium = CISC + von Neumann, ARM7 = RISC + von Neumann, ARM9 = RISC + Harvard, DSP = CISC + Harvard.

Trois temps à distinguer : **code time** (le programmeur écrit le `.c`), **compile time** (le compilateur produit l'assembleur puis l'exécutable), **run time** (le matériel exécute). Un compilateur traduit tout le programme avant l'exécution ; un interpréteur le traduit et l'exécute instruction par instruction.

### Bits, octets et tailles

Tout est bit : une même suite de bits peut être une instruction, un entier, un flottant ou une chaîne selon l'interprétation qu'on en fait. Un octet vaut 8 bits, soit 2 chiffres hexadécimaux (`0x00` à `0xFF`). Exemple : 2026 = `0b111 1110 1010` = `0x7EA` (on regroupe les bits par 4 depuis la droite).

| Type C        | 32 bits | x86-64 |
| ------------- | ------- | ------ |
| `char`        | 1       | 1      |
| `short`       | 2       | 2      |
| `int`         | 4       | 4      |
| `long`        | 4       | **8**  |
| `float`       | 4       | 4      |
| `double`      | 8       | 8      |
| `long double` | -       | 10/16  |
| pointeur      | 4       | **8**  |

### Opérateurs bit à bit et logiques

- **Logiques** `&&`, `||`, `!` : tout ce qui n'est pas 0 vaut vrai, le résultat vaut 0 ou 1, et l'évaluation s'arrête dès que le résultat est connu.
- **Bit à bit** `&`, `|`, `^`, `~` : opèrent sur chaque bit indépendamment. Confondre `&&` et `&` est une erreur classique.

Un mot de `w` bits représente un sous-ensemble de `{0, …, w-1}` : le bit `i` vaut 1 si `i` appartient à l'ensemble. Avec `01101001` = `{0, 3, 5, 6}` et `01010101` = `{0, 2, 4, 6}` : `&` donne l'intersection, `|` l'union, `^` la différence symétrique et `~` le complément.

### Décalages

- `x << k` : décale à gauche et remplit de 0 à droite (multiplie par $2^k$).
- `x >> k` **logique** : remplit de 0 à gauche (types non signés).
- `x >> k` **arithmétique** : recopie le bit de poids fort (types signés, divise par $2^k$ en arrondissant vers $-\infty$).
- **Comportement indéfini** si `k < 0` ou `k >= w` : un décalage de 32 sur un `int` n'est pas garanti de donner 0.

Les compilateurs remplacent multiplications et divisions par des décalages : `x * 31` devient `(x << 5) - x`, et `y / 8` sur un entier signé devient `(y + 7) >> 3` si `y < 0` (le biais $2^k - 1$ corrige l'arrondi vers 0).

## Chapitre 2 : Représentation des données

### Encodage par masques

Le cours code une carte à jouer sur un octet : 2 bits pour la couleur, 4 bits pour la valeur.

```c
#define SUIT_MASK  0x30  /* 0011 0000 */
#define VALUE_MASK 0x0F  /* 0000 1111 */

int same_suit(char c1, char c2) {
    return (c1 & SUIT_MASK) == (c2 & SUIT_MASK);
}
```

### Entiers non signés et complément à deux

Sur `w` bits :

| Grandeur | Valeur        | Bits   | Sur 32 bits                   |
| -------- | ------------- | ------ | ----------------------------- |
| UMin     | 0             | `00…0` | 0                             |
| UMax     | $2^w - 1$     | `11…1` | 4 294 967 295 (`0xFFFFFFFF`)  |
| TMin     | $-2^{w-1}$    | `10…0` | −2 147 483 648 (`0x80000000`) |
| TMax     | $2^{w-1} - 1$ | `01…1` | 2 147 483 647 (`0x7FFFFFFF`)  |

En complément à deux, le bit de poids fort pèse $-2^{w-1}$. Avantages : un seul zéro et un seul additionneur pour signés et non signés. Opposé : `-x = ~x + 1`. Attention : `-TMin = TMin` et `|TMin| = TMax + 1`.

### Conversions et pièges du mélange signé / non signé

Un cast entre signé et non signé de même taille **garde les bits et change l'interprétation** (T2U / U2T) : `-1` devient `UMax`, et `TMin` devient $2^{w-1}$.

:::warning[Règle du mélange]
Dans une expression qui mélange signé et non signé, **le signé est converti en non signé**, y compris pour les comparaisons.
:::

| Expression                      | Évaluation | Résultat                         |
| ------------------------------- | ---------- | -------------------------------- |
| `0 == 0U`                       | non signée | vrai                             |
| `-1 < 0`                        | signée     | vrai                             |
| `-1 < 0U`                       | non signée | **faux** (`-1` devient UMax)     |
| `2147483647 > -2147483647 - 1`  | signée     | vrai                             |
| `2147483647U > -2147483647 - 1` | non signée | **faux** (TMin devient $2^{31}$) |

Faille réelle (FreeBSD, `getpeername`) : `copy_from_kernel(void *dst, int maxlen)` calcule `len = KSIZE < maxlen ? KSIZE : maxlen` puis appelle `memcpy(dst, kbuf, len)`. Avec `maxlen` négatif, `len` est négatif, et `memcpy` le reçoit comme un `size_t` énorme : toute la mémoire noyau qui suit est copiée vers l'utilisateur.

Le non signé se justifie pour l'arithmétique modulaire et les ensembles de bits (décalage logique), pas « parce qu'une valeur est positive ».

### Extension et troncature

- **Extension** (vers un type plus grand) : zéros ajoutés pour un non signé, **extension de signe** (copies du bit de poids fort) pour un signé. La valeur est conservée : `short -15213` = `C4 93` devient `int` `FF FF C4 93`.
- **Troncature** (vers un type plus petit) : on garde les bits de poids faible. Non signé : modulo $2^k$ ; signé : même chose puis réinterprétation (une grande valeur peut devenir négative).

### Ordre des octets (endianness)

| Convention    | Octet de poids faible     | Exemples                              |
| ------------- | ------------------------- | ------------------------------------- |
| Big endian    | à l'adresse la plus haute | Sun, PowerPC, ordre réseau (Internet) |
| Little endian | à l'adresse la plus basse | x86, ARM (Android, iOS, Windows)      |

`int x = 0x01234567` à l'adresse `0x100` :

| Adresse       | 0x100 | 0x101 | 0x102 | 0x103 |
| ------------- | ----- | ----- | ----- | ----- |
| Big endian    | 01    | 23    | 45    | 67    |
| Little endian | 67    | 45    | 23    | 01    |

Une **chaîne C** n'est pas concernée : c'est un tableau d'octets lu dans l'ordre, terminé par `\0` (`"OCC"` occupe 4 octets `4F 43 43 00` sur toute machine).

| Langage | Caractère                         | Chaîne                                                                                                    |
| ------- | --------------------------------- | --------------------------------------------------------------------------------------------------------- |
| C       | 1 octet (ASCII)                   | tableau terminé par `\0`                                                                                  |
| Java    | 2 octets (Unicode)                | champ longueur caché (4 octets) + caractères                                                              |
| Python  | 1, 2 ou 4 octets selon le contenu | en-tête de 49 octets (`"OCC"` = 52 octets) ; un seul emoji passe toute la chaîne à 4 octets par caractère |

### Flottants IEEE 754

Valeur : $v = (-1)^s \times M \times 2^E$, codée en trois champs `s | exp | frac`.

| Format | s   | exp | frac | bias |
| ------ | --- | --- | ---- | ---- |
| Simple | 1   | 8   | 23   | 127  |
| Double | 1   | 11  | 52   | 1023 |

| Cas         | exp               | frac       | Valeur                                                   |
| ----------- | ----------------- | ---------- | -------------------------------------------------------- |
| Normalisé   | ni `0…0` ni `1…1` | quelconque | $E = exp - bias$, $M = 1.frac$                           |
| Dénormalisé | `0…0`             | quelconque | $E = 1 - bias$, $M = 0.frac$ (zéro si frac = 0, avec ±0) |
| Infini      | `1…1`             | `0…0`      | ±∞ (ex. `1.0 / 0.0`)                                     |
| NaN         | `1…1`             | non nul    | pas de valeur (ex. `sqrt(-1)`, `∞ - ∞`)                  |

:::info[Exemple : encoder 15213.0 en simple précision]

1. 15213 = $11101101101101_2$ = $1.1101101101101_2 \times 2^{13}$.
2. $M = 1.1101101101101_2$, donc frac = `11011011011010000000000` (on retire le 1 implicite et on complète à 23 bits).
3. $E = 13$, donc exp = 13 + 127 = 140 = `10001100`.
4. Résultat : `0 10001100 11011011011010000000000` = `0x466DB400`.

:::

Propriétés à retenir :

- Seuls les nombres de la forme $x / 2^k$ sont exacts : 0,1 ou 1/3 ont un développement binaire infini.
- L'addition n'est **pas associative** : `(3.14 + 1e10) - 1e10` ne vaut pas `3.14 + (1e10 - 1e10)`. Ne jamais comparer des flottants avec `==`.
- `int` vers `double` est exact ; `int` vers `float` arrondit (24 bits de mantisse) ; `float`/`double` vers `int` tronque, et le résultat est indéfini hors plage (souvent TMin).
- **Ariane 5** (1996) : un `double` 64 bits converti en entier 16 bits hors plage a provoqué la destruction du lanceur.

## Chapitre 3 : Assembleur x86-64, bases et contrôle

### Du C au binaire

- **ISA** (architecture du jeu d'instructions) : ce que le programmeur assembleur voit (registres, instructions, modes d'adressage). **Microarchitecture** : l'implémentation matérielle (caches, pipeline).
- Chaîne : `gcc -Og -S prog.c` produit `prog.s` (assembleur), `as` le transforme en `.o` (code machine), `ld` lie les objets et les bibliothèques (statiques ou dynamiques) en exécutable.
- `objdump -d` désassemble un binaire ; `gdb` permet de l'exécuter pas à pas.
- x86-64 est **CISC** : instructions de longueur variable (1 à 15 octets). MIPS est **RISC** : instructions de 4 octets.

### Registres

16 registres de 64 bits. On accède aux 32, 16 ou 8 bits de poids faible : `%rax` / `%eax` / `%ax` / `%al`, et `%r8` / `%r8d` / `%r8w` / `%r8b`. Écrire un registre 32 bits (`movl … %eax`) met à zéro les 32 bits de poids fort.

| Registres                     | Rôle                                    |
| ----------------------------- | --------------------------------------- |
| `%rdi %rsi %rdx %rcx %r8 %r9` | arguments 1 à 6                         |
| `%rax`                        | valeur de retour                        |
| `%rsp`                        | sommet de pile                          |
| `%rbx %rbp %r12 %r13 %r14`    | sauvegardés par l'appelé (callee-saved) |
| `%r10 %r11`                   | temporaires (caller-saved)              |

Suffixes d'instruction : `b` = 1 octet, `w` = 2, `l` = 4, `q` = 8. Le suffixe se déduit de la taille du registre opérande.

### Opérandes et adressage

- **Immédiat** : `$0x400`, `$-533`.
- **Registre** : `%rax`.
- **Mémoire** : `(%rax)` = contenu de la mémoire à l'adresse contenue dans `%rax`.
- **Pas de transfert mémoire vers mémoire** en une seule instruction.

Forme générale : `D(Rb, Ri, S)` = `Mem[Rb + S × Ri + D]`, avec `S` dans `{1, 2, 4, 8}`.

:::info[Exemple : calculs d'adresse avec %rdx = 0xf000 et %rcx = 0x0100]

| Expression      | Calcul             | Adresse   |
| --------------- | ------------------ | --------- |
| `0x8(%rdx)`     | 0xf000 + 0x8       | `0xf008`  |
| `(%rdx,%rcx)`   | 0xf000 + 0x100     | `0xf100`  |
| `(%rdx,%rcx,4)` | 0xf000 + 4 × 0x100 | `0xf400`  |
| `0x80(,%rdx,2)` | 2 × 0xf000 + 0x80  | `0x1e080` |

:::

`leaq Src, Dst` calcule l'adresse `Src` **sans accéder à la mémoire** et sans modifier les flags. Le compilateur s'en sert pour les calculs `x + k × y` : `x * 12` devient `leaq (%rdi,%rdi,2), %rax` (3x) puis `salq $2, %rax` (12x).

### Opérations arithmétiques

Syntaxe AT&T : **`op Src, Dest`**, le résultat va dans `Dest`. `subq %rax, %rdx` calcule `rdx = rdx - rax`.

| Deux opérandes        | Effet                       | Un opérande | Effet       |
| --------------------- | --------------------------- | ----------- | ----------- |
| `addq S, D`           | `D = D + S`                 | `incq D`    | `D = D + 1` |
| `subq S, D`           | `D = D - S`                 | `decq D`    | `D = D - 1` |
| `imulq S, D`          | `D = D × S`                 | `negq D`    | `D = -D`    |
| `salq k, D`           | `D = D << k`                | `notq D`    | `D = ~D`    |
| `sarq k, D`           | `D = D >> k` (arithmétique) |             |             |
| `shrq k, D`           | `D = D >> k` (logique)      |             |             |
| `xorq`, `andq`, `orq` | bit à bit                   |             |             |

### Flags et sauts

| Flag | Nom      | Positionné quand                         |
| ---- | -------- | ---------------------------------------- |
| CF   | Carry    | retenue sortante (débordement non signé) |
| ZF   | Zero     | résultat nul                             |
| SF   | Sign     | résultat négatif                         |
| OF   | Overflow | débordement signé                        |

Les flags sont positionnés implicitement par l'arithmétique (pas par `leaq`), ou explicitement par :

- `cmpq b, a` : calcule `a - b` sans stocker le résultat. **L'ordre est inversé** : `cmpq $5, %rdx` puis `jle` saute si `rdx <= 5`.
- `testq b, a` : calcule `a & b`. `testq %rax, %rax` teste si `rax` est nul ou négatif.

| Saut      | Condition (après `cmp b, a`) | Flags testés       |
| --------- | ---------------------------- | ------------------ |
| `jmp`     | toujours                     | aucun              |
| `je`/`jz` | `a == b`                     | `ZF`               |
| `jne`     | `a != b`                     | `~ZF`              |
| `js`      | résultat négatif             | `SF`               |
| `jns`     | résultat positif ou nul      | `~SF`              |
| `jg`      | `a > b` (signé)              | `~(SF ^ OF) & ~ZF` |
| `jge`     | `a >= b` (signé)             | `~(SF ^ OF)`       |
| `jl`      | `a < b` (signé)              | `SF ^ OF`          |
| `jle`     | `a <= b` (signé)             | `(SF ^ OF) \| ZF`  |
| `ja`      | `a > b` (non signé)          | `~CF & ~ZF`        |
| `jb`      | `a < b` (non signé)          | `CF`               |

En signé, `SF ^ OF` vaut 1 quand `a - b` est vraiment négatif : le signe du résultat est faux exactement quand il y a eu débordement. En non signé, `CF` vaut 1 quand `a - b` a demandé une retenue, c'est-à-dire quand `a < b`.

`setX` écrit 0 ou 1 dans un registre 8 bits selon la même condition.

### Déplacement conditionnel (cmov)

Le compilateur peut calculer les deux branches puis choisir avec `cmovX` : pas de saut, donc pas de rupture du pipeline. gcc ne l'utilise que quand c'est sûr : le compilateur l'évite quand une branche est coûteuse, risquée (`p ? *p : 0` déréférencerait `p` même nul) ou a des effets de bord (`x > 0 ? x *= 7 : x += 3`).

### Boucles

Toutes les boucles sont traduites avec des sauts conditionnels :

- **do-while** : corps, test, saut arrière.
- **while**, deux traductions :
  - _jump-to-middle_ (`-Og`) : saut initial vers le test placé en bas ;
  - _guarded-do_ (`-O1`) : un test initial, puis une boucle do-while.
- **for** (`init ; test ; update`) se réécrit en while.

### Switch et table de sauts

Pour des cas proches, gcc construit une **table de sauts** (`.section .rodata`, une suite de `.quad .Lx`) :

```text
cmpq  $6, %rdi        # x > 6 en non signé ?
ja    .L8             # default (couvre aussi les x négatifs)
jmp   *.L4(,%rdi,8)   # saut indirect à l'adresse Mem[.L4 + 8x]
```

Dans la table : plusieurs indices vers le même label = cas multiples ; un indice vers le label du default = cas manquant ; un bloc qui continue sans `jmp` vers le bloc suivant = fall-through.

## Chapitre 4 : Procédures

### Pile

La pile croît vers les **adresses basses** ; `%rsp` pointe sur le dernier élément empilé.

- `pushq Src` : `rsp -= 8`, puis écriture de `Src` en `(%rsp)`.
- `popq Dest` : lecture de `(%rsp)` dans `Dest`, puis `rsp += 8`.
- `call f` : empile l'adresse de retour (celle de l'**instruction suivante**) et saute à `f`.
- `ret` : dépile l'adresse de retour et y saute.

:::info[Exemple : multstore appelle mult2]
Avant `400544: callq 400550 <mult2>`, `%rsp = 0x120` et `%rip = 0x400544`. Après le `call`, `%rsp = 0x118`, la pile contient `0x400549` (adresse de l'instruction qui suit le `call`) et `%rip = 0x400550`. Le `ret` de `mult2` dépile `0x400549` : `%rsp` revient à `0x120` et l'exécution reprend dans `multstore`.
:::

### Conventions d'appel

- Arguments 1 à 6 : **`%rdi, %rsi, %rdx, %rcx, %r8, %r9`** ; à partir du 7e, sur la pile (chacun sur 8 octets, le 7e juste au-dessus de l'adresse de retour).
- Retour dans **`%rax`**.
- Variables locales sur la pile si les registres ne suffisent pas, si on prend leur adresse (`&x`), ou pour les tableaux et structures.

Stack frame, du haut (adresses hautes) vers le bas : arguments 7+ de l'appelant, adresse de retour, ancien `%rbp` (optionnel), registres sauvegardés, variables locales, zone de construction des arguments pour les appels suivants.

| Catégorie        | Registres                                    | Règle                                                                           |
| ---------------- | -------------------------------------------- | ------------------------------------------------------------------------------- |
| **Caller-saved** | `%rax %rdi %rsi %rdx %rcx %r8 %r9 %r10 %r11` | l'appelé peut les écraser ; l'appelant les sauve s'il en a besoin après l'appel |
| **Callee-saved** | `%rbx %rbp %r12 %r13 %r14` (et `%rsp`)       | l'appelé doit les restaurer : `push` au début, `pop` à la fin                   |

C'est pourquoi une fonction qui doit garder une valeur à travers un appel (`call_incr2`, `pcount_r` récursive) commence par `pushq %rbx`, range la valeur dans `%rbx`, et termine par `popq %rbx`.

## Chapitre 5 : Structures de données

### Tableaux

`T A[L]` occupe `L × sizeof(T)` octets contigus, et `A` s'utilise comme un pointeur `T*` vers le premier élément. Avec `int val[5]` à l'adresse `x` : `val[4]` est un `int`, `val + 1` vaut `x + 4`, `&val[2]` vaut `x + 8`, `*(val + 1)` vaut `val[1]`, et `val[5]` lit hors du tableau **sans aucune vérification**.

| Structure                                           | Adresse de `A[i][j]`          | Accès mémoire |
| --------------------------------------------------- | ----------------------------- | ------------- |
| Tableau 2D `T A[R][C]` (row-major)                  | `A + (i × C + j) × sizeof(T)` | 1             |
| Multi-niveaux (tableau de pointeurs `int *univ[3]`) | `Mem[Mem[univ + 8i] + 4j]`    | **2**         |

Le tableau multi-niveaux permet des lignes de tailles différentes, au prix d'une lecture mémoire de plus.

### Structures et alignement

Les champs sont rangés dans l'ordre de déclaration ; le compilateur fixe leurs offsets et accède à un champ par `offset(%reg)`.

:::note[Règles d'alignement x86-64]

1. Un champ de `K` octets doit commencer à une adresse multiple de `K` (`char` 1, `short` 2, `int`/`float` 4, `long`/`double`/pointeur 8, `long double` 16).
2. La structure est alignée sur le **plus grand `K`** de ses champs, et sa taille en est un multiple (padding final).
3. Pour réduire le padding : déclarer les **champs les plus gros en premier**.

:::

### Unions

Tous les champs commencent à l'offset 0 : la taille d'une union est celle de son plus gros champ. Elle sert à réinterpréter des bits : écrire un `unsigned` et lire un `float` (`bit2float`) ne donne pas le même résultat que le cast `(float) u`, qui convertit la valeur.

## Chapitre 6 : Mémoire et buffer overflow

### Organisation de la mémoire (Linux x86-64)

| Zone (des adresses hautes aux basses) | Contenu                                                                |
| ------------------------------------- | ---------------------------------------------------------------------- |
| Stack                                 | Pile d'exécution, 8 Mo max, variables locales (vers `0x7FFF…`)         |
| Shared libraries                      | Bibliothèques partagées                                                |
| Heap                                  | Allocation dynamique : `malloc`, `calloc`, `new`                       |
| Data                                  | Données statiques : variables globales et `static`, chaînes constantes |
| Text                                  | Code machine, lecture seule (vers `0x400000`)                          |

Dans l'exemple du cours, `local` est dans la pile ; `p1` (256 Mo) et `p3` (4 Go) sont dans le tas, à des adresses hautes ; `p2` et `p4` (256 o) aussi, à des adresses basses ; `big_array` et `huge_array` (globales) sont dans Data ; `main` et `useless` dans Text.

### Le buffer overflow

Écriture au-delà de la fin d'un tableau, qui écrase la mémoire voisine (**CWE-787**, _Out-of-bounds Write_). C'est environ 50 % des erreurs logicielles et la **première cause technique** de vulnérabilités (la première cause tout court étant l'ingénierie sociale). Fonctions dangereuses : `gets` (aucune limite), `strcpy`, `strcat`, `scanf("%s")`, `memcpy` sans contrôle de la taille.

:::info[Exemple : fun(i)]

```c
typedef struct { int a[2]; double d; } struct_t;

double fun(int i) {
    struct_t s;
    s.d = 3.14;
    s.a[i] = 1073741824;   /* hors bornes si i >= 2 */
    return s.d;
}
```

`fun(0)` et `fun(1)` renvoient 3.14 ; `fun(2)` et `fun(3)` écrasent la moitié basse puis haute de `d` (3.1399998664856, puis 2.00000061035156) ; `fun(6)` écrase un état critique de la pile : segmentation fault.

:::

:::info[Exemple : echo]

```c
void echo() {
    char buf[4];   /* bien trop petit */
    gets(buf);
    puts(buf);
}
```

gcc réserve 24 octets (`sub $0x18, %rsp`) : `buf` est en bas, l'adresse de retour (`0x4006f6`, dans `call_echo`) juste au-dessus des 24 octets.

- **23 caractères** + `\0` = 24 octets : le buffer déborde dans l'espace inutilisé, rien de critique n'est touché.
- **24 caractères** : le `\0` écrase l'octet de poids faible de l'adresse de retour (little endian), qui devient `0x400600`. Le programme « revient » dans du code sans rapport, qui finit par retourner dans `main` : il semble fonctionner.
- **25 caractères** : deux octets de l'adresse de retour sont écrasés : segmentation fault.

:::

**Morris worm** (1988) : le serveur `fingerd` lisait l'argument du client avec `gets`. Le ver envoyait « code d'exploit + padding + nouvelle adresse de retour », obtenait un shell root, puis cherchait d'autres machines. Environ 6000 machines infectées (10 % d'Internet) ; l'événement a conduit à la création du CERT.

### Protections

1. **Écrire du code sûr** : `fgets` au lieu de `gets`, `strncpy` au lieu de `strcpy`, `%ns` dans `scanf`.
2. **Protections système** :
   - **randomisation de la pile** (ASLR) : un décalage aléatoire à chaque exécution empêche de prédire l'adresse du code injecté ;
   - **pile non exécutable** (bit NX) : du code injecté dans la pile ne peut pas s'exécuter.
3. **Canary** (`-fstack-protector`, actif par défaut avec gcc) : une valeur secrète placée juste au-dessus du buffer, vérifiée avant le `ret`. Si elle a changé : `*** stack smashing detected ***`.
4. **Analyse statique** du code (chapitre 8).

```text
mov  %fs:0x28,%rax        # lit le canary
mov  %rax,0x8(%rsp)       # le place au-dessus du buffer
...
mov  0x8(%rsp),%rax
xor  %fs:0x28,%rax        # a-t-il changé ?
je   fin
callq __stack_chk_fail    # oui : arrêt du programme
```

### Return-Oriented Programming (ROP)

Face à l'ASLR et à NX, l'attaquant n'injecte plus de code : il réutilise du code existant. Un **gadget** est une courte suite d'instructions terminée par `ret` (octet `c3`), prise dans le code du programme (dont les adresses ne changent pas). En empilant une suite d'adresses de gadgets, chaque `ret` enchaîne sur le gadget suivant.

- Un gadget peut être la fin d'une fonction (`lea (%rdi,%rdx,1),%rax ; ret` à l'intérieur de `ab_plus_c`) ou une suite d'octets détournée (`48 89 c7` = `movq %rax,%rdi`, caché dans la constante de `setval`).
- **ROP contourne l'ASLR et NX, mais pas le canary** : l'écrasement de l'adresse de retour passe forcément par le canary.

## Chapitre 7 : Qualité, safety et security

### Cycle de développement

Le **SDLC** (_Software Development Life Cycle_) définit les tâches de chaque étape du développement pour produire un logiciel de qualité. Objectifs : identifier les problèmes plus tôt, contrôler l'avancement, vérifier et valider les résultats intermédiaires. Dans l'embarqué, le modèle de référence est le **cycle en V** : chaque étape de conception (à gauche) a son étape de test correspondante (à droite).

### Vérification et validation

- **Validation** : _are we building the right system?_ Le produit répond-il aux attentes du client ?
- **Vérification** : _are we building the system right?_ Le produit respecte-t-il ses spécifications ?

La V&V garantit fiabilité, robustesse et qualité, mais coûte jusqu'à **80 %** du développement d'un système critique.

| Méthode           | Principe                                 | Limite                            |
| ----------------- | ---------------------------------------- | --------------------------------- |
| Test              | Exécuter des cas choisis                 | Non exhaustif                     |
| Theorem proving   | Preuve mathématique                      | Demande des experts               |
| Model checking    | Énumérer tous les états d'un modèle      | Explosion du nombre d'états       |
| Analyse dynamique | Vérifier pendant l'exécution             | Ne voit que les exécutions faites |
| Analyse statique  | Vérifier à la compilation, sans exécuter | Fausses alarmes possibles         |

Un bug coûte d'autant moins cher qu'il est trouvé tôt : revue de design, puis revue de code, puis tests unitaires et d'intégration, enfin test produit (tardif et cher). Et selon Dijkstra, le test peut montrer la présence de bugs, jamais leur absence.

**Méthodes formelles** : indispensables pour vérifier complètement un logiciel critique.

- **Model checking** : spécification en logique temporelle (LTL, CTL, CTL\*), système décrit par une structure de Kripke.
- **Theorem proving** : assistants de preuve Coq (Rocq) ou Lean. **CompCert** est un compilateur C optimisant programmé et prouvé en Coq.

### Safety et security

Définitions de Laprie :

- **Safety** (sûreté) : absence de conséquences catastrophiques pour les utilisateurs et l'environnement.
- **Security** (sécurité) : Confidentialité (pas de divulgation non autorisée), Intégrité (pas d'altération indue), Disponibilité (service correct prêt à être rendu).

La plupart des logiciels embarqués sont _safety critical_ ou _mission critical_, et presque tous ont des exigences de sécurité.

### Référentiels

- **CWE** (_Common Weakness Enumeration_, MITRE) : catalogue des faiblesses logicielles (description, conséquences, mitigations, exemples), avec un **Top 25** des plus dangereuses. CWE-787 (écriture hors bornes) en tête ; exemple : la Tesla Model 3 piratée en 2 minutes au Pwn2Own 2023.
- **Guide ANSSI** de développement sécurisé en C : règles, recommandations, bons et mauvais exemples. Il s'appuie sur MISRA-C 2012, SEI CERT C, ISO 17961, C90/C99, la documentation GCC/Clang et la CWE.

### Qualité logicielle : ISO/CEI 9126

| Caractéristique | Définition                                                                   |
| --------------- | ---------------------------------------------------------------------------- |
| Functionality   | Les fonctions existent et satisfont les besoins exprimés ou implicites       |
| Reliability     | Maintenir son niveau de performance dans des conditions et une durée données |
| Usability       | Effort nécessaire pour utiliser le logiciel                                  |
| Efficiency      | Rapport entre performance et ressources utilisées                            |
| Maintainability | Effort nécessaire pour faire des modifications                               |
| Portability     | Capacité à être transféré d'un environnement à un autre                      |

La norme ISO 9126 est remplacée par **ISO/IEC 25010**.

## Chapitre 8 : Analyse statique et dynamique

### Analyse dynamique

Vérification pendant l'exécution, par **instrumentation** du code, avec un surcoût en temps et en mémoire. Outils : **Valgrind**, **AddressSanitizer** (C/C++ : overflow, fuites, non-initialisé), Droidbox (Android), Parasoft (Java).

### Analyse statique

Découvrir des propriétés d'un programme **sans l'exécuter**, pour l'optimiser, le comprendre (reverse, revue, maintenance) ou le vérifier. But ultime : prouver l'absence d'erreurs à la compilation (jamais de division par zéro, de déréférencement de `NULL`, de fichier ou socket non fermé, de buffer overflow).

**Interprétation abstraite** (P. et R. Cousot) : la sémantique concrète d'un programme est **indécidable** (on ne peut pas décider en général s'il termine). On calcule donc une approximation abstraite qui doit être :

- **calculable** : assez simple pour une machine ;
- **précise** : peu de fausses alarmes ;
- **sûre** (_sound_) : aucune erreur possible n'est oubliée.

**Analyse de flot** (contrôle et données) : raisonner à la compilation sur les valeurs à l'exécution.

- _Reaching definitions_ : quelles affectations ont produit la valeur d'une variable à ce point ?
- _Dead variables_ : quelles variables ne seront plus lues ?
- _Range analysis_ : dans quel intervalle est une variable ?

Sur l'exemple `foo(int *p, int x)` du cours, les questions types sont : `x` sera-t-il lu plus tard ? `p` peut-il être nul ? Vers quoi `p` peut-il pointer ? `x` est-il initialisé avant d'être lu ? Quelles sont ses bornes ? Les réponses servent la correction (bugs trouvés tôt) et l'efficacité (optimisations).

| Outil                 | Points clés                                                                                                          |
| --------------------- | -------------------------------------------------------------------------------------------------------------------- |
| SonarQube             | Qualité et sécurité, quality gate, plus de 35 langages, intégration CI/CD                                            |
| Frama-C (CEA, INRIA)  | C : valeurs possibles, slicing, graphe d'appels, métriques, erreurs à l'exécution (RTE), spécification formelle ACSL |
| Polyspace (MathWorks) | C, C++, Ada ; Code Prover                                                                                            |
| Astrée                | C embarqué temps réel, interprétation abstraite                                                                      |
| Autres                | CodeSonar, Coverity, Clang Static Analyzer, PVS-Studio, Splint, Fortify                                              |

### Core dump

Instantané de la mémoire (code, data, pile, tas) au moment du plantage, lisible par `gdb`. Utile en embarqué quand on ne peut pas lancer de débogueur sur la cible.

```bash
ulimit -c unlimited          # autoriser la création du core (souvent 0 par défaut)
gcc -g -o prog prog.c        # -g : fichier et ligne dans gdb
./prog                       # plante et écrit le core
gdb prog core                # puis : where / bt, info locals
```

### Bugs mémoire classiques

Déréférencer un mauvais pointeur, lire de la mémoire non initialisée, écraser de la mémoire, référencer une variable qui n'existe plus (adresse d'une locale renvoyée), libérer deux fois (_double free_), utiliser un bloc libéré (_use after free_), oublier de libérer (fuite), déborder d'un buffer.

`gcc -Wall` détecte le non-initialisé et le retour d'adresse de locale, mais **ni le use after free ni les fuites** : il faut **Valgrind**.

```bash
gcc -g -o prog prog.c
valgrind --tool=memcheck --leak-check=yes ./prog
```

Valgrind détecte : variables non initialisées, accès hors bornes, use after free, double free, fuites. Le programme tourne **10 à 30 fois plus lentement** et chaque allocation en coûte une seconde à Valgrind, ce qui le rend difficile à utiliser sur une cible embarquée contrainte.

## Chapitre 9 : Lire les sorties d'outils

Le partiel ne demande aucune manipulation, mais toute sortie d'outil vue en TD doit pouvoir être interprétée : dire ce qu'elle montre, où est le bug, et quelle notion du cours elle illustre.

### Compilation et désassemblage

- **Godbolt / `gcc -S`** : labels `.L2`, directives (`.section .rodata`, `.quad` d'une table de sauts), prologue et épilogue. `-O0` garde tout en pile et produit un code long ; `-Og` / `-O2` gardent les variables en registres et transforment les boucles.
- **`objdump -d`** : colonnes adresse | octets | instruction. `c3` = `ret`. Les déplacements sont relatifs et en little endian : `e8 f2 ff ff ff` = `call` vers (adresse de l'instruction suivante − 14).
- **`gdb`** : `disassemble f`, `break`, `stepi`, `info registers`, `x/14xb f` (14 octets en hexadécimal), `x/s adr` (chaîne).

### Labs

- **Data Lab** : `btest` indique la fonction qui échoue et l'argument fautif ; `dlc` signale un opérateur interdit ou un nombre d'opérateurs dépassé.
- **Bomb Lab** : dans une phase désassemblée, repérer `sscanf` et sa chaîne de format (`"%d %d"` = deux entiers attendus), les `cmp` + `je`/`jne` qui évitent `explode_bomb`, une boucle sur un tableau, une table de sauts, un appel récursif, un parcours de liste chaînée.
- **Attack Lab** : un fichier d'exploit pour `hex2raw` = du padding jusqu'à l'adresse de retour (taille lue dans `sub $0x..,%rsp`), puis l'adresse cible **en little endian**. Octets de gadgets : `58` à `5f` = `popq` d'un registre, `48 89 c7` = `movq %rax,%rdi`, `90` = `nop`, `c3` = `ret`.

### Reverse engineering

- **Ghidra / Binary Ninja** : vue linéaire ou graphe. Le **CFG** (_Control Flow Graph_) a un nœud d'entrée, un nœud de sortie, des blocs de base et des arêtes (vrai/faux). Un losange = if/else, une arête qui remonte = boucle, un saut indirect = switch. Un binaire _stripped_ n'a plus de noms de fonctions : on s'appuie sur les appels de bibliothèque et les constantes.
- **XTEA** se reconnaît à la constante `0x9E3779B9` (delta), aux décalages `<< 4` et `>> 5`, à 32 tours et à l'indexation de la clé par `sum & 3` et `(sum >> 11) & 3`. La clé (4 mots de 32 bits) est une donnée statique, lisible dans `.data` ou `.rodata`.

### Débogage mémoire

- `ulimit -a` affichant `core file size 0` : aucun core n'est généré.
- `gdb prog core`, puis `bt` : la frame `#0` est la fonction qui a planté (avec fichier et ligne si compilé avec `-g`) ; `info locals` montre par exemple un pointeur à `0x0` (déréférencement de NULL).
- `gcc -Wall` : _may be used uninitialized_, _function returns address of local variable_.

| Message Valgrind                                                       | Bug                                                 |
| ---------------------------------------------------------------------- | --------------------------------------------------- |
| `Invalid write of size 4` … `0 bytes after a block of size 40 alloc'd` | débordement de tas                                  |
| `Invalid read` … `N bytes inside a block of size M free'd`             | use after free (ligne du `free` donnée)             |
| `Conditional jump or move depends on uninitialised value(s)`           | lecture non initialisée                             |
| `Invalid free() / delete / delete[]`                                   | double free ou pointeur non alloué                  |
| `definitely lost` / `indirectly lost`                                  | fuite certaine / perdue via un bloc perdu           |
| `possibly lost` / `still reachable`                                    | fuite probable / pointeur encore valide à la sortie |

La pile `at 0x…: main (1.c:12)` donne la ligne fautive ; les lignes « by … » qui suivent indiquent où le bloc a été alloué ou libéré. `HEAP SUMMARY` compare allocations et libérations.

### SonarQube

Quality gate passé ou échoué, bugs, vulnérabilités, _security hotspots_, _code smells_, couverture, duplications et sévérités. Savoir relier une règle signalée à une CWE ou à une règle MISRA / CERT.

## Préparer le partiel

Quiz de 45 minutes : exercices papier proches des TD/TDO et questions sur les 8 cours, y compris l'interprétation de sorties d'outils (chapitre 9).

<details>
<summary>Synthèse : aide-mémoire et QCM d'entraînement</summary>

**Entiers.**

| `w` bits | UMax                                | TMin                             | TMax                                |
| -------- | ----------------------------------- | -------------------------------- | ----------------------------------- |
| 8        | 255 (`0xFF`)                        | −128 (`0x80`)                    | 127 (`0x7F`)                        |
| 64       | $2^{64} - 1$ (`0xFFFFFFFFFFFFFFFF`) | $-2^{63}$ (`0x8000000000000000`) | $2^{63} - 1$ (`0x7FFFFFFFFFFFFFFF`) |

- Opposé : `-x = ~x + 1 = (x ^ 0xFF…FF) + 1`.
- TMin est son propre opposé : sur 4 bits, `1000` est égal à son complément à deux.
- Tailles x86-64 : `char` 1, `short` 2, `int` 4, `float` 4, `long` 8, `double` 8, pointeur 8 octets.

**Flottants IEEE 754.**

- Simple 1/8/23 bits, bias 127 ; double 1/11/52 bits, bias 1023.
- Décoder `1 10000011 1010…0` : signe négatif, $E = 131 - 127 = 4$, $M = 1.101_2 = 1.625$, soit $-1.625 \times 2^4 = -26$.
- 0.5 = $1.0 \times 2^{-1}$ : frac entièrement à 0 et exposant $E = -1$ (exp = 126).
- `(x + y) + z` peut différer de `x + (y + z)` pour des flottants, jamais pour des entiers (arithmétique modulaire).

**Registres x86-64.**

| 64 bits _(Quadword)_   | 32 bits _(Longword)_ | 16 bits _(Word)_ | 8 bits bas _(Byte)_ |
| ---------------------- | -------------------- | ---------------- | ------------------- |
| **`%rdi`**             | `%edi`               | `%di`            | `%dil`              |
| **`%rsi`**             | `%esi`               | `%si`            | `%sil`              |
| **`%rdx`**             | `%edx`               | `%dx`            | `%dl`               |
| **`%rcx`**             | `%ecx`               | `%cx`            | `%cl`               |
| **`%rax`**             | `%eax`               | `%ax`            | `%al`               |
| **`%rsp`**             | `%esp`               | `%sp`            | `%spl`              |
| **`%rbx`**             | `%ebx`               | `%bx`            | `%bl`               |
| **`%rbp`**             | `%ebp`               | `%bp`            | `%bpl`              |
| **`%r8`** à **`%r15`** | `%r8d` …             | `%r8w` …         | `%r8b` …            |

- Arguments 1 à 6 : `%rdi %rsi %rdx %rcx %r8 %r9` (6 au maximum en registres, la suite sur la pile) ; retour dans `%rax`.
- Chaque registre est soit caller-saved, soit callee-saved (`%rbx %rbp %r12-%r14`).
- `%rsp` pointe sur le sommet de pile ; `%rip` contient l'adresse de la **prochaine instruction** à exécuter.
- `pop` **incrémente** `%rsp` (la pile croît vers les adresses basses), `push` le décrémente.

**Instructions : seul le suffixe change avec la taille.**

Syntaxe AT&T : la source (l'opérande) d'abord, la destination (là où va le résultat) en dernier. Suffixe `b` = 1, `w` = 2, `l` = 4, `q` = 8 octets.

| Instruction                   | Opérandes    | Effet                                                                     |
| ----------------------------- | ------------ | ------------------------------------------------------------------------- |
| `movb movw movl movq`         | `S, D`       | `D = S` (jamais mémoire vers mémoire)                                     |
| `movzbl movslq` …             | `S, D`       | copie vers plus grand en complétant par des 0 (`z`) ou par le signe (`s`) |
| `leal leaq`                   | `adr, D`     | `D = adresse` calculée, sans lire la mémoire ni toucher aux flags         |
| `add sub imul`                | `S, D`       | `D = D + S`, `D = D - S`, `D = D × S`                                     |
| `sal` (= `shl`), `sar`, `shr` | `k, D`       | décalage à gauche, à droite arithmétique, à droite logique                |
| `and or xor`                  | `S, D`       | bit à bit (`xorl %eax, %eax` met `%eax` à 0)                              |
| `inc dec neg not`             | `D`          | `D + 1`, `D - 1`, `-D`, `~D`                                              |
| `cmp`                         | `b, a`       | flags de `a - b`, sans rien stocker                                       |
| `test`                        | `b, a`       | flags de `a & b`, sans rien stocker                                       |
| `cmovX`, `setX`, `jX`         | selon le cas | déplacement, mise à 0/1 ou saut si la condition X est vraie               |

Adressage : `D(Rb, Ri, S)` = `Mem[Rb + S × Ri + D]` avec `S` dans `{1, 2, 4, 8}`. Multiplications par `lea` : `leal (%rdi,%rdi,8), %eax` puis `addl %eax, %eax` donne $9a \times 2 = 18a$ ; `leaq (%rdi,%rdi,2), %rax` puis `salq $2, %rax` donne $12x$.

Flags : CF retenue (débordement non signé), ZF résultat nul, SF résultat négatif, OF débordement signé. Sauts signés `jg jge jl jle`, non signés `ja jb` (table complète au chapitre 3).

**Questions du QCM d'entraînement.**

- Analyse et exécute le code ligne par ligne : **interpréteur** ; traduit tout le programme en langage machine : **compilateur**.
- Le compilateur n'utilise `cmov` que s'il n'y a **ni** calcul coûteux, **ni** calcul risqué, **ni** effet de bord.
- Contre les buffer overflows : canary, pile non exécutable, fonctions C sûres et randomisation de la pile, **toutes**.
- Un gadget ROP finit par l'octet `0xc3` = **195** (`ret`).
- Validation : _are we building the right system?_ Vérification : _are we building the system right?_
- Un logiciel embarqué doit être **à la fois safe et secure**.
- Analyse dynamique : à l'**exécution** (run-time) ; analyse statique : sur le code **source comme sur le binaire**.
- SonarQube, analyse statique légère, s'utilise en **phase de développement**.

</details>

:::tip[À savoir par cœur]

- Arguments `%rdi %rsi %rdx %rcx %r8 %r9`, retour `%rax` ; callee-saved `%rbx %rbp %r12-%r14`, le reste est caller-saved.
- Suffixes : `b` = 1, `w` = 2, `l` = 4, `q` = 8 octets.
- `cmpq b, a` calcule `a - b` ; `testq b, a` calcule `a & b` ; signé `jg jge jl jle`, non signé `ja jb`.
- `D(Rb,Ri,S)` = Rb + S × Ri + D ; `leaq` ne lit pas la mémoire et ne touche pas les flags.
- TMin, TMax, UMax sur `w` bits ; `-x = ~x + 1` ; signé mélangé à non signé : tout passe en non signé.
- IEEE simple 1/8/23 bias 127, double 1/11/52 bias 1023 ; dénormalisé : $E = 1 - bias$.
- Alignement = taille du type ; struct alignée sur son plus grand champ.
- 2D : `A + (i × C + j) × K` ; multi-niveaux : 2 lectures mémoire.
- Protections : code sûr, ASLR, NX, canary ; ROP contourne ASLR et NX, pas le canary.
- Validation = le bon système ; vérification = le système bien fait. Safety contre CIA. ISO 9126 = 6 caractéristiques.

:::

:::caution[Pièges récurrents]

- Syntaxe AT&T : `op Src, Dest` ; `cmpq $5, %rdx` puis `jle` = saut si `rdx <= 5`.
- Pas de `mov` mémoire vers mémoire ; écrire `%eax` met à zéro le haut de `%rax`.
- `strlen` et `sizeof` sont des `size_t` : leur différence n'est jamais négative.
- Décalage de `w` bits ou plus : comportement indéfini.
- Little endian : l'octet de poids faible est à l'adresse la plus basse, mais une chaîne C se lit dans l'ordre.
- `malloc(strlen(s))` oublie le `\0`.
- `-Wall` ne voit ni use after free ni fuites : c'est le rôle de Valgrind.

:::
