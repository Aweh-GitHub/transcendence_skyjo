# Clean code — front (`apps/web/src/new_front`)

## Limites

| | Max |
|---|---|
| Lignes par fonction | 40 |
| Lignes par composant (JSX compris) | 60 |
| Lignes par fichier (hors données pures) | 200 |
| Paramètres par fonction | 4 |
| Props par composant | 6 |
| `useState` par composant | 4 |
| Niveaux d'imbrication (`if`, boucles) | 3 |
| Largeur de ligne | 100 |
| Composants par fichier | 1 |

Si ça dépasse, on découpe.

## Architecture

```
apps/web/src/
  main.tsx               ancien front ; contient le seul branchement vers le nôtre (/new)
  new_front/             tout notre front, et rien d'autre
    features/<nom>/
      components/        affichage
      hooks/             état, effets
      lib/               fonctions pures
      <nom>.types.ts
      <nom>.constants.ts
      index.ts           seule porte d'entrée de la feature
    shared/              components/, hooks/, lib/, styles/
    assets/
    server/              seul point de contact avec l'ancien code et le back
    App.tsx
    index.ts             ce que l'ancien front a le droit d'importer
```

- Ces règles s'appliquent à `new_front/`. Le reste de `src/` est l'ancien front : on le modifie le moins possible.
- Toute modification d'un fichier de l'ancien front est un point d'entrée vers `new_front/`, encadrée par un bloc de commentaire `NEW_FRONT ENTRY POINT … END NEW_FRONT`.
- Rien dans `new_front/` n'importe un fichier extérieur à `new_front/`, sauf `server/`.
- Tout appel au back (requête, session, temps réel) passe par `server/`.
- Une feature n'importe une autre feature que par son `index.ts`.
- `shared/` n'importe rien depuis `features/`.
- Un composant monte dans `shared/` à son deuxième usage réel, pas avant.
- Types client/serveur : toujours depuis `@ft/contracts`, jamais redéclarés.
- Composant = affichage. Hook = données et effets. `lib/` = calcul pur, sans React.
- Un composant ne touche ni au `fetch` ni au socket : il appelle un hook.

## Composants

Ordre interne, toujours le même :

```tsx
type SeatProps = {
  player: Player;
  isHost: boolean;
  onKick: (playerId: string) => void;
};

export function Seat({ player, isHost, onKick }: SeatProps) {
  // 1. hooks
  const { t } = useLanguage();
  const [isHovered, setIsHovered] = useState(false);

  // 2. valeurs dérivées
  const canKick = isHost && !player.isHost;

  // 3. handlers
  function handleKick() {
    onKick(player.id);
  }

  // 4. sorties anticipées
  if (!player.isOnline) return null;

  // 5. rendu
  return (
    <li className="seat" onMouseEnter={() => setIsHovered(true)}>
      <Avatar name={player.avatar} />
      {canKick && isHovered && <button onClick={handleKick}>{t("kick")}</button>}
    </li>
  );
}
```

- Ordre du fichier : imports, types, constantes, composant.
- `function`, export nommé, pas de `export default`. Fichier au nom du composant.
- Props dans un `type XxxProps`, déstructurées dans la signature.
- Pas de composant défini dans un autre composant.
- Pas de ternaire imbriqué.
- Condition de plus de deux termes : une constante nommée, pas dans le JSX.
- `.map()` : un seul élément dans le corps, sinon un composant. `key` stable, jamais l'index.
- Pas de valeur dérivée dans un `useState`.
- Pas de props transmises sur plus de 2 niveaux : `children` ou contexte.
- Pas d'accès direct au DOM (`querySelector`, `innerHTML`) : une `ref`.

## Hooks

- Un hook par fichier, même ordre interne qu'un composant.
- Retourne un objet nommé, pas un tableau.
- `useEffect` : uniquement pour se synchroniser avec l'extérieur (socket, timer, DOM).
- Tout ce qu'un effet ouvre, son nettoyage le referme.
- Dépendances complètes, jamais désactivées.
- `useMemo` / `useCallback` : seulement sur un problème de performance mesuré.

