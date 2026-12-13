// Contenu repris de l'ancien portfolio (biographies, citations, compétences, liens)
// et rôles mis à jour par l'équipe (décembre 2026).
// Ce que chacun modifie depuis son espace privé (phrase, présentation, compétences, liens)
// vit dans src/content/members/<id>.json : l'atelier y écrit, le site le relit au déploiement.
const content = import.meta.glob('../content/members/*.json', { eager: true, import: 'default' });
const own = (id) => content[`../content/members/${id}.json`] || {};

const base = [
  {
    id: 'mickael',
    first: 'Mickael',
    name: 'Diomandé Keuwe Mickael',
    role: 'Lead · DevOps',
    domain: {
      scene: 'pipeline', bg: 'blueprint', area: "l'infrastructure",
      title: 'Du commit à la mise en ligne, sans casser la ligne.',
      steps: ['Organiser l’équipe', 'Automatiser', 'Déployer', 'Surveiller'],
    },
    lens: {
      santeai: "Direction technique et back-end IA de l'assistant médical conçu à l'Abihack 2025.",
      autodiag: "Le chemin du modèle jusqu'au téléphone : un serveur Flask qui analyse, une app Expo qui enregistre, une version en ligne.",
      kyc: "Le dépôt du projet est le sien : un agent Django qui enchaîne capture, OCR et contrôles avant de rendre sa décision.",
      allo: "Coordonner l'équipe sur 24 heures, puis livrer une version figée qui tient devant le jury.",
    },
  },
  {
    id: 'frejus',
    first: 'Frejus',
    name: 'Frejus Kouadio',
    role: 'Frontend · Design',
    domain: {
      scene: 'canvas', bg: 'columns', area: "l'interface",
      title: 'De la grille à l’écran, au pixel près.',
      steps: ['La grille', 'Les couleurs', 'Le composant', 'Le code'],
    },
    lens: {
      santeai: "Design system, composants React et expérience utilisateur complète de l'assistant médical.",
      autodiag: "Un geste simple pour un sujet technique : enregistrer le moteur, lire un verdict clair et une recommandation.",
      kyc: "Guider la caméra : cadrer le recto, puis le verso, sans perdre l'utilisateur en route.",
      allo: "Une interface lisible pour un planteur : une photo, un diagnostic, une fiche conseil.",
    },
  },
  {
    id: 'david',
    first: 'David',
    name: 'Djeke Koffi Kan Christ David',
    role: 'Backend · Bases de données',
    domain: {
      scene: 'schema', bg: 'table', area: 'les données',
      title: 'Des données bien rangées, des réponses rapides.',
      steps: ['Modéliser', 'Relier', 'Interroger', 'Optimiser'],
    },
    lens: {
      santeai: 'Structure des données, optimisation des requêtes et performance du système.',
      autodiag: "Garder la trace de chaque analyse : l'enregistrement, le verdict, le score de confiance.",
      kyc: 'Chaque vérification laisse une trace : la pièce, les contrôles passés, la décision rendue.',
      allo: 'Cultures, maladies, fiches conseil : la donnée qui structure chaque réponse donnée au planteur.',
    },
  },
  {
    id: 'jemima',
    first: 'Jemima',
    name: "N'guessan Moayé Jemima",
    role: 'Backend',
    domain: {
      scene: 'api', bg: 'code', area: 'le serveur',
      title: 'Une requête entre, une réponse sûre ressort.',
      steps: ['Recevoir', 'Valider', 'Traiter', 'Répondre'],
    },
    lens: {
      santeai: "Architecture serveur et intégration des fonctionnalités IA de l'assistant médical.",
      autodiag: "Le dépôt du projet est le sien : le serveur reçoit l'audio, le passe au modèle et renvoie verdict et recommandation.",
      kyc: 'Recevoir une image, la valider, la soumettre aux contrôles : un serveur qui ne laisse rien passer.',
      allo: "Le service qui reçoit la photo, appelle les deux modèles et renvoie la bonne fiche conseil.",
    },
  },
  {
    id: 'samuela',
    first: 'Samuela',
    name: 'Lasme Yeble Samuela',
    role: 'Backend · IA',
    domain: {
      scene: 'model', bg: 'plot', area: "l'intelligence artificielle",
      title: 'Entraîner, mesurer, faire confiance au modèle.',
      steps: ['Les données', "L'entraînement", "L'évaluation", 'La mise en service'],
    },
    lens: {
      santeai: "Développement de l'interface et gestion de la base de données de l'assistant médical.",
      autodiag: "Un son devient une signature : c'est elle que le modèle apprend à reconnaître, sain ou anomalie.",
      kyc: "Lire une pièce d'identité : OCR et contrôles automatiques sur le recto et le verso.",
      allo: "Le dépôt du projet est le sien : deux modèles, un filtre de culture puis un diagnostic sur 11 classes.",
    },
  },
];

export const team = base.map((m) => ({ ...m, ...own(m.id) }));

export const indexOf = (id) => team.findIndex((m) => m.id === id);
export const getMember = (id) => team.find((m) => m.id === id);
