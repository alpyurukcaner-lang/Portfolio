# Portfolio de Caner Alpyürük

Portfolio qui regroupe mes deux formations : la licence, un BUT Gestion administrative et commerciale des organisations (GACO), parcours Management commercial et marketing omnicanal (MCMO), suivi à l’IUT de Reims-Châlons-Charleville puis à l’IUT Nord Franche-Comté, et le Master Entrepreneuriat et management de projets de l’Université de Haute-Alsace, en cours.

Version en ligne : https://alpyurukcaner-lang.github.io/Portfolio/

## Organisation du site

Une seule règle d’organisation, sur toutes les pages : **le Master en haut, le BUT GACO en bas**. Le Master est en violet, GACO en bleu, et les cinq années se suivent comme les marches d’un escalier, de Master 2 à BUT 1. Une image se clique et mène directement à la bonne page.

Le site est statique : chaque page est un fichier `index.html` dans son propre dossier, ce qui donne des adresses lisibles qui se rechargent et se partagent.

Le menu compte quatre rubriques : Accueil, Parcours, Compétences, Projets, plus un bouton Contact à droite. Il n’y a aucun sous-menu. Sur le côté, un petit ascenseur (bouton « Années » sur téléphone) permet de changer d’année en un clic depuis presque toutes les pages.

- `index.html` : l’accueil, façon profil : la photo en fond, la présentation, l’escalier en 3D, cinq stories à la une, puis deux grilles, le Master au-dessus du BUT GACO.
- `parcours/` : l’escalier en 3D, puis les années de haut en bas (Master 2, Master 1, BUT 3, BUT 2, BUT 1) avec leurs matières, leurs projets, l’alternance et les stages en images ; les huit expériences ; les étapes datées. L’alternance et les deux stages ont leur page dans `experiences/`, avec une image par mission.
- `competences/` : les huit blocs du Master, puis les cinq du BUT GACO MCMO. `competences/master-emp/` présente le Master Entrepreneuriat et management de projets, parcours Management des projets achats et de la supply chain (MPAS) : le semestre 1 matière par matière (`management-commercial/`, `comptabilite-financiere/`, `comptabilite-de-gestion/`, `droit-du-travail/`, `droit-des-societes/`, `conduite-du-changement/`, `anglais-des-affaires/`), une page par bloc (`bc01/` à `bc08/`, intitulés de la fiche nationale RNCP42354), le programme et les missions. Les cartes mentales sont mes images d’origine, non retouchées (`docs/carte-mentale-*.png`) ; celles du droit du travail, du droit des sociétés, de la conduite du changement et de l’anglais ont été dessinées pour le site, à partir de mes cours. Chaque bloc du BUT GACO a sa page, puis une page par niveau avec les apprentissages critiques, les traces et le bilan ; `competences/referentiel/` réunit les 64 apprentissages, avec une recherche. `licence/` donne la vue d’ensemble du BUT GACO.
- `projets/` : les 24 projets, année par année, avec des filtres ; dix ont leur étude de cas.
- `contact/` : un formulaire qui prépare le message dans la messagerie du visiteur, et le lien vers le profil LinkedIn. L’adresse e-mail n’est écrite en clair nulle part dans le code des pages : le script la reconstitue à l’ouverture.
- `404.html`, `sitemap.xml`, `robots.txt`.

Les anciennes adresses `a-propos/` et `experiences/` renvoient vers `parcours/`, et celles de la page unique (`#ac-31-06`, `#bc5`, `#annee2`…) vers la page correspondante.

## Ressources

- `assets/site.css` et `assets/site.js` : la feuille de style et le script communs à toutes les pages.
- `assets/scenes.js` : les scènes 3D (Three.js, licence MIT), chargées seulement sur les pages qui en ont une, quand l’appareil le permet. Avec le mouvement réduit, l’économie de données ou un petit processeur, une image fixe (`assets/posters/`) les remplace.
- `assets/objets/` : les objets en volume des cartes. `sources-3d/` : le code qui les dessine, avec celui de l’escalier et des scènes du Master, pour pouvoir en ajouter.
- `assets/land.json` : les points du globe, d’après Natural Earth (domaine public).
- `fonts/` : la police Hanken Grotesk, sous licence SIL Open Font License.
- `apercu.png` : l’image affichée quand un lien est partagé.

Les documents (`docs/`) et les captures (`traces/`) sont anonymisés : les noms des camarades, de la tutrice, des enseignants et des salariés sont masqués ou remplacés par leur rôle, et les coordonnées personnelles sont retirées.
