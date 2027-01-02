# SiteChasseur — V2

Plateforme statique gratuite (GitHub Pages) pour prospecter les entreprises locales sans site propre.

## Ce que fait la V2
- **Recherche Google Places** depuis le navigateur (Places API New, recherche textuelle, 3 pages de 20 fiches maximum, soit 60 fiches examinées par recherche). Seules les entreprises sans site propre sont gardées ; les liens Facebook, Instagram et Planity ne comptent pas comme un site. Les doublons sont écartés par identifiant Google, téléphone ou nom + ville.
- **Groq** (`openai/gpt-oss-120b`) : une requête après chaque recherche pour noter tous les prospects trouvés (note /10, raison en 5 mots, drapeau franchise / chaîne / douteuse), une requête à la génération d'un aperçu pour écrire titre, présentation, services et le message WhatsApp personnalisé à 390 €. Sans clé ou en cas de limite, la plateforme fonctionne avec les textes par défaut.
- **Aperçus** : trois variantes graphiques par métier (Affiche, Bloc, Atelier) choisies selon le nom de l'entreprise, typographie propre à chaque métier, une seule couleur d'accent, carte OpenStreetMap de l'adresse, bouton d'appel fixe sur mobile. Aucun prix, certification, délai ni témoignage inventé n'est affiché.
- **Données** : les prospects, statuts et aperçus restent dans le navigateur (clé localStorage `sitechasseur_v1`, compatible avec la V1). L'export / import JSON ne contient jamais les clés API.

## Où sont les clés
Réglages de la plateforme. Elles sont stockées dans le navigateur uniquement :
- `sitechasseur_key_google_places`
- `sitechasseur_key_groq`
Elles ne sont ni dans ce dépôt, ni dans le code, ni dans les sauvegardes exportées.

## Fichiers
- `index.html`, `app.css`, `app.js` : tableau de bord, réglages, recherche, génération.
- `preview.html` : gabarit d'aperçu autonome (données dans l'URL ou injectées pour le téléchargement).
- `manifest.webmanifest`, `icon.svg` : installation sur l'écran d'accueil.

Aucune entreprise n'est contactée automatiquement.
