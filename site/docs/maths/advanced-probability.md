---
title: Advanced Probabilities
description: Notes de cours de probabilités avancées, des tribus et de la théorie de la mesure aux vecteurs gaussiens, à l'espérance conditionnelle, aux martingales et au processus de Poisson.
slug: advanced-probability
tags: [lecture notes, A4, maths, probability]
last_update:
  date: 2026-12-16
  author: Eliott A. Roussille
---

## Parcours de lecture

On part d'un lancer de dé pour comprendre comment décrire les résultats possibles et mettre à jour une probabilité quand on reçoit une information. Les chapitres 1 à 3 posent ces bases. Les chapitres 4 et 5 construisent les outils pour calculer des moyennes et étudier des suites. Les chapitres 6 à 10 appliquent ces outils aux vecteurs gaussiens et aux phénomènes qui évoluent dans le temps. À la première lecture, on peut lire le chapitre 7 avant la section sur le conditionnement gaussien du chapitre 6.

### Réviser le partiel

Le périmètre des exercices est celui des CMo. La fiche de référence `FICHE_CMOS.pdf` recense les 14 exercices ou blocs repérés dans les replays. Le tableau indique quoi lire et quel geste savoir refaire avant d'ouvrir chaque corrigé. Les exercices 8 à 10 figurent aussi dans l'annale 2025 et ont été traités en CMo.

