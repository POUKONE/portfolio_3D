import { Title } from '../Title'
const PROJECTS: { name: string; status: string; desc: string; links: { label: string; href: string }[] }[] = [
  {
    name: 'PoukAI',
    status: 'En ligne',
    desc: 'Assistant qui transcrit une réunion (Whisper large-v3) et en tire un compte rendu structuré par LLM (LLaMA 3.3-70B). Interface Next.js (React) avec authentification et crédits, API FastAPI, en production. Le premier chargement est lent (hébergement gratuit Render).',
    links: [
      { label: 'Démo', href: 'https://assistant-ia-frontend.onrender.com/dashboard' },
    ],
  },
  {
    name: 'Fala AI',
    status: 'En ligne',
    desc: 'Suivi de candidatures (offres, entreprises, avancement) avec un coach vocal IA pour s’entraîner aux entretiens, moteur de scoring candidat-offre, analyse sémantique des postes et IA générative pour l’extraction d’information. Utilisé au quotidien.',
    links: [
      { label: 'Démo', href: 'https://fala-ai-three.vercel.app/' },
    ],
  },
  {
    name: 'SheetForge AI',
    status: 'Hackathon HETIC 2026',
    desc: 'Agent IA qui transforme des classeurs Excel en applications métier : analyse sémantique, détection des relations et des règles de gestion, LLM local Qwen 2.5 7B (Ollama), bases de données et tableaux de bord générés, validation humaine. 234 tests, gain de temps estimé à 47 %.',
    links: [
      { label: 'Vidéo', href: 'https://youtu.be/d6P-PVs3qLc' },
      { label: 'Code', href: 'https://github.com/POUKONE/SheetForge-AI' },
    ],
  },
  {
    name: 'DataFinder',
    status: 'En ligne',
    desc: 'Moteur de recherche de datasets : 10 030 jeux de données consolidés depuis 5 API publiques, recherche plein texte, API REST authentifiée et 67 tests automatisés en CI (GitHub Actions).',
    links: [
      { label: 'Démo', href: 'https://datafinder-self-hosted.vercel.app/' },
      { label: 'Code', href: 'https://github.com/POUKONE/DataFinder' },
    ],
  },
  {
    name: '100Plante',
    status: 'En ligne',
    desc: 'Détection des maladies de plantes à partir d’une photo de feuille, par transfer learning : 54 300 images (PlantVillage), 38 classes, accuracy de 96,47 % et F1 de 95,66 % (MobileNetV2). API FastAPI et frontend Next.js déployés en production.',
    links: [
      { label: 'Démo', href: 'https://100-plante.vercel.app/' },
    ],
  },
  {
    name: 'Data & Cybersécurité',
    status: 'Projet d’équipe',
    desc: 'Solution intelligente de cybersécurité mêlant data engineering, machine learning et audit informatique : pipeline d’analyse des logs, détection d’anomalies par apprentissage non supervisé, scoring des risques et visualisation interactive des menaces.',
    links: [
      { label: 'Code', href: 'https://github.com/POUKONE/projet_data_cybersecurity' },
    ],
  },
  {
    name: 'Performance et rentabilité commerciale',
    status: 'Business Intelligence',
    desc: 'Solution décisionnelle : processus ETL, modélisation des données, mesures DAX et dashboard interactif pour piloter un chiffre d’affaires de 118,73 millions et analyser les marges bénéficiaires.',
    links: [
      { label: 'Code', href: 'https://github.com/POUKONE/Analyse-de-la-Performance-et-Rentabilit-Commerciale-d-une-Entreprise' },
    ],
  },
  {
    name: 'Analyse Paris Basketball',
    status: 'Analyse de données',
    desc: 'Pipeline Python rapprochant billetterie, scans d’entrée et calendrier des matchs, enrichi de la météo et des vacances scolaires : nettoyage, contrôles qualité, tables d’analyse vérifiables et dashboard Plotly pour un public non technique.',
    links: [
      { label: 'Code', href: 'https://github.com/POUKONE/paris-basketball-attendance-analysis' },
    ],
  },
  {
    name: 'BatiPro ERP',
    status: 'Projet personnel',
    desc: 'ERP web full-stack pour une PME du bâtiment : base PostgreSQL centralisant clients, stocks, ventes et chantiers, API FastAPI, contrôles transactionnels et gestion des rôles.',
    links: [],
  },
  {
    name: 'Gestion des patients',
    status: 'Projet académique',
    desc: 'Application desktop CRUD (Python/Tkinter/MySQL) : modélisation du schéma relationnel, requêtes paramétrées sécurisées et recherche full-text en mémoire.',
    links: [
      { label: 'Code', href: 'https://github.com/POUKONE/Application-de-gestion-des-patients' },
    ],
  },
  {
    name: 'Pac-Man',
    status: 'Projet scolaire',
    desc: 'Jeu Java/Swing avec IA de fantômes (heuristique de distance Manhattan), sons synthétisés en temps réel et packaging en exécutable autonome (JLink).',
    links: [],
  },
  {
    name: 'Météo Desktop',
    status: 'Projet personnel',
    desc: 'Application Python (Tkinter/CustomTkinter) consommant l’API OpenWeatherMap avec traitement asynchrone, design system cohérent et gestion sécurisée des clés API.',
    links: [
      { label: 'Code', href: 'https://github.com/POUKONE/Application-M-t-o-Python' },
    ],
  },
]

export function ProjectsPanel() {
  return (
    <div>
      <span className="tag">Best-of</span>
      <Title>Projets</Title>
      <p style={{ marginBottom: 18 }}>Mes meilleures actions, de l’IA générative à la Business Intelligence.</p>
      <div className="card-grid">
        {PROJECTS.map((p, i) => (
          <div className="project-card" key={p.name}>
            <div className="project-photo">
              <span className="project-photo-number">{String(i + 1).padStart(2, '0')}</span>
              <span className="project-photo-icon">⚽</span>
            </div>
            <h3>
              {p.name} <span className="project-status">· {p.status}</span>
            </h3>
            <p>{p.desc}</p>
            <div className="project-links">
              {p.links.map((link) => (
                <a className="project-link" key={link.href} href={link.href} target="_blank" rel="noreferrer">
                  {link.label} ▸
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
