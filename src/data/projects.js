import santeai from '../assets/img/santeai.webp';

// Les quatre projets de l'équipe, un par hackathon.
// Sources : dépôts GitHub des membres (Agent KYC, AutoDiag, Allô Planteur) et Devpost (SanteAI).
export const projects = [
  {
    id: 'santeai',
    num: '01',
    name: 'SanteAI',
    event: 'Abihack · juillet 2025',
    pitch: "L'IA au chevet du patient.",
    text: "Un assistant de diagnostic par IA pour les services médicaux : il accueille le patient, analyse ses symptômes, garde l'historique de la séance et allège les tâches administratives du personnel soignant.",
    stack: ['Google AI', 'Python', 'Django', 'React', 'Firebase'],
    image: santeai,
    links: [['Voir sur Devpost', 'https://devpost.com/software/santeai']],
  },
  {
    id: 'autodiag',
    num: '02',
    name: 'AutoDiag Sonore',
    event: 'Vibeathon · juillet 2026',
    pitch: 'Le moteur parle. On écoute.',
    text: "On enregistre 10 à 15 secondes du bruit d'un moteur. Le modèle extrait la signature du son et dit si le moteur est sain ou s'il présente une anomalie, avec un score de confiance et une recommandation.",
    stack: ['Python', 'Flask', 'Analyse audio', 'Machine learning', 'Expo'],
    links: [['Le code', 'https://github.com/JemimaNguess/Autodiag'], ["L'app mobile", 'https://autodiag2.vercel.app']],
  },
  {
    id: 'kyc',
    num: '03',
    name: 'Agent KYC',
    event: 'Hackathon Clapay · 2026',
    pitch: "Une pièce d'identité, vérifiée à la caméra.",
    text: "Contre la fraude dans le paiement mobile : l'agent guide la capture du recto puis du verso d'une CNI ivoirienne, et la soumet à une série de contrôles avant de rendre sa décision.",
    stack: ['Python', 'Django', 'OpenCV', 'OCR'],
    links: [['Le code', 'https://github.com/TermuxDev/agentkyc']],
  },
  {
    id: 'allo',
    num: '04',
    name: 'Allô Planteur',
    event: 'Aduti Hackathon · décembre 2026',
    pitch: 'Une photo de la plante. Un conseil fiable.',
    text: "Le planteur photographie une feuille ou une cabosse. L'application reconnaît la culture, identifie la maladie et renvoie une fiche conseil validée par des conseillers agricoles. Cacao, anacarde, manioc.",
    stack: ['Vision par ordinateur', 'Python', 'IA', 'Mobile'],
    win: true,
    links: [],
  },
];