| Exercices corrigés                                                     | À lire avant        | Savoir refaire                                                                                                                  |
| ---------------------------------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| [1](#exercice-1)                                                       | Chapitre 1          | Vérifier les trois axiomes, construire un contre-exemple à une union, raisonner par inclusion.                                  |
| [2](#exercice-2), [11](#exercice-11)                                   | Chapitres 2, 4 et 5 | Passer au complémentaire, choisir entre les deux lemmes de Borel–Cantelli et calculer la loi d'un minimum.                      |
| [3](#exercice-3), [10](#exercice-10), [12](#exercice-12)               | Chapitres 6 et 7    | Établir la gaussianité jointe, calculer une covariance et résoudre les équations de projection.                                 |
| [4](#exercice-4), [5](#exercice-5), [6](#exercice-6), [7](#exercice-7) | Chapitre 4          | Composer des fonctions mesurables, intégrer contre des Dirac, justifier une domination et inclure un atome dans la répartition. |
| [8](#exercice-8)                                                       | Chapitre 4          | Écrire l'espérance complexe comme une somme ou une intégrale et mener le calcul.                                                |
| [9](#exercice-9), [13](#exercice-13)                                   | Chapitres 7 et 9    | Choisir la filtration, vérifier la martingale et distinguer l'arrêt à $T\wedge n$ du passage à $T$.                             |
| [14](#exercice-14)                                                     | Chapitres 4 et 7    | Vérifier l'égalité caractéristique de l'espérance conditionnelle, d'abord avec une indicatrice.                                 |

Pour découvrir le cours, commencer par les exercices 1, 4, 5 et 7. Pour une révision ciblée, refaire d'abord les exercices 13, 11, 12 et 14 de la feuille du 23 novembre, puis l'exercice 9. Dans chaque cas, essayer de rédiger la preuve avant de déplier le corrigé.

## Chapitre 1 : Tribus

Lançons un dé équilibré. L'**univers** $\Omega=\{1,2,3,4,5,6\}$ réunit toutes les issues possibles. Une issue $\omega$ est une face précise. Un **événement** $A$ est un ensemble d'issues et se réalise si $\omega\in A$. Le complémentaire $A^c$ signifie « pas $A$ », $A\cap B$ signifie « $A$ et $B$ » et $A\cup B$ signifie « au moins l'un des deux ».

Si on nous communique seulement la parité, quatre événements sont décidables avec cette information : $\varnothing$, $\Omega$, $\{2,4,6\}$ et $\{1,3,5\}$. Ils forment une tribu. La question « le résultat est-il 6 ? » demande une information plus précise. Une **partition** découpe l'univers en blocs disjoints qui le recouvrent. La tribu engendrée par ces blocs regroupe toutes les questions auxquelles le nom du bloc permet de répondre. « Dénombrable » signifie ici qu'on peut énumérer les blocs en une liste finie ou infinie.

### Définition

Une **tribu** (σ-algèbre) $\mathcal T$ sur $\Omega$ est une famille de parties de $\Omega$ telle que :

1. $\Omega \in \mathcal T$ ;
2. $A \in \mathcal T \implies A^c \in \mathcal T$ (stable par complémentaire) ;
3. $(A_n)_{n\in\mathbb N} \subset \mathcal T \implies \bigcup_n A_n \in \mathcal T$ (stable par union dénombrable).

On en déduit $\varnothing \in \mathcal T$ et la stabilité par intersection dénombrable. $(\Omega, \mathcal T)$ est un **espace mesurable** ; les éléments de $\mathcal T$ sont les **événements**.

| Exemple                                                     | Tribu                                                             |
| ----------------------------------------------------------- | ----------------------------------------------------------------- |
| Tribu grossière                                             | $\{\varnothing, \Omega\}$                                         |
| Tribu discrète                                              | $\mathcal P(\Omega)$, toutes les parties                          |
| Engendrée par une partition $(A_i)_{i \in I}$ (dénombrable) | les unions $\bigcup_{i\in J} A_i$, $J \subset I$                  |
| Borélienne $\mathcal B(\mathbb R)$                          | engendrée par les intervalles ouverts (ou par les $]-\infty, a]$) |

### Opérations sur les tribus

- Une **intersection quelconque** de tribus est une tribu (on vérifie les trois axiomes, chacun passe à l'intersection).
- Une **union** de deux tribus n'est pas une tribu en général (contre-exemple à l'exercice 1).
- La **tribu engendrée** $\sigma(\mathcal C)$ par une famille $\mathcal C \subset \mathcal P(\Omega)$ est la plus petite tribu contenant $\mathcal C$ : l'intersection de toutes les tribus qui contiennent $\mathcal C$ (il en existe au moins une, $\mathcal P(\Omega)$).
- La tribu engendrée par une variable aléatoire $X$ est $\sigma(X) = \{X^{-1}(B), B \in \mathcal B(\mathbb R)\}$ : l'information apportée par $X$.

### Filtration

Une **filtration** est une suite croissante de tribus $\mathcal F_0 \subset \mathcal F_1 \subset \dots \subset \mathcal T$ (ou $(\mathcal F_t)_{t \ge 0}$ en temps continu). $\mathcal F_n$ représente l'information disponible à l'instant $n$. La **filtration naturelle** d'un processus $X$ est $\mathcal F^X_n = \sigma(X_0, \dots, X_n)$.

## Chapitre 2 : Mesure de probabilité

La tribu $\mathcal T$ donne la liste des événements admissibles. La probabilité $P$ leur attribue un poids. Pour le dé équilibré, trois faces de poids $1/6$ donnent $P(\{2,4,6\})=1/2$. L'ensemble $(\Omega,\mathcal T,P)$ est appelé **espace probabilisé**. Les poids d'événements disjoints s'ajoutent. Quand deux événements se recouvrent, on soustrait le poids de leur intersection pour éviter de compter deux fois les mêmes issues.

### Axiomes

Une **probabilité** sur $(\Omega, \mathcal T)$ est une application $P : \mathcal T \to [0, 1]$ telle que $P(\Omega) = 1$ et, pour des événements **deux à deux disjoints**, $P\big(\bigcup_n A_n\big) = \sum_n P(A_n)$ (σ-additivité). Plus généralement, une **mesure** $\mu$ est σ-additive à valeurs dans $[0, +\infty]$ avec $\mu(\varnothing) = 0$.

Conséquences : $P(A^c) = 1 - P(A)$, $A \subset B \implies P(A) \le P(B)$, $P(A \cup B) = P(A) + P(B) - P(A \cap B)$, et $P\big(\bigcup_n A_n\big) \le \sum_n P(A_n)$ (sous-additivité).

### Continuité monotone

- **Croissante** : si $A_n \uparrow A$ (suite croissante d'union $A$), alors $\mu(A_n) \to \mu(A)$. Toujours vrai.
- **Décroissante** : si $A_n \downarrow A$ (suite décroissante d'intersection $A$) **et $\mu(A_1) < \infty$**, alors $\mu(A_n) \to \mu(A)$.

:::warning[Hypothèse $\mu(A_1) < \infty$]
Elle est automatique pour une probabilité, mais pas pour la mesure de Lebesgue : avec $A_n = [n, +\infty[$, on a $\lambda(A_n) = +\infty$ pour tout $n$ alors que $\bigcap_n A_n = \varnothing$.
:::

### Limites supérieure et inférieure d'événements

Soit $A_n$ l'événement « le $n$-ième lancer donne 6 ». Pour être dans $\limsup A_n$, il faut que, quel que soit le rang choisi, on trouve encore un 6 à ce rang ou plus tard. Pour être dans $\liminf A_n$, il faut qu'à partir d'un certain rang tous les lancers donnent 6. Ce rang peut dépendre de la suite de lancers.

$$
\limsup_n A_n = \bigcap_{n \ge 1} \bigcup_{k \ge n} A_k
\qquad
\liminf_n A_n = \bigcup_{n \ge 1} \bigcap_{k \ge n} A_k
$$

- $\limsup A_n$ = « $A_n$ se réalise **une infinité de fois** » ;
- $\liminf A_n$ = « $A_n$ se réalise **à partir d'un certain rang** » ;
- $\liminf A_n \subset \limsup A_n$ et $\big(\liminf A_n\big)^c = \limsup A_n^c$.

### Ensembles négligeables

$N$ est **négligeable** s'il est contenu dans un événement de probabilité nulle. Une propriété vraie hors d'un négligeable est vraie **presque sûrement** (p.s.) ou presque partout (p.p.). Pour la mesure de Lebesgue, tout ensemble fini ou dénombrable est négligeable.

## Chapitre 3 : Probabilité conditionnelle

On apprend que le résultat du dé est pair. Parmi les trois faces compatibles avec cette annonce, une seule dépasse 4. La probabilité cherchée est donc $1/3$. La formule générale exprime le même raisonnement avec les poids : on divise le poids de la face 6 ($1/6$) par le poids des trois faces paires ($1/2$).

Les probabilités totales décomposent un calcul en plusieurs cas. Bayes inverse le sens de la question. Sur ce dé, sachant que le résultat dépasse 4, les possibilités sont 5 et 6, donc la probabilité qu'il soit pair est $1/2$.

Pour $P(B) > 0$ : $\displaystyle P(A \mid B) = \frac{P(A \cap B)}{P(B)}$ définit une nouvelle probabilité sur $(\Omega, \mathcal T)$.

- **Probabilités totales** : si $(B_i)$ est une partition de $\Omega$ en événements de probabilité non nulle, $P(A) = \sum_i P(A \mid B_i)\, P(B_i)$.
- **Bayes**, si $P(A)>0$ : $\displaystyle P(B_j \mid A) = \frac{P(A \mid B_j)\, P(B_j)}{\sum_i P(A \mid B_i)\, P(B_i)}$.

Le chapitre 7 généralise cette notion : on conditionne non plus par un événement, mais par une tribu.

## Chapitre 4 : Un peu de théorie de la mesure

### Fonctions mesurables

Une variable aléatoire associe un nombre à chaque issue. On peut prendre la face obtenue ou un gain $Y$ de 10 € sur un 6 et de 0 € sinon. Pour un ensemble de valeurs $B$, la notation $Y^{-1}(B)$ désigne les issues pour lesquelles $Y$ appartient à $B$. Ainsi $\{Y>0\}=\{6\}$. La mesurabilité exige que les questions sur les valeurs de $Y$ correspondent à des événements de la tribu. Le gain est mesurable si on observe la face exacte. La tribu de la parité seule ne contient pas $\{6\}$.

$f : (\Omega, \mathcal T) \to (\mathbb R, \mathcal B(\mathbb R))$ est **mesurable** si $f^{-1}(B) \in \mathcal T$ pour tout borélien $B$ ; il suffit de le vérifier pour les $]-\infty, a]$. Une **variable aléatoire** est une fonction mesurable sur un espace probabilisé.

- Toute fonction **continue** est borélienne (mesurable pour les tribus boréliennes).
- Sont mesurables : la composée de fonctions mesurables, les sommes et produits, $\sup_n f_n$, $\inf_n f_n$, $\limsup f_n$, $\liminf f_n$, et la limite simple quand elle existe.

### Intégrale de Lebesgue

L'intégrale généralise la somme pondérée. L'**indicatrice** $\mathbb{1}_A$ vaut 1 sur $A$ et 0 ailleurs, donc son intégrale est le poids $\mu(A)$. Une **fonction étagée** prend un nombre fini de valeurs et se décompose en indicatrices pondérées. Pour le gain du dé, $\mathbb E[Y]=\int Y\,dP=10\,P(\{6\})=10/6$. On appelle cette intégrale par rapport à $P$ l'**espérance**.

Construction en trois étapes :

1. **Fonction étagée positive** $f = \sum_{i=1}^n a_i \mathbb{1}_{A_i}$ : $\int f\, d\mu = \sum_i a_i\, \mu(A_i)$.
2. **Fonction mesurable positive** : $\int f\, d\mu = \sup\{\int g\, d\mu,\ g \text{ étagée},\ 0 \le g \le f\}$ (valeur dans $[0, +\infty]$). Toute $f \ge 0$ est limite croissante de fonctions étagées.
3. **Fonction intégrable** ($\int \lvert f \rvert\, d\mu < \infty$, on note $f \in L^1$) : $\int f = \int f^+ - \int f^-$ avec $f^+ = \max(f, 0)$ et $f^- = \max(-f, 0)$.

Ce schéma « indicatrice, puis étagée, puis positive, puis signée » sert aussi de **méthode de preuve** (exercices 5 et 14).

Intégrale contre une mesure de Dirac : $\int f\, d\delta_a = f(a)$. Contre une mesure discrète $\mu = \sum_n p_n \delta_{x_n}$ : $\int f\, d\mu = \sum_n p_n f(x_n)$.

### Théorèmes de convergence

Ces résultats permettent de savoir quand une limite peut passer à travers une intégrale. Pour choisir, vérifier si les fonctions positives augmentent ou si une même fonction intégrable borne leurs valeurs absolues. Pour le gain du dé, $Y_n=\min(Y,n)$ augmente vers $Y$ et est aussi borné par 10. Les deux théorèmes de convergence donnent $\mathbb E[Y_n]\to\mathbb E[Y]$. Fatou donne une inégalité dès qu'on dispose de la positivité.

| Théorème                          | Hypothèses                                                                                                   | Conclusion                                                    |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| Convergence monotone (Beppo Levi) | $f_n \ge 0$ **croissante**, $f_n \to f$ p.p. ; aucune domination                                             | $\int f_n \to \int f$ (valeurs dans $[0, +\infty]$)           |
| Lemme de Fatou                    | $f_n \ge 0$                                                                                                  | $\int \liminf f_n \le \liminf \int f_n$ (inégalité seulement) |
| Convergence dominée (TCD)         | $f_n \to f$ p.p. **et** $\lvert f_n \rvert \le g$ pour tout $n$, avec $g$ intégrable **indépendante de $n$** | $f \in L^1$ et $\int f_n \to \int f$                          |

Corollaire de Beppo Levi : pour $f_n \ge 0$, $\int \sum_n f_n = \sum_n \int f_n$ (interversion série-intégrale).

### Loi d'une variable, transfert

La loi décrit les valeurs possibles et la façon dont la probabilité se répartit entre elles. Par exemple, les indicatrices « le résultat est pair » et « le résultat est supérieur à 3 » valent chacune 1 avec probabilité $1/2$ et 0 avec probabilité $1/2$. Elles ont donc la même loi. Pour une loi à densité $f_X$, la probabilité d'un intervalle $]a,b]$ est l'aire $\int_a^b f_X(x)\,dx$.

La **loi** de $X$ est la mesure image $P_X(B) = P(X \in B)$ sur $\mathbb R$.

$$
\mathbb E[g(X)] = \int_\Omega g(X)\, dP = \int_{\mathbb R} g(x)\, dP_X(x)
$$

C'est le **théorème de transfert** : $\sum_k g(k)\, P(X = k)$ pour une loi discrète, $\int g(x) f_X(x)\, dx$ pour une loi à densité.

- **Fonction de répartition** $F_X(t) = P(X \le t)$ : croissante, continue à droite avec des limites à gauche (càdlàg), de limites 0 en $-\infty$ et 1 en $+\infty$. $P(X = t) = F_X(t) - F_X(t^-)$ : un saut de $F_X$ est un **atome**.
- Une loi à densité n'a aucun atome. Une loi **mixte** (exercice 7) combine une partie à densité et des atomes.

### Fonction caractéristique

On encode la loi en utilisant $e^{itx}=\cos(tx)+i\sin(tx)$, avec $i^2=-1$. Pour l'indicatrice d'un 6, on pondère $e^{it\cdot 0}$ par $5/6$ et $e^{it\cdot 1}$ par $1/6$, ce qui donne $5/6+e^{it}/6$. Ce codage est pratique pour les sommes indépendantes, car il transforme l'addition des variables en multiplication de leurs fonctions caractéristiques.

$$
\varphi_X(t) = \mathbb E\big[e^{itX}\big], \quad t \in \mathbb R
$$

- Existe toujours ($\lvert e^{itX} \rvert = 1$), $\varphi_X(0) = 1$, $\lvert \varphi_X \rvert \le 1$, et **caractérise la loi**.
- $\varphi_{aX+b}(t) = e^{ibt} \varphi_X(at)$.
- Si $X \perp\!\!\!\perp Y$, $\varphi_{X+Y} = \varphi_X\, \varphi_Y$. La réciproque est fausse : l'indépendance équivaut à la factorisation de la fonction caractéristique **jointe**, $\varphi_{(X,Y)}(s, t) = \varphi_X(s)\, \varphi_Y(t)$.
- Si $X \in L^1$, $\varphi_X$ est dérivable et $\mathbb E[X] = -i\, \varphi_X'(0)$ ; si $X \in L^2$, $\mathbb E[X^2] = -\varphi_X''(0)$.

| Loi                                                           | $\varphi_X(t)$                                  | Espérance    |
| ------------------------------------------------------------- | ----------------------------------------------- | ------------ |
| Bernoulli $\mathcal B(p)$                                     | $1 - p + p\, e^{it}$                            | $p$          |
| Poisson $\mathcal P(\lambda)$                                 | $\exp\big(\lambda(e^{it} - 1)\big)$             | $\lambda$    |
| Géométrique sur $\mathbb N^*$                                 | $\dfrac{p\, e^{it}}{1 - (1-p) e^{it}}$          | $1/p$        |
| Exponentielle $\mathcal E(\lambda)$                           | $\dfrac{\lambda}{\lambda - it}$                 | $1/\lambda$  |
| Laplace, densité $\frac\lambda2 e^{-\lambda \lvert x \rvert}$ | $\dfrac{\lambda^2}{\lambda^2 + t^2}$            | $0$          |
| Normale $\mathcal N(\mu, \sigma^2)$                           | $\exp\big(i\mu t - \frac{\sigma^2 t^2}{2}\big)$ | $\mu$        |
| Cauchy, densité $\frac{a}{\pi(a^2 + x^2)}$                    | $e^{-a \lvert t \rvert}$                        | n'existe pas |

La loi de Cauchy n'a pas d'espérance : sa fonction caractéristique n'est pas dérivable en 0.

## Chapitre 5 : Indépendance et convergences

### Indépendance

Apprendre le résultat d'un lancer de dé ne change pas les probabilités du lancer suivant si les lancers sont indépendants. Sur un même lancer, apprendre que la face est paire fait passer la probabilité d'un 6 de $1/6$ à $1/3$.

Pour comprendre la covariance, partons de la **variance** $\operatorname{Var}(X)=\mathbb E[(X-\mathbb E[X])^2]$, qui mesure la dispersion autour de la moyenne. La **covariance** $\operatorname{Cov}(X,Y)=\mathbb E[(X-\mathbb E[X])(Y-\mathbb E[Y])]$ regarde si les écarts aux moyennes tendent à avoir le même signe. Ces formules sont bien définies pour des variables dans $L^2$, c'est-à-dire dont le carré est intégrable. Une variable est **centrée** si son espérance vaut 0.

- Événements : $A_1, \dots, A_n$ **mutuellement indépendants** si $P\big(\bigcap_{i \in J} A_i\big) = \prod_{i \in J} P(A_i)$ pour **tout** sous-ensemble $J$. L'indépendance deux à deux ne suffit pas.
- Tribus : $\mathcal G \perp\!\!\!\perp \mathcal H$ si $P(G \cap H) = P(G)P(H)$ pour tous $G \in \mathcal G$, $H \in \mathcal H$. Variables : $X \perp\!\!\!\perp Y$ si $\sigma(X) \perp\!\!\!\perp \sigma(Y)$.
- $X \perp\!\!\!\perp Y \iff P_{(X,Y)} = P_X \otimes P_Y \iff \mathbb E[f(X) g(Y)] = \mathbb E[f(X)]\, \mathbb E[g(Y)]$ pour toutes $f, g$ boréliennes bornées.
- Indépendance implique covariance nulle ; la réciproque est fausse en dehors du cadre gaussien.

### Lemmes de Borel–Cantelli

:::note[Borel–Cantelli]

- **BC1** : si $\sum_n P(A_n) < \infty$, alors $P(\limsup A_n) = 0$. **Aucune hypothèse d'indépendance.**
- **BC2** : si $\sum_n P(A_n) = \infty$ **et** les $A_n$ sont indépendants, alors $P(\limsup A_n) = 1$.

:::

Pour un $\liminf$, on passe au complémentaire : $P(\liminf A_n) = 1 - P(\limsup A_n^c)$ (exercice 2).

### Modes de convergence

La convergence presque sûre suit une trajectoire, c'est-à-dire la suite $X_n(\omega)$ pour une issue $\omega$ fixée. La convergence en probabilité regarde le poids des écarts à un instant $n$, pour une tolérance fixée. La convergence dans $L^p$ ($p\ge1$) mesure la taille moyenne des écarts à la puissance $p$. Enfin, la convergence en loi compare les distributions. Par exemple, si $X$ vaut $-1$ ou $1$ avec la même probabilité et $X_n=-X$, les lois coïncident à chaque rang alors que $|X_n-X|=2$ sur chaque issue.

| Convergence    | Définition                                                                                            |
| -------------- | ----------------------------------------------------------------------------------------------------- |
| Presque sûre   | $P\big(X_n \to X\big) = 1$                                                                            |
| En probabilité | $\forall \varepsilon > 0$, $P(\lvert X_n - X \rvert > \varepsilon) \to 0$                             |
| Dans $L^p$     | $\mathbb E\big[\lvert X_n - X \rvert^p\big] \to 0$                                                    |
| En loi         | $F_{X_n}(t) \to F_X(t)$ en tout point de continuité de $F_X$, ou $\varphi_{X_n} \to \varphi_X$ (Lévy) |

$$
\text{p.s.} \implies \text{proba} \implies \text{loi}
\qquad
L^p \implies \text{proba}
$$

Si la limite est **constante**, la convergence en loi entraîne la convergence en probabilité. Aucune autre implication n'est vraie en général. Outil classique : si $\sum_n P(\lvert X_n - X \rvert > \varepsilon) < \infty$ pour tout $\varepsilon$, BC1 donne la convergence p.s.

### Théorèmes limites

**i.i.d.** signifie « indépendantes et identiquement distribuées ». Si $X_k$ indique un 6 au $k$-ième lancer, sa moyenne $\bar X_n$ est la proportion de 6 en $n$ lancers. La loi forte dit que cette proportion tend vers $1/6$. Le théorème central limite décrit les fluctuations autour de $1/6$ après avoir multiplié l'écart par $\sqrt n$ et l'avoir divisé par l'écart-type $\sigma$.

- **Loi forte des grands nombres** : si les $X_n$ sont **i.i.d.** et $X_1 \in L^1$, alors $\bar X_n = \frac1n \sum_{k=1}^n X_k \to \mathbb E[X_1]$ p.s. Des variables de même loi peuvent se comporter autrement sans indépendance. Par exemple, si $X_n=X_1$ pour tout $n$, leur moyenne vaut toujours $X_1$.
- **Théorème central limite** : si les $X_n$ sont i.i.d., dans $L^2$ et de variance $\sigma^2 > 0$, alors $\sqrt n\, \dfrac{\bar X_n - \mu}{\sigma} \to \mathcal N(0, 1)$ en loi.

## Chapitre 6 : Vecteurs gaussiens

Un vecteur aléatoire rassemble plusieurs mesures sur une même issue, par exemple les lectures $X_1$ et $X_2$ de deux capteurs. Dans un modèle gaussien, chaque somme pondérée de ces lectures suit une loi normale. La matrice de covariance contient les variances sur sa diagonale et les covariances entre capteurs ailleurs.

### Définition

$X = (X_1, \dots, X_d)$ est un **vecteur gaussien** si **toute combinaison linéaire** $u^\top X = \sum_i u_i X_i$ suit une loi normale (les lois de Dirac comptent comme normales de variance nulle).

Sa loi est entièrement déterminée par sa moyenne $m = \mathbb E[X]$ et sa matrice de covariance $\Sigma = \big(\text{Cov}(X_i, X_j)\big)_{i,j}$, symétrique et positive : on note $X \sim \mathcal N_d(m, \Sigma)$, de fonction caractéristique $\varphi_X(u) = \exp\big(i u^\top m - \frac12 u^\top \Sigma u\big)$.

:::warning[Marginales gaussiennes ne suffisent pas]
Avec $X \sim \mathcal N(0,1)$ et $\varepsilon = \pm 1$ indépendant de $X$ (probabilité ½ chacun), $Y = \varepsilon X$ est aussi $\mathcal N(0,1)$, mais $X + Y$ vaut 0 avec probabilité ½ : ce n'est pas une gaussienne, donc $(X, Y)$ n'est pas un vecteur gaussien. Pourtant $\text{Cov}(X, Y) = 0$ sans que $X$ et $Y$ soient indépendants.
:::

### Propriétés

- **Transformation affine** : si $X \sim \mathcal N_d(m, \Sigma)$, alors $AX + b \sim \mathcal N(Am + b,\ A \Sigma A^\top)$. C'est la façon standard de montrer qu'un vecteur est gaussien : l'écrire $AX$.
- **Indépendance** : les composantes d'un **même** vecteur gaussien sont indépendantes **si et seulement si** leurs covariances sont nulles ($\Sigma$ diagonale). Plus généralement, deux sous-vecteurs $(U, V)$ d'un vecteur gaussien sont indépendants si et seulement si $\text{Cov}(U_i, V_j) = 0$ pour tous $i, j$.
- **Densité** : uniquement si $\det \Sigma > 0$ ; alors $f_X(x) = \dfrac{1}{(2\pi)^{d/2} \sqrt{\det \Sigma}} \exp\Big(-\frac12 (x - m)^\top \Sigma^{-1} (x - m)\Big)$.
- **$\Sigma$ singulière** ($\det \Sigma = 0$) : il existe $u \neq 0$ avec $u^\top \Sigma u = \text{Var}(u^\top X) = 0$, donc une combinaison linéaire des composantes est p.s. constante (exercices 3 et 12).

:::tip[Rédaction type]
« $(U, V) = AX$ est une transformation linéaire du vecteur gaussien $X$, donc $(U, V)$ est un vecteur gaussien. Ses composantes sont donc indépendantes si et seulement si leur covariance est nulle. Or $\text{Cov}(U, V) = \dots = 0$. »
:::

### Conditionnement gaussien

On cherche à prévoir une mesure $X$ à partir de mesures déjà observées. On choisit les coefficients de façon que l'erreur restante ait une covariance nulle avec chacune des mesures utilisées. Par exemple, si $Y$ et $\varepsilon$ sont deux normales centrées réduites indépendantes et $X=2Y+\varepsilon$, la prévision sachant $Y$ vaut $2Y$ et l'erreur $\varepsilon$ a une variance de 1. Les équations suivantes retrouvent le coefficient $2$ à partir de $\operatorname{Cov}(X,Y)=2$ et de $\operatorname{Var}(Y)=1$. Le chapitre 7 définit l'espérance conditionnelle en général.

Si $(X, Y_1, \dots, Y_k)$ est un vecteur gaussien centré, $\mathbb E[X \mid Y_1, \dots, Y_k]$ est une **combinaison linéaire** $\sum_j a_j Y_j$ des $Y_j$ (affine si le vecteur n'est pas centré). On trouve les $a_j$ par les **équations normales** :

$$
\text{Cov}\Big(X - \sum_j a_j Y_j,\ Y_i\Big) = 0 \quad \text{pour tout } i
$$

Le **résidu** $X - \mathbb E[X \mid Y]$ est alors gaussien, non corrélé aux $Y_i$ donc **indépendant** de $Y$, et sa variance vaut $\text{Var}(X) - \text{Var}\big(\mathbb E[X \mid Y]\big) = \text{Var}(X) - \text{Cov}\big(X, \sum_j a_j Y_j\big)$. Une variance résiduelle nulle signifie que $X$ est une combinaison linéaire exacte des $Y_j$.

## Chapitre 7 : Espérance conditionnelle

Reprenons le gain de 10 € sur un 6. Si l'annonce est « pair », le gain moyen vaut $10/3$ €. Si elle est « impair », il vaut 0 €. Avant d'entendre l'annonce, la moyenne conditionnelle est elle-même une variable aléatoire. La moyenne de ses deux valeurs, pondérées par la probabilité de chaque annonce, vaut $\tfrac12\cdot\tfrac{10}{3}+\tfrac12\cdot 0=\tfrac{10}{6}$, celle du gain initial.

Dans la définition, la mesurabilité exige que la prévision soit calculable à partir de l'information $\mathcal G$. La troisième condition impose que la prévision ait la même moyenne que le gain initial sur chaque événement observable de probabilité positive.

### Définition

Soit $Y \in L^1$ et $\mathcal G \subset \mathcal T$ une sous-tribu. L'**espérance conditionnelle** $\mathbb E[Y \mid \mathcal G]$ est l'unique (à égalité p.s. près) variable aléatoire $Z$ telle que :

1. $Z$ est **$\mathcal G$-mesurable** ;
2. $Z \in L^1$ ;
3. pour tout $G \in \mathcal G$, $\mathbb E[\mathbb{1}_G Y] = \mathbb E[\mathbb{1}_G Z]$.

C'est une **variable aléatoire**, pas un nombre : la meilleure approximation de $Y$ connaissant l'information $\mathcal G$. On note $\mathbb E[Y \mid X] = \mathbb E[Y \mid \sigma(X)]$, qui s'écrit $h(X)$ pour une fonction borélienne $h$.

Si $Y \in L^2$, $\mathbb E[Y \mid \mathcal G]$ est la **projection orthogonale** de $Y$ sur $L^2(\mathcal G)$ : elle minimise $\mathbb E\big[(Y - Z)^2\big]$ parmi les $Z$ $\mathcal G$-mesurables de carré intégrable.

:::info[Exemple : tribu engendrée par une partition]
Si $\mathcal G = \sigma(B_1, \dots, B_n)$ avec $(B_i)$ une partition de $\Omega$ et $P(B_i) > 0$, alors $\mathbb E[Y \mid \mathcal G] = \sum_i \dfrac{\mathbb E[Y \mathbb{1}_{B_i}]}{P(B_i)} \mathbb{1}_{B_i}$ : sur chaque $B_i$, c'est la moyenne de $Y$ sur $B_i$. Pour un dé et $\mathcal G$ engendrée par $\{1, 3\}, \{2, 4\}, \{5\}, \{6\}$, on obtient 2 sur $\{1, 3\}$, 3 sur $\{2, 4\}$, 5 sur $\{5\}$ et 6 sur $\{6\}$.
:::

### Propriétés

| Propriété           | Énoncé                                                                                                                                                                                                    |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Linéarité           | $\mathbb E[aX + Y \mid \mathcal G] = a\, \mathbb E[X \mid \mathcal G] + \mathbb E[Y \mid \mathcal G]$                                                                                                     |
| Positivité          | $Y \ge 0 \implies \mathbb E[Y \mid \mathcal G] \ge 0$ p.s.                                                                                                                                                |
| Espérance totale    | $\mathbb E\big[\mathbb E[Y \mid \mathcal G]\big] = \mathbb E[Y]$                                                                                                                                          |
| Information connue  | $Y$ $\mathcal G$-mesurable $\implies \mathbb E[Y \mid \mathcal G] = Y$                                                                                                                                    |
| Facteur connu       | $X$ $\mathcal G$-mesurable (et $XY$ intégrable) $\implies \mathbb E[XY \mid \mathcal G] = X\, \mathbb E[Y \mid \mathcal G]$ (exercice 14)                                                                 |
| Indépendance        | $Y \perp\!\!\!\perp \mathcal G \implies \mathbb E[Y \mid \mathcal G] = \mathbb E[Y]$                                                                                                                      |
| Tour (emboîtement)  | $\mathcal H \subset \mathcal G \implies \mathbb E\big[\mathbb E[Y \mid \mathcal G] \mid \mathcal H\big] = \mathbb E\big[\mathbb E[Y \mid \mathcal H] \mid \mathcal G\big] = \mathbb E[Y \mid \mathcal H]$ |
| Jensen conditionnel | $\phi$ convexe et $\phi(Y)$ intégrable $\implies \phi\big(\mathbb E[Y \mid \mathcal G]\big) \le \mathbb E[\phi(Y) \mid \mathcal G]$                                                                       |

Propriété de la tour : c'est toujours la **plus petite** tribu qui l'emporte.

## Chapitre 8 : Changement de probabilité

Changer de probabilité revient à garder les mêmes issues et événements tout en modifiant leurs poids. Par exemple, si la hausse $U$ a un poids de $3/4$ et la baisse $D$ un poids de $1/4$, on obtient des poids égaux en multipliant le premier par $2/3$ et le second par 2. Ces multiplicateurs sont les valeurs de la densité de Radon–Nikodym.

Motivation (finance) : la probabilité « monde réel » et la probabilité « risque neutre » utilisée pour les prix coexistent ; on veut passer de l'une à l'autre sans changer les événements impossibles ou certains.

- $Q$ est **absolument continue** par rapport à $P$ ($Q \ll P$) si $P(A) = 0 \implies Q(A) = 0$.
- $P$ et $Q$ sont **équivalentes** ($P \sim Q$) si $P \ll Q$ et $Q \ll P$ : mêmes événements négligeables et mêmes événements certains.
- $P$ et $Q$ sont **étrangères** s'il existe $N$ avec $P(N) = 0$ et $Q(N^c) = 0$ (exemple : la mesure de Lebesgue et $\delta_0$).

:::note[Théorème de Radon–Nikodym]
$Q \ll P$ si et seulement s'il existe $f \ge 0$, $f \in L^1(P)$, unique p.s., telle que $Q(A) = \int_A f\, dP$ pour tout $A$. On note $f = \dfrac{dQ}{dP}$ (densité de Radon–Nikodym). En discret, $f(\omega)=Q(\{\omega\})/P(\{\omega\})$ sur les issues où $P(\{\omega\})>0$.
:::

Exemple : sur $\Omega = \{U, D\}$ avec $P(U) = p$, passer à la probabilité « équitable » $Q(U) = Q(D) = \frac12$ revient à pondérer par $f(U) = \frac{1}{2p}$ et $f(D) = \frac{1}{2(1-p)}$ ; $P$ et $Q$ sont équivalentes car $0 < p < 1$.

**Formule de Bayes** : si $L \ge 0$, $\mathbb E_P[L] = 1$ et $Q = L \cdot P$, alors, pour $X\in L^1(Q)$,

$$
\mathbb E_Q[X \mid \mathcal G] = \frac{\mathbb E_P[XL \mid \mathcal G]}{\mathbb E_P[L \mid \mathcal G]} \quad Q\text{-p.s.}
$$

Le dénominateur renormalise les nouveaux poids après conditionnement. On peut fixer le quotient à 0 là où ce dénominateur s'annule, car cet événement a une probabilité nulle sous $Q$.

## Chapitre 9 : Martingales et temps d'arrêt

### Processus et filtrations

Un **processus** $(X_n)_{n \ge 0}$ est une suite de variables aléatoires ; il est **adapté** à la filtration $(\mathcal F_n)$ si chaque $X_n$ est $\mathcal F_n$-mesurable. Deux processus sont indépendants si tous leurs vecteurs finis-dimensionnels le sont.

### Martingales

On part de 0 €. À chaque lancer d'une pièce équilibrée, on gagne 1 € pour pile et on perd 1 € pour face. Après $n$ lancers, le solde $S_n$ est connu. En utilisant l'historique $\mathcal F_n$ des lancers, la prévision du solde au lancer suivant vaut $\tfrac12(S_n+1)+\tfrac12(S_n-1)=S_n$. Cette suite de soldes, appelée **marche aléatoire simple symétrique**, est un exemple de martingale.

:::note[Définition]
$(M_n)$ est une **martingale** pour la filtration $(\mathcal F_n)$ si :

1. $(M_n)$ est **adaptée** : $M_n$ est $\mathcal F_n$-mesurable ;
2. $(M_n)$ est **intégrable** : $\mathbb E\lvert M_n \rvert < \infty$ pour tout $n$ ;
3. $\mathbb E[M_{n+1} \mid \mathcal F_n] = M_n$ p.s. pour tout $n$.

Avec $\le$ : **sur-martingale** (décroissante en moyenne) ; avec $\ge$ : **sous-martingale** (croissante en moyenne).
:::

- Une martingale est constante en moyenne : $\mathbb E[M_n] = \mathbb E[M_0]$. Par la tour, $\mathbb E[M_m \mid \mathcal F_n] = M_n$ pour tout $m \ge n$.
- La définition dépend de la filtration et de la probabilité. Une martingale pour $(\mathcal F_n)$ est une martingale pour sa filtration naturelle $\mathcal F^M$ (tour, car $\mathcal F^M_n \subset \mathcal F_n$) ; la réciproque est fausse en général.
- Oublier l'intégrabilité est le piège classique.

| Exemple                                                           | Pourquoi                                                            |
| ----------------------------------------------------------------- | ------------------------------------------------------------------- |
| $S_n = \sum_{k \le n} \xi_k$, $\xi_k$ i.i.d. centrées             | $\mathbb E[S_{n+1} \mid \mathcal F_n] = S_n + \mathbb E[\xi_{n+1}]$ |
| $S_n^2 - n$ pour la marche simple symétrique                      | $\mathbb E[(S_n + \xi)^2] = S_n^2 + 1$ sachant $\mathcal F_n$       |
| $M_n = \prod_{k \le n} X_k$, $X_k$ i.i.d. positives d'espérance 1 | facteur connu $M_n$, puis indépendance (exercice 13)                |
| $\mathbb E[Y \mid \mathcal F_n]$ pour $Y \in L^1$ fixée           | propriété de la tour                                                |
| $N_n - \lambda n$, $N$ processus de Poisson                       | accroissements indépendants d'espérance $\lambda$                   |

### Temps d'arrêt

« Arrêter dès que le solde atteint 3 € » donne un temps d'arrêt. À chaque lancer, on sait si le seuil a déjà été atteint. La notation $T\wedge n=\min(T,n)$ permet de lire le solde courant tant que le seuil n'a pas été atteint et de garder le solde atteint après l'arrêt.

$T : \Omega \to \mathbb N \cup \{+\infty\}$ est un **temps d'arrêt** si $\{T \le n\} \in \mathcal F_n$ pour tout $n$, ce qui équivaut en temps discret à $\{T = n\} \in \mathcal F_n$ : on sait à l'instant $n$ si l'on s'est arrêté.

- Un **premier temps d'atteinte** $T_A = \inf\{n : X_n \in A\}$ (avec $\inf \varnothing = +\infty$) est un temps d'arrêt : $\{T_A \le n\} = \bigcup_{k \le n} \{X_k \in A\} \in \mathcal F_n$.
- Un **dernier** temps de passage n'est généralement pas un temps d'arrêt. Être à 0 à l'instant $n$ ne permet pas de savoir si la marche reviendra à 0 plus tard.
- Le **processus arrêté** est $M^T_n = M_{T \wedge n}$.

### Théorème d'arrêt de Doob

- Si $(M_n)$ est une martingale et $T$ un temps d'arrêt, $(M_{T \wedge n})$ est une martingale, donc $\mathbb E[M_{T \wedge n}] = \mathbb E[M_0]$ **pour tout $n$, toujours**.
- Si $T$ est **borné**, $\mathbb E[M_T] = \mathbb E[M_0]$.
- Pour un temps non borné, une condition suffisante pour passer à la limite est **la finitude p.s. de $T$ et une domination** ($\lvert M_{T \wedge n} \rvert \le Z$ intégrable), puis le TCD.

:::warning[Contre-exemple]
Dans l'exercice 13, $T < \infty$ p.s. mais $M_T = 0$, alors que $\mathbb E[M_0] = 1$ : sans domination, $\mathbb E[M_T] = \mathbb E[M_0]$ peut être faux.
:::

Chaîne de rédaction (exercice 9) : martingale, puis $T$ temps d'arrêt, puis $\mathbb E[M_{T \wedge n}] = \mathbb E[M_0]$, puis $T < \infty$ p.s., puis domination de $M_{T \wedge n}$, puis TCD pour obtenir $\mathbb E[M_T] = \mathbb E[M_0]$.

**Inégalités de Doob** : pour une martingale de carré intégrable et $M^*_n = \sup_{k \le n} \lvert M_k \rvert$, $P(M^*_n \ge \lambda) \le \dfrac{\mathbb E[M_n^2]}{\lambda^2}$ et $\mathbb E\big[(M^*_n)^2\big] \le 4\, \mathbb E[M_n^2]$.

## Chapitre 10 : Processus de Poisson

On compte les appels reçus par un standard depuis son ouverture. $N_t$ est le nombre reçu jusqu'à l'instant $t$, et $N_{s+t}-N_s$ compte les appels dans $]s,s+t]$. Dans ce modèle, les comptages sur des intervalles disjoints sont indépendants et leur loi dépend de la durée. Pour $\lambda=3$ appels par heure, on attend en moyenne 6 appels en 2 heures et la probabilité de n'en recevoir aucun sur ces 2 heures vaut $e^{-6}$.

Un **processus de comptage** associé à des instants d'arrivée $0 < T_1 < T_2 < \dots$ est $N_t = \sum_{j \ge 1} \mathbb{1}_{\{T_j \le t\}}$, le nombre d'arrivées jusqu'à $t$, instant $t$ inclus. En posant $T_0=0$, on a $\{N_t \ge n\} = \{T_n \le t\}$ et $\{N_t = n\} = \{T_n \le t < T_{n+1}\}$.

:::note[Processus de Poisson d'intensité $\lambda > 0$]
Processus de comptage tel que :

1. $N_0 = 0$ ;
2. **accroissements indépendants** : pour $t_1 < \dots < t_n$, $N_{t_1}, N_{t_2} - N_{t_1}, \dots, N_{t_n} - N_{t_{n-1}}$ sont indépendants ;
3. **accroissements stationnaires** : $N_{t+s} - N_s$ a la même loi que $N_t$ ;
4. $N_t \sim \mathcal P(\lambda t)$.

:::

- Les temps inter-arrivées $\tau_n = T_n - T_{n-1}$ sont i.i.d. de loi $\mathcal E(\lambda)$.
- $N_t - \lambda t$ est une martingale pour la filtration naturelle $\mathcal F_t = \sigma(N_s, s \le t)$ (voir le corrigé en annexe).
- Applications : files d'attente, appels à un central, modélisation du risque et des blockchains.

## Chapitre 11 : Exercices des CMo corrigés

Les numéros suivent la fiche des CMo. Chaque corrigé se déplie sous son énoncé.

### Martingales et espérance conditionnelle

#### Exercice 13 – Martingale produit {#exercice-13}

Les $X_k$ sont indépendantes et valent 0 ou 2 avec probabilité ½. On pose $M_0 = 1$, $M_n = \prod_{k=1}^n X_k$ et $T = \inf\{n \ge 1 : X_n = 0\}$. Comparer les filtrations $\mathcal F^X$ et $\mathcal F^M$, montrer que $(M_n)$ est une martingale, que $T$ est un temps d'arrêt, et trouver $P(T = p)$.

<details>
<summary>Corrigé</summary>

- **Filtrations** : $M_n$ est une fonction de $X_1, \dots, X_n$, donc $\mathcal F^M_n \subset \mathcal F^X_n$. Dès $n \ge 2$, l'inclusion est stricte : si $X_1 = 0$, alors $M_2 = 0$ quelle que soit la valeur de $X_2$, donc l'événement $\{X_2 = 0\}$ n'est pas dans $\sigma(M_1, M_2)$. Après le premier zéro, le produit ne révèle plus les $X_k$.
- **Martingale pour $\mathcal F^X$** : $M_n$ est $\mathcal F^X_n$-mesurable ; $M_n \ge 0$ et $\mathbb E[M_n] = \prod_k \mathbb E[X_k] = 1$, donc $M_n \in L^1$ ; enfin $M_{n+1} = M_n X_{n+1}$ avec $M_n$ connu et $X_{n+1}$ indépendant de $\mathcal F^X_n$ :

$$
\mathbb E[M_{n+1} \mid \mathcal F^X_n] = M_n\, \mathbb E[X_{n+1}] = M_n
$$

- **Martingale pour $\mathcal F^M$** : par la tour, puisque $\mathcal F^M_n \subset \mathcal F^X_n$, $\mathbb E[M_{n+1} \mid \mathcal F^M_n] = \mathbb E\big[\mathbb E[M_{n+1} \mid \mathcal F^X_n] \mid \mathcal F^M_n\big] = \mathbb E[M_n \mid \mathcal F^M_n] = M_n$.
- **Temps d'arrêt** : $\{T = n\} = \{X_1 = 2, \dots, X_{n-1} = 2, X_n = 0\} \in \mathcal F^X_n$.
- **Loi de $T$** : par indépendance, $P(T = p) = (1/2)^{p-1} \cdot \frac12 = (1/2)^p$, donc $T \sim \mathcal G(1/2)$ et $P(T < \infty) = \sum_{p \ge 1} 2^{-p} = 1$.
- **Arrêt** : $M_T = 0$ (car $X_T = 0$), donc $\mathbb E[M_T] = 0 \neq 1 = \mathbb E[M_0]$. Doob ne s'applique pas : $T$ n'est pas borné et $M_{T \wedge n} = 2^n$ sur $\{T > n\}$ n'est pas dominé.

</details>

#### Exercice 14 – Facteur connu {#exercice-14}

Pour $X$ $\mathcal G$-mesurable (avec $XY$ et $X\, \mathbb E[Y \mid \mathcal G]$ intégrables), montrer que $\mathbb E[XY \mid \mathcal G] = X\, \mathbb E[Y \mid \mathcal G]$.

<details>
<summary>Corrigé</summary>

On vérifie la caractérisation : $X\, \mathbb E[Y \mid \mathcal G]$ est $\mathcal G$-mesurable (produit de deux variables $\mathcal G$-mesurables), intégrable par hypothèse, et il reste à montrer $\mathbb E[\mathbb{1}_A XY] = \mathbb E\big[\mathbb{1}_A X\, \mathbb E[Y \mid \mathcal G]\big]$ pour tout $A \in \mathcal G$. On procède en quatre étapes :

1. **Indicatrice** $X = \mathbb{1}_B$, $B \in \mathcal G$ : $A \cap B \in \mathcal G$, donc par définition $\mathbb E[\mathbb{1}_{A \cap B} Y] = \mathbb E\big[\mathbb{1}_{A \cap B}\, \mathbb E[Y \mid \mathcal G]\big]$.
2. **Étagée** $X = \sum_i a_i \mathbb{1}_{B_i}$ : par linéarité.
3. **Positive** ($X \ge 0$, et d'abord $Y \ge 0$) : il existe des étagées $0 \le X_n \uparrow X$ ; on applique l'étape 2 à $X_n$ puis **Beppo Levi** des deux côtés ($\mathbb E[Y \mid \mathcal G] \ge 0$ par positivité).
4. **Cas général** : $X = X^+ - X^-$ et $Y = Y^+ - Y^-$, puis linéarité.

</details>

#### Exercice 9 – Marche entre deux barrières {#exercice-9}

$(S_n)$ marche aléatoire simple symétrique, $S_0 = 0$, $a, b$ entiers positifs, $T = \inf\{n \ge 0 : S_n \in \{-a, b\}\}$ et $Y_n = \dfrac{\cos\big(\lambda(S_n - \frac{b-a}{2})\big)}{(\cos \lambda)^n}$. Montrer que $(Y_n)$ est une martingale si $\cos \lambda \neq 0$, que $T$ est un temps d'arrêt, puis calculer $\mathbb E\big[(\cos\lambda)^{-T}\big]$ pour $0 < \lambda < \frac{\pi}{a+b}$.

<details>
<summary>Corrigé</summary>

Notons $c = \frac{b-a}{2}$.

1. **Martingale** : $Y_n$ est une fonction de $S_n$, donc adaptée ; $\lvert Y_n \rvert \le \lvert \cos \lambda \rvert^{-n}$, donc intégrable. Le pas $\xi_{n+1} = \pm 1$ est indépendant de $\mathcal F_n$ ; avec $\cos(u + \lambda) + \cos(u - \lambda) = 2 \cos u \cos \lambda$ :

$$
\mathbb E[Y_{n+1} \mid \mathcal F_n] = \frac{\cos\big(\lambda(S_n - c) + \lambda\big) + \cos\big(\lambda(S_n - c) - \lambda\big)}{2 (\cos \lambda)^{n+1}} = \frac{\cos\big(\lambda(S_n - c)\big)}{(\cos\lambda)^n} = Y_n
$$

1. **Temps d'arrêt** : $\{T \le n\} = \bigcup_{k \le n} \{S_k \in \{-a, b\}\} \in \mathcal F_n$ (premier temps d'atteinte).
2. **$T$ fini p.s.** : découpons le temps en blocs de $a + b$ pas. Si les $a + b$ pas d'un bloc valent tous $+1$, la marche sort forcément de $]-a, b[$. Les blocs sont indépendants, donc $P(T > k(a+b)) \le \big(1 - 2^{-(a+b)}\big)^k \to 0$.
3. **Encadrement** : pour $n \le T$, $S_n \in [-a, b]$, donc $\lvert \lambda(S_n - c) \rvert \le \lambda \frac{a+b}{2} < \frac\pi2$ et $\cos\big(\lambda(S_{T \wedge n} - c)\big) \ge \cos\big(\lambda \frac{a+b}{2}\big) > 0$. Comme $(Y_{T \wedge n})$ est une martingale :

$$
\cos\Big(\lambda \frac{a+b}{2}\Big)\, \mathbb E\big[(\cos\lambda)^{-(T \wedge n)}\big] \le \mathbb E[Y_{T \wedge n}] = Y_0 = \cos(\lambda c)
$$

Par convergence monotone ($0 < \cos\lambda < 1$), $\mathbb E[(\cos\lambda)^{-T}] < \infty$.

1. **Passage à la limite** : $\lvert Y_{T \wedge n} \rvert \le (\cos\lambda)^{-T}$, intégrable ; $Y_{T \wedge n} \to Y_T$ car $T < \infty$ p.s. Le TCD donne $\mathbb E[Y_T] = Y_0$.
2. **Valeur de $Y_T$** : $S_T - c$ vaut $-\frac{a+b}{2}$ ou $\frac{a+b}{2}$, et le cosinus est pair, donc $Y_T = \cos\big(\lambda\frac{a+b}{2}\big) (\cos\lambda)^{-T}$ et

$$
\mathbb E\big[(\cos\lambda)^{-T}\big] = \frac{\cos\big(\lambda \frac{b-a}{2}\big)}{\cos\big(\lambda \frac{a+b}{2}\big)}
$$

</details>

### Borel–Cantelli et convergences

#### Exercice 11 – Minimum d'uniformes et Borel–Cantelli {#exercice-11}

Pour des $X_k$ i.i.d. uniformes sur $[0, 1]$, trouver la fonction de répartition de $T_n = n \min(X_1, \dots, X_n)$ et sa limite en loi. Pour des $Y_n$ i.i.d. de loi $\mathcal E(1)$, calculer $P(\limsup \{Y_n \ge \pi\})$.

<details>
<summary>Corrigé</summary>

- Pour $0 \le t \le n$ : $\{T_n > t\} = \bigcap_{k=1}^n \{X_k > t/n\}$, donc par indépendance $P(T_n > t) = (1 - t/n)^n$ et $F_{T_n}(t)=1-(1-t/n)^n$. Pour $t<0$, la fonction vaut 0 puisque $T_n\ge0$. Pour $t>n$, elle vaut 1 puisque $T_n\le n$.
- $(1 - t/n)^n = e^{n \ln(1 - t/n)} \to e^{-t}$, donc $F_{T_n}(t) \to 1 - e^{-t}$ pour tout $t \ge 0$ : $T_n \to \mathcal E(1)$ en loi.
- $P(Y_n \ge \pi) = e^{-\pi}$, donc $\sum_n P(Y_n \ge \pi) = \infty$ ; les événements sont indépendants, donc par **BC2** $P(\limsup\{Y_n \ge \pi\}) = 1$.

</details>

#### Exercice 2 – Exponentielles et événements répétés {#exercice-2}

$X_n \sim \mathcal E(1)$. Fonction de répartition et espérance ; étudier $X_n / n$, $\mathbb E[X_n / n^2]$, la moyenne $\bar X_n$ avec puis sans indépendance, et $P(\liminf\{X_n < 2 \ln n\})$.

<details>
<summary>Corrigé</summary>

- $F(x)=0$ pour $x<0$ et $F(x)=1-e^{-x}$ pour $x\ge0$. $\mathbb E[X_n] = \int_0^\infty x e^{-x}\, dx = 1$ (transfert).
- $P(X_n / n > \varepsilon) = e^{-n\varepsilon}$ est sommable, donc par **BC1** (sans indépendance) $X_n / n \to 0$ p.s. ; et $\mathbb E[X_n / n^2] = 1/n^2 \to 0$.
- **Moyenne** : si les $X_n$ sont i.i.d. ($L^1$), la LFGN donne $\bar X_n \to 1$ p.s. Sans indépendance c'est faux : avec $X_n = X_1$ pour tout $n$, $\bar X_n = X_1$ n'est pas constante.
- **$\liminf$** : le complémentaire est $\limsup\{X_n \ge 2 \ln n\}$, et $P(X_n \ge 2 \ln n) = e^{-2 \ln n} = 1/n^2$ est sommable. BC1 donne $P(\limsup) = 0$, donc $P(\liminf\{X_n < 2 \ln n\}) = 1$.

</details>

### Vecteurs gaussiens

#### Exercice 12 – Variance résiduelle {#exercice-12}

$X$ gaussien centré de covariance $\Sigma = \begin{pmatrix} 1 & 1 & 1 \\ 1 & 2 & 3 \\ 1 & 3 & 5 \end{pmatrix}$. Trouver les $\alpha$ pour lesquels $X_1 + \alpha X_2$ et $X_1 - \alpha X_2$ sont indépendantes, calculer $\mathbb E[X_3 \mid X_1, X_2]$ et la variance du résidu, puis interpréter.

<details>
<summary>Corrigé</summary>

- $(X_1 + \alpha X_2, X_1 - \alpha X_2)$ est une transformation linéaire de $X$, donc gaussien : indépendance $\iff$ covariance nulle. $\text{Cov} = \text{Var}(X_1) - \alpha^2 \text{Var}(X_2) = 1 - 2\alpha^2$ (les termes croisés s'annulent), d'où $\alpha = \pm \frac{1}{\sqrt 2}$.
- $\mathbb E[X_3 \mid X_1, X_2] = aX_1 + bX_2$ avec les équations normales :
  - $\text{Cov}(X_3 - aX_1 - bX_2, X_1) = 1 - a - b = 0$ ;
  - $\text{Cov}(X_3 - aX_1 - bX_2, X_2) = 3 - a - 2b = 0$ ;
  - d'où $b = 2$, $a = -1$ : $\mathbb E[X_3 \mid X_1, X_2] = -X_1 + 2X_2$.
- Variance du résidu : $\text{Var}(X_3) - \text{Cov}(X_3, -X_1 + 2X_2) = 5 - (-1 + 6) = 0$.
- Interprétation : $X_1 - 2X_2 + X_3 = 0$ p.s., $X_3$ est une fonction linéaire exacte de $X_1$ et $X_2$, et $\Sigma$ est singulière ($\det \Sigma = 0$) : $X$ n'a pas de densité.

</details>

#### Exercice 3 – Projection gaussienne {#exercice-3}

$X$ gaussien centré de covariance $\Sigma = \begin{pmatrix} 2 & 2 & -2 \\ 2 & 5 & 1 \\ -2 & 1 & 5 \end{pmatrix}$. Trouver $a$ tel que $X_1$ et $Y = X_2 - aX_1$ soient indépendants, la loi de $Y$, puis déterminer la loi de $Z=X_1-\mathbb E[X_1\mid X_2,X_3]$ et la matrice de covariance de $(X_1,Y,Z)$.

<details>
<summary>Corrigé</summary>

- $(X_1, Y)$ est gaussien (transformation linéaire) ; $\text{Cov}(X_1, Y) = 2 - 2a = 0$ donne $a = 1$. $Y = X_2 - X_1$ a pour variance $5 + 2 - 2 \cdot 2 = 3$ : $Y \sim \mathcal N(0, 3)$.
- $\mathbb E[X_1 \mid X_2, X_3] = \alpha X_2 + \beta X_3$ :
  - $\text{Cov}(X_1 - \alpha X_2 - \beta X_3, X_2) = 2 - 5\alpha - \beta = 0$ ;
  - $\text{Cov}(X_1 - \alpha X_2 - \beta X_3, X_3) = -2 - \alpha - 5\beta = 0$ ;
  - d'où $\alpha = \frac12$, $\beta = -\frac12$ : $\mathbb E[X_1 \mid X_2, X_3] = \frac{X_2 - X_3}{2}$.
- $(X_1, Y, Z)$ est gaussien (transformation linéaire de $X$). $\text{Var}(Z) = \text{Var}(X_1) - \text{Cov}\big(X_1, \frac{X_2 - X_3}{2}\big) = 2 - \frac{2 + 2}{2} = 0$, donc $Z=0$ p.s. et $Z\sim\delta_0$. Toutes ses covariances sont nulles. Comme $\operatorname{Cov}(X_1,Y)=0$ et que les deux variances sont $2$ et $3$, la matrice de covariance de $(X_1,Y,Z)$ est $\operatorname{diag}(2,3,0)$.

</details>

#### Exercice 10 – Indépendance gaussienne {#exercice-10}

$X \sim \mathcal N(0, I_3)$, $N = X_1 - X_2 + X_3$ et $Y = (X_1 + X_2,\ X_2 + X_3,\ X_1 - X_3)$. Loi de $N$ ; montrer que $N$ est indépendant de $Y$.

<details>
<summary>Corrigé</summary>

- $N$ est une combinaison linéaire du vecteur gaussien $X$, donc gaussienne, centrée, de variance $1 + 1 + 1 = 3$ (composantes indépendantes) : $N \sim \mathcal N(0, 3)$.
- $(N, Y) = AX$ est un vecteur gaussien, donc $N \perp\!\!\!\perp Y$ si et seulement si $N$ est non corrélé à chaque $Y_i$ :
  - $\text{Cov}(N, X_1 + X_2) = 1 - 1 = 0$ ;
  - $\text{Cov}(N, X_2 + X_3) = -1 + 1 = 0$ ;
  - $\text{Cov}(N, X_1 - X_3) = 1 - 1 = 0$.

</details>

### Fonctions caractéristiques

#### Exercice 8 – Fonctions caractéristiques {#exercice-8}

Fonction caractéristique d'une loi de Poisson $\mathcal P(\lambda)$, puis de la loi de Laplace de densité $\frac\lambda2 e^{-\lambda \lvert x \rvert}$.

<details>
<summary>Corrigé</summary>

- Poisson, par transfert et série exponentielle :

$$
\varphi(t) = \sum_{k \ge 0} e^{itk} e^{-\lambda} \frac{\lambda^k}{k!} = e^{-\lambda} \sum_{k \ge 0} \frac{(\lambda e^{it})^k}{k!} = \exp\big(\lambda(e^{it} - 1)\big)
$$

- Laplace, en coupant $\mathbb R$ en deux demi-axes (intégrales convergentes car $\lambda > 0$) :

$$
\varphi(t) = \frac\lambda2 \left( \int_0^{+\infty} e^{(it - \lambda)x}\, dx + \int_{-\infty}^0 e^{(it + \lambda)x}\, dx \right) = \frac\lambda2 \left( \frac{1}{\lambda - it} + \frac{1}{\lambda + it} \right) = \frac{\lambda^2}{\lambda^2 + t^2}
$$

</details>

### Tribus et théorie de la mesure

#### Exercice 1 – Tribus engendrées {#exercice-1}

Montrer qu'une intersection de tribus est une tribu ; contre-exemples pour l'union de deux tribus et pour les rectangles $A \times B$ ; construire $\sigma(\mathcal C)$ et comparer $\sigma(\mathcal C_1 \cap \mathcal C_2)$ et $\sigma(\mathcal C_1) \cap \sigma(\mathcal C_2)$.

<details>
<summary>Corrigé</summary>

- **Intersection** $\mathcal T = \bigcap_i \mathcal T_i$ : $\Omega$ est dans chaque $\mathcal T_i$ ; si $A \in \mathcal T$, $A^c$ est dans chaque $\mathcal T_i$ ; une union dénombrable d'éléments de $\mathcal T$ est dans chaque $\mathcal T_i$.
- **Union**, sur $\Omega = \{1, 2, 3\}$ : $\mathcal T_1 = \{\varnothing, \{1\}, \{2, 3\}, \Omega\}$ et $\mathcal T_2 = \{\varnothing, \{2\}, \{1, 3\}, \Omega\}$. $\mathcal T_1 \cup \mathcal T_2$ contient $\{1\}$ et $\{2\}$ mais pas $\{1, 2\}$ : pas stable par union.
- **Rectangles**, sur $\{1, 2\}^2$ avec $\mathcal P(\{1, 2\})$ : le complémentaire de $\{1\} \times \{1\}$ est $\{(1,2), (2,1), (2,2)\}$, qui n'est pas un rectangle.
- **$\sigma(\mathcal C)$** : intersection de toutes les tribus contenant $\mathcal C$ ; c'est une tribu (premier point) et la plus petite.
- **Comparaison** : $\mathcal C_1 \cap \mathcal C_2 \subset \mathcal C_i$ donne $\sigma(\mathcal C_1 \cap \mathcal C_2) \subset \sigma(\mathcal C_1) \cap \sigma(\mathcal C_2)$. L'inclusion est stricte en général : sur $\{1, 2, 3\}$, $\mathcal C_1 = \{\{1\}\}$ et $\mathcal C_2 = \{\{2, 3\}\}$ ont une intersection vide, donc $\sigma(\mathcal C_1 \cap \mathcal C_2) = \{\varnothing, \Omega\}$, alors que $\sigma(\mathcal C_1) = \sigma(\mathcal C_2) = \{\varnothing, \{1\}, \{2, 3\}, \Omega\}$.

</details>

#### Exercice 6 – Mesure géométrique {#exercice-6}

$\nu$ définie par les poids $p(1-p)^{k-1}$ sur $\mathbb N^*$ ($0 < p < 1$). Vérifier que c'est une probabilité, écrire $\int g\, d\nu$, puis trouver les limites de $\int g_n\, d\nu$ pour $g_n(k) = k/n$ et $g_n(k) = (1 + k/n)^{n/k}$.

<details>
<summary>Corrigé</summary>

- $\sum_{k \ge 1} p(1-p)^{k-1} = \frac{p}{1 - (1-p)} = 1$ ; $\int g\, d\nu = \sum_{k \ge 1} g(k)\, p(1-p)^{k-1}$.
- $g_n(k) = k/n \to 0$ pour tout $k$, et $0 \le g_n(k) \le k$ avec $\int k\, d\nu(k) = 1/p < \infty$ : majorant **indépendant de $n$** et intégrable, donc le TCD donne $\int g_n\, d\nu \to 0$.
- $g_n(k) = (1 + k/n)^{n/k} \to e$ pour tout $k$ (car $(1 + u)^{1/u} \to e$ quand $u \to 0$), et $0 \le g_n(k) \le e$ (car $\ln(1+u) \le u$) ; la constante $e$ est $\nu$-intégrable, donc $\int g_n\, d\nu \to e$.

</details>

#### Exercice 7 – Loi mixte {#exercice-7}

$X$ de loi $\frac12 \mathcal E(\alpha) + \frac12 \delta_2$. Masse totale, $\mathbb E[X]$, $\mathbb E[X^2]$ et $F_X$.

<details>
<summary>Corrigé</summary>

- Masse : $\frac12 \cdot 1 + \frac12 \cdot 1 = 1$.
- Transfert en séparant les deux parties : $\mathbb E[X] = \frac12 \cdot \frac1\alpha + \frac12 \cdot 2 = \frac{1}{2\alpha} + 1$ et $\mathbb E[X^2] = \frac12 \cdot \frac{2}{\alpha^2} + \frac12 \cdot 4 = \frac{1}{\alpha^2} + 2$.
- $F_X(t) = 0$ pour $t < 0$ ; $\frac12 (1 - e^{-\alpha t})$ pour $0 \le t < 2$ ; $\frac12 (1 - e^{-\alpha t}) + \frac12$ pour $t \ge 2$ (le $\le$ inclut l'atome). Saut de ½ en $t = 2$.

</details>

#### Exercice 5 – Intégration contre des Dirac {#exercice-5}

Sur un ensemble dénombrable, exprimer $\int f\, d\mu$ pour $\mu = \sum_n p_n \delta_{x_n}$ ; pour $\mu = (1-p)\delta_0 + p\delta_1$, vérifier que c'est une probabilité et calculer $\int x\, d\mu$ et $\int \cos\frac{\pi x}{4}\, d\mu$.

<details>
<summary>Corrigé</summary>

- $\int f\, d\mu = \sum_n p_n f(x_n)$ : vrai pour une indicatrice ($\mu(A) = \sum_n p_n \mathbb{1}_A(x_n)$), puis par linéarité pour une étagée, puis par Beppo Levi pour $f \ge 0$.
- Bernoulli : $\mu(\{0, 1\}) = 1 - p + p = 1$. $\int x\, d\mu = p$ et $\int \cos\frac{\pi x}{4}\, d\mu = (1 - p) \cos 0 + p \cos\frac\pi4 = 1 - p + p\frac{\sqrt2}{2}$.

</details>

#### Exercice 4 – Troncature mesurable {#exercice-4}

$f$ mesurable, $A > 0$ : montrer que la troncature $f_A$ (égale à $-A$ si $f < -A$, à $f$ si $\lvert f \rvert \le A$, à $A$ si $f > A$) est mesurable.

<details>
<summary>Corrigé</summary>

$f_A = \phi_A \circ f$ avec $\phi_A(y) = \max\big(-A, \min(y, A)\big)$. $\phi_A$ est continue, donc borélienne, et une composée de fonctions mesurables est mesurable.

</details>

## Préparer le partiel

:::caution[Pièges du QCM]

- **Hypothèses oubliées** : continuité décroissante sans $\mu(A_1) < \infty$ ; TCD sans majorant indépendant de $n$ ; BC2 sans indépendance ; LFGN sans indépendance ; $\mathbb E[M_T] = \mathbb E[M_0]$ sans $T < \infty$ p.s. et domination ; martingale sans intégrabilité ; espérance conditionnelle sans $Y \in L^1$.
- **Réciproques fausses** : covariance nulle n'implique pas l'indépendance (hors vecteur gaussien) ; $\varphi_{X+Y} = \varphi_X \varphi_Y$ n'implique pas l'indépendance ; marginales gaussiennes n'impliquent pas un vecteur gaussien ; indépendance deux à deux n'implique pas l'indépendance mutuelle ; convergence en loi n'implique pas la convergence en probabilité (sauf limite constante).
- Une union de tribus n'est pas une tribu ; une intersection, si.
- Beppo Levi : suite positive **croissante**, aucune domination. Fatou : une inégalité seulement.
- Une loi à densité n'a pas d'atome ; $F_X$ est càdlàg, pas forcément continue.
- $\mathbb E[Y \mid \mathcal G]$ est une **variable aléatoire** $\mathcal G$-mesurable, définie p.s. ; dans la tour, la plus petite tribu gagne.
- Une martingale l'est **pour une filtration** : $\mathcal F^X$-martingale implique $\mathcal F^M$-martingale, pas l'inverse.
- Premier temps d'atteinte : temps d'arrêt ; dernier temps de passage : non.
- La loi de Cauchy n'a pas d'espérance.

:::

:::tip[À savoir refaire sans regarder]

- Les 3 conditions d'une tribu, de l'espérance conditionnelle et d'une martingale.
- « $(U, V) = AX$ donc gaussien, donc indépendance $\iff$ covariance nulle. »
- Un système de projection $2 \times 2$ et l'interprétation d'une variance résiduelle nulle.
- Le choix entre BC1 et BC2, et le passage au complémentaire d'un $\liminf$.
- La chaîne $T \wedge n$, $T$ fini p.s., domination, TCD ; et le contre-exemple de l'exercice 13.
- $\varphi$ de Poisson et de Laplace.
- Les contre-exemples : union de tribus, marginales gaussiennes non jointes, LFGN sans indépendance, Lebesgue et $[n, +\infty[$.

:::

## Annexe – Autres exercices de l'annale

Le processus de Poisson a fait l'objet d'un rappel en CMo le 9 novembre selon la fiche des replays. Le corrigé ci-dessous développe la question de l'annale. La ruine d'une assurance figure aussi dans l'annale et n'a pas été repérée parmi les exercices de CMo.

### Processus de Poisson (annale 2025)

Donner la définition, la loi de $N_t$ et la filtration naturelle, puis montrer que $(N_n - \lambda n)_{n \ge 0}$ est une martingale.

<details>
<summary>Corrigé</summary>

Définition et loi $N_t \sim \mathcal P(\lambda t)$ : voir le chapitre 10. Filtration naturelle : $\mathcal F_n = \sigma(N_0, N_1, \dots, N_n)$.

- **Adapté** : $N_n - \lambda n$ est une fonction de $N_n$.
- **Intégrable** : $\mathbb E\lvert N_n - \lambda n \rvert \le \mathbb E[N_n] + \lambda n = 2\lambda n < \infty$.
- **Propriété de martingale** : $N_{n+1} - N_n$ est indépendant de $\mathcal F_n$ (accroissements indépendants) et suit $\mathcal P(\lambda)$ (stationnarité), donc

$$
\mathbb E[N_{n+1} - \lambda(n+1) \mid \mathcal F_n] = N_n + \mathbb E[N_{n+1} - N_n] - \lambda(n+1) = N_n - \lambda n
$$

</details>

### Ruine d''une assurance (annale 2025, exercice 4)

$X_{n+1} = X_n + b - Z_n$ avec $X_0 = 1$, $Z_n \sim \mathcal N(\mu, \sigma^2)$ indépendantes et $\mu < b$. Montrer que $Y_n = \exp\big(-\frac{2(b-\mu)}{\sigma^2} X_n\big)$ est une martingale, que $\mathbb E[Y_0] \ge \mathbb E[Y_\tau \mathbb{1}_{\{\tau < \infty\}}]$ pour tout temps d'arrêt $\tau$, puis que la probabilité de ruine vérifie $P(R) \le \exp\big(-\frac{2(b-\mu)}{\sigma^2}\big)$.

<details>
<summary>Corrigé</summary>

Notons $c = \frac{2(b-\mu)}{\sigma^2}$.

- **Martingale** : $Y_{n+1} = Y_n\, e^{-c(b - Z_n)}$ avec $Z_n$ indépendant de $\mathcal F_n$. Comme $\mathbb E[e^{cZ}] = e^{c\mu + c^2\sigma^2/2}$, le facteur vaut $\exp\big(-c(b - \mu) + \frac{c^2 \sigma^2}{2}\big) = \exp\big(c(-(b-\mu) + (b - \mu))\big) = 1$.
- **Fatou** : $(Y_{\tau \wedge n})$ est une martingale positive, donc $\mathbb E[Y_0] = \mathbb E[Y_{\tau \wedge n}] \ge \mathbb E[Y_{\tau \wedge n} \mathbb{1}_{\{\tau < \infty\}}]$. Quand $n \to \infty$, $Y_{\tau \wedge n} \mathbb{1}_{\{\tau < \infty\}} \to Y_\tau \mathbb{1}_{\{\tau < \infty\}}$, et Fatou donne $\mathbb E[Y_\tau \mathbb{1}_{\{\tau < \infty\}}] \le \liminf_n \mathbb E[Y_{\tau \wedge n} \mathbb{1}_{\{\tau < \infty\}}] \le \mathbb E[Y_0]$.
- **Ruine** : avec $\tau = \inf\{n : X_n < 0\}$, $R = \{\tau < \infty\}$ et $Y_\tau > 1$ sur $R$, donc $P(R) \le \mathbb E[Y_\tau \mathbb{1}_R] \le \mathbb E[Y_0] = e^{-c}$.

</details>
