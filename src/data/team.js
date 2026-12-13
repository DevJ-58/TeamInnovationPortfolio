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
    work: [{ title: 'SanteAI', role: 'Lead developer & IA', text: "Direction technique et back-end IA de l'assistant médical conçu à l'Abihack 2025." }],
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
    work: [{ title: 'SanteAI', role: 'Frontend & design', text: "Design system, composants React et expérience utilisateur complète de l'assistant médical." }],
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
    work: [{ title: 'SanteAI', role: 'Architecte base de données', text: 'Structure des données, optimisation des requêtes et performance du système.' }],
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
    work: [{ title: 'SanteAI', role: 'Backend', text: "Architecture serveur et intégration des fonctionnalités IA de l'assistant médical." }],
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
    work: [{ title: 'SanteAI', role: 'Front-end & base de données', text: "Développement de l'interface et gestion de la base de données de l'assistant médical." }],
    links: { portfolio: 'https://lysdev-portfolio.netlify.app', github: 'https://github.com/LASME-YEBLE', linkedin: 'https://www.linkedin.com/in/samuela-lasme-5b91763b9' },
  },
];

export const indexOf = (id) => team.findIndex((m) => m.id === id);
export const getMember = (id) => team.find((m) => m.id === id);
