# Design system — `apps/web/src/new_front/shared`

Composants réutilisables de `shared/components/`. Aucun n'importe une feature.
Les textes arrivent déjà traduits par les props (`label`, `alt`, `children`).

| Composant | Rôle | Props principales |
|---|---|---|
| `Stage` | La scène unique ; mesure sa taille et la partage (`useStage`) | `direction` |
| `Pin` | Centre son contenu sur un point, en px depuis l'ancre de la scène ; miroir en RTL | `x`, `y`, `layer`, `depth`, `motion` |
| `OutlinedText` | Texte blanc à contour sombre, lisible sur l'herbe (seule couleur de texte, pas d'accent) | `size` (`sm` `md` `lg` `xl`), `as` |
| `Icon` | Seul composant d'icônes (décoratif) | `name` |
| `WoodButton` | Bouton planche de bois (9-slice) | `variant` (`primary` `alt`), `size` (`md` `lg`), `type`, `isDisabled` |
| `SquareButton` | Bouton carré à icône, avec libellé accessible | `icon`, `label`, `variant`, `isDisabled` |
| `Avatar` | Tête d'un joueur d'après son `AvatarId` | `avatarId`, `alt`, `motion` (`none` `bob` `hop`), `isMuted` |
| `Card` | Carte Skyjo ; bouton si `onClick`, image sinon | `face`, `size`, `label`, `onClick` |
| `CardGrid` | Plateau 4 × 3 d'un joueur | `cards`, `size`, `label`, `isSlotPlayable`, `onSlotClick` |
| `PlayerTable` | Table en bois sous un plateau | `size` (`mine` `opponent`) |
| `TextField` | Champ avec `<label>` et erreur à côté | `label`, `value`, `onChange`, `error`, `placeholder`, `isSecret` |
| `Notice` | Message court annoncé aux lecteurs d'écran | `tone` (`info` `error`) |
| `StatusDot` | Pastille en ligne / hors ligne, toujours à côté d'un texte | `isOn` |

## Styles (`shared/styles/`)

| Fichier | Contenu |
|---|---|
| `tokens.css` | Couleurs, police, z-index (`--z-field` … `--z-brand`) |
| `stage.css` | Scène, `.nf-pin`, animations d'apparition |
| `text.css` | Tailles et tons de `OutlinedText` |
| `buttons.css` | Boutons bois |
| `forms.css` | Champs et messages |
| `cards.css` | Cartes, grilles, tables |

Toutes les classes sont préfixées `nf-` pour ne pas croiser le CSS de l'ancien front.

## Variables CSS passées à l'exécution

Seules valeurs en `style` : `--x`, `--y`, `--depth`, `--move-duration`, `--move-easing` (`Pin`),
`--scale` (tables), `--avatar-size`, `--brand-*` (logo). Elles passent par `shared/lib/cssVars.ts`.
