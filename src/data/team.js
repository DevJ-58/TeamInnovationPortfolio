// Contenu repris de l'ancien portfolio (biographies, citations, compétences, liens)
// et rôles mis à jour par l'équipe (décembre 2026).
export const team = [
  {
    id: 'mickael',
    first: 'Mickael',
    name: 'Diomandé Keuwe Mickael',
    role: 'Lead · DevOps',
    quote: "La technologie n'est pas juste un domaine d'étude, c'est un levier pour changer ma vie.",
    bio: "Passionné de technologies, curieux de tout ce que l'innovation peut offrir. Pour moi, la tech est un levier pour changer ma vie, apprendre chaque jour et construire quelque chose qui me dépasse. J'explore, j'expérimente, je me forme, avec l'envie de transformer cette passion en métier, en impact, en avenir.",
    skills: [
      { group: 'Langages & frameworks', items: ['Python', 'JavaScript', 'PHP', 'Django', 'Laravel', 'HTML/CSS'] },
      { group: 'Données & architecture', items: ['MySQL', 'API REST', 'MVC / MVT', 'MERISE'] },
      { group: 'Outils', items: ['Git / GitHub', 'Linux', 'Google Cloud', 'Postman', 'VS Code'] },
    ],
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
    links: { portfolio: 'https://keuwemichael.netlify.app/', github: 'https://github.com/TermuxDev', linkedin: 'https://www.linkedin.com/in/keuwe-micka%C3%ABl-diomand%C3%A9-a17387392/' },
  },
  {
    id: 'frejus',
    first: 'Frejus',
    name: 'Frejus Kouadio',
    role: 'Frontend · Design',
    quote: 'Un bon design est invisible mais inoubliable.',
    bio: "Étudiant en génie logiciel et développeur web. L'amour de l'esthétique me permet de donner un éclat vif à mes interfaces. Je conçois des expériences modernes, intuitives et centrées sur l'utilisateur, avec une attention particulière portée aux détails. Designer de l'équipe.",
    skills: [
      { group: 'Frontend', items: ['React', 'JavaScript', 'HTML/CSS', 'GSAP', 'Lenis', 'Bootstrap'] },
      { group: 'Backend', items: ['PHP', 'Laravel'] },
      { group: 'Design & outils', items: ['Figma', 'Canva', 'Git / GitHub', 'VS Code'] },
    ],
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
    links: { portfolio: 'https://devj-portfolio-v2.vercel.app/portfolio', github: 'https://github.com/devJ-58', linkedin: 'https://www.linkedin.com/in/frejus-kouadio-316238329' },
  },
  {
    id: 'david',
    first: 'David',
    name: 'Djeke Koffi Kan Christ David',
    role: 'Backend · Bases de données',
    quote: 'Les données bien structurées sont la fondation de toute application performante.',
    bio: "Spécialisé en bases de données. Passionné par l'organisation et la structuration des données, je maîtrise les fondamentaux des systèmes de gestion de bases de données et je travaille à optimiser les performances des applications.",
    skills: [
      { group: 'Bases de données', items: ['MySQL', 'Firebase', 'Modélisation', 'Optimisation'] },
      { group: 'Développement', items: ['PHP', 'HTML/CSS/JS'] },
      { group: 'Outils', items: ['Git / GitHub', 'VS Code', 'WAMP'] },
    ],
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
    links: { portfolio: 'https://honorabledjeke.github.io/portfolio/', github: 'https://github.com/david-dev225', linkedin: 'https://www.linkedin.com/in/david-djek-ab431833b' },
  },
  {
    id: 'jemima',
    first: 'Jemima',
    name: "N'guessan Moayé Jemima",
    role: 'Backend',
    quote: 'Je ne recule devant aucun défi, car chaque ligne de code est une victoire sur l’inconnu.',
    bio: "Étudiante curieuse et motivée, toujours prête à relever de nouveaux défis dans le numérique. Je m'investis dans mes projets académiques et personnels avec l'objectif de devenir une développeuse back-end compétente, avec un intérêt croissant pour l'IA et la cybersécurité.",
    skills: [
      { group: 'Développement', items: ['PHP', 'MySQL', 'HTML/CSS/JS'] },
      { group: 'Centres d’intérêt', items: ['IA', 'Cybersécurité'] },
      { group: 'Outils', items: ['Git / GitHub', 'VS Code'] },
    ],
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
    links: { github: 'https://github.com/JemimaNguess', linkedin: 'https://www.linkedin.com/in/jemima-n-guessan-68a88b368' },
  },
  {
    id: 'samuela',
    first: 'Samuela',
    name: 'Lasme Yeble Samuela',
    role: 'Backend · IA',
    quote: 'Le génie logiciel est une équation : logique + créativité = solutions innovantes.',
    bio: "Étudiante en informatique, option génie logiciel, curieuse et audacieuse. Je conçois des applications web et j'explore l'intelligence artificielle avec un objectif clair : créer des outils utiles, performants et accessibles à tous.",
    skills: [
      { group: 'Développement', items: ['PHP', 'JavaScript', 'HTML/CSS'] },
      { group: 'Données & IA', items: ['MySQL', 'IA'] },
      { group: 'Outils', items: ['Git / GitHub', 'VS Code', 'Figma'] },
    ],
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
    links: { portfolio: 'https://lysdev-portfolio.netlify.app', github: 'https://github.com/LASME-YEBLE', linkedin: 'https://www.linkedin.com/in/samuela-lasme-5b91763b9' },
  },
];

export const indexOf = (id) => team.findIndex((m) => m.id === id);
export const getMember = (id) => team.find((m) => m.id === id);