## Temps réel

- Le hook expose l'état de connexion, et l'interface l'affiche.
- À la reconnexion, on redemande l'état complet au serveur.
- Le serveur fait autorité : le front affiche, il ne recalcule pas.

## TypeScript

- Pas de `any`, pas de `as` (sauf `as const`), pas de `!`.
- `type` partout, pas d'`interface`.
- États exclusifs en union (`"join" | "lobby" | "table"`), pas en booléens.
- `switch` exhaustif sur les unions.
- Type de retour explicite sur les hooks et les fonctions de `lib/`.
- Données du réseau validées par les schémas de `@ft/contracts`.

## Nommage

| | Convention | Exemple |
|---|---|---|
| Composant, type | `PascalCase` | `PlayerTable` |
| Fonction, variable, hook | `camelCase` | `computeSeatAngle`, `useLobby` |
| Constante globale | `UPPER_SNAKE_CASE` | `MAX_SEATS` |
| Booléen | `is` / `has` / `can` | `canKick` |
| Handler / prop de callback | `handleXxx` / `onXxx` | `handleKick`, `onKick` |
| Fichier composant / autre | `PascalCase.tsx` / `camelCase.ts` | `Seat.tsx`, `seatLayout.ts` |

- Tout en anglais. Pas d'abréviation (`player`, pas `p`).
- Fonction = verbe, valeur = nom.

## Valeurs en dur

- Pas de nombre magique : une constante nommée avec son unité (`WALK_SPEED_PX_PER_S`).
- Pas de texte visible en dur : `t("clé")`, y compris `alt`, `aria-label`, `placeholder`.
- Une clé de traduction s'ajoute dans toutes les langues dans le même commit.
- Pas de phrase par concaténation : une clé par phrase.
- Couleurs, polices, z-index : variables CSS de `shared/styles/`.

## Styles

- Pas de `style={{…}}`, sauf valeur calculée à l'exécution (position, échelle).
- Pas de largeur ou hauteur fixe en pixels pour la mise en page. Tester à 375, 768 et 1440 px.
- Propriétés logiques uniquement (`margin-inline-start`, `inset-inline-end`), jamais `left` / `right` : le RTL doit tout retourner.
- Animations : `transform` et `opacity`, avec `prefers-reduced-motion`.

## Erreurs

- Pas de `catch` vide : l'erreur est affichée ou remontée.
- Pas de promesse en l'air : `await` ou `void`.
- Pas de `console.log`.
- Pas de mutation d'état ou de props.
- Console Chrome vide : ni warning, ni erreur, ni 404.
- Pas d'URL en `http://` ou `ws://`. Aucun secret dans le front.

## Formulaires

- Validation front et back, avec le même schéma de `@ft/contracts`.
- Erreur affichée à côté du champ, traduite, sans vider la saisie.
- Bouton désactivé pendant l'envoi.
- Pas de `dangerouslySetInnerHTML`.

## Accessibilité

- `button`, `nav`, `main` : jamais de `div` cliquable.
- `alt` sur toute image, `<label>` sur tout champ.
- Tout se fait au clavier, avec un focus visible.
- Contraste d'au moins 4,5:1. Jamais d'information par la couleur seule.

## Design system

- Au moins 10 composants réutilisables dans `shared/components/`, sans dépendance à une feature.
- Variantes par props (`variant`, `size`), jamais par copie.
- Icônes via un seul composant `Icon`.
- Liste tenue dans `docs/design-system.md`.

## Commentaires

- Le pourquoi, jamais le quoi.
- Pas de code commenté.
- On ne merge pas de code qu'on ne sait pas expliquer ligne par ligne.

## Git

- `type(scope): message` — `feat(lobby): add kick button`.
- Types : `feat`, `fix`, `refactor`, `style`, `docs`, `chore`, `test`.
- Un commit = un changement cohérent qui passe `npm run typecheck`.
