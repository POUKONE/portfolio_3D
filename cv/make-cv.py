#!/usr/bin/env python3
"""Builds cv.html (portfolio colours) and prints it to public/CV_Ibrahima_Poukone.pdf.

Kept readable by applicant tracking systems: one column, standard section titles, system
fonts (web fonts end up as Type 3 glyphs that split words), full URLs written out.

Run from anywhere:  python3 cv/make-cv.py
Needs a Chromium-based browser; set CHROME=/path/to/it if none is found.
"""
import glob, os, pathlib, re, subprocess, tempfile

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / 'public' / 'CV_Ibrahima_Poukone.pdf'
GH = 'https://github.com/POUKONE'
FORAGE = 'https://www.theforage.com/completion-certificates'

EXPERIENCE = [
    ('Marché BTP', 'Data / Backend Developer (stage)', '11/2025 – 01/2026',
     'Schéma PostgreSQL de 30+ tables, migrations en production sans interruption, pipeline de collecte (BOAMP, e-Marchés Publics), géocodage et distances géospatiales, API REST Node.js/Express.'),
    ('SOGESCOM SARL, Cameroun', 'Stagiaire analyse de données et statistiques numériques', '06/2024 – 08/2024',
     'Tableaux de bord Power BI (+25 % de clarté des rapports internes), analyses Python et R, formation aux outils d’analyse.'),
    ('Locatech Services SARL, Cameroun', 'Stagiaire analyste de données', '07/2023 – 09/2023',
     'Modèle de régression linéaire prédisant les dépenses sportives avec 85 % de précision, restitution visuelle aux décideurs.'),
    ('Cyon Group International, Cameroun', 'Stagiaire développeur web', '06/2022 – 08/2022',
     'Sites web dynamiques (HTML, CSS, JavaScript, PHP), interfaces et fonctionnalités de l’espace client.'),
]

PROJECTS = [
    ('PoukAI', 'https://assistant-ia-frontend.onrender.com/dashboard', 'Transcription de réunions (Whisper) et compte rendu par LLM (LLaMA 3.3). Next.js, FastAPI.'),
    ('SheetForge AI', GH + '/SheetForge-AI', 'Agent IA qui transforme des classeurs Excel en applications métier. LLM local, 234 tests.'),
    ('Fala AI', 'https://fala-ai-three.vercel.app/', 'Suivi de candidatures avec coach vocal IA et scoring candidat-offre.'),
    ('DataFinder', 'https://datafinder-self-hosted.vercel.app/', 'Recherche dans 10 030 datasets issus de 5 API ; 67 tests en CI.'),
    ('100Plante', 'https://100-plante.vercel.app/', 'Maladies des plantes sur photo : 38 classes, accuracy 96,47 %, F1 95,66 %.'),
    ('Data & Cybersécurité', GH + '/projet_data_cybersecurity', 'Équipe : analyse de logs, détection d’anomalies, scoring des risques.'),
    ('Performance commerciale', GH + '/Analyse-de-la-Performance-et-Rentabilit-Commerciale-d-une-Entreprise', 'ETL, DAX et dashboard sur 118,73 M de chiffre d’affaires.'),
    ('Paris Basketball', GH + '/paris-basketball-attendance-analysis', 'Billetterie, météo et calendrier : pipeline Python et dashboard Plotly.'),
]

SKILLS = [
    ('IA générative', 'agents IA, RAG, LangChain, LLaMA 3.3, OpenAI, Claude API, Claude Code, Groq, Whisper, prompt engineering, analyse sémantique'),
    ('Machine learning', 'scikit-learn, Random Forest, régression, classification, PyTorch, TensorFlow/Keras'),
    ('Data & BI', 'Python (Pandas, NumPy), R, SQL, Matlab, Power BI, Tableau, Excel, Plotly, Matplotlib, Seaborn, ETL, statistiques'),
    ('Bases de données', 'PostgreSQL, MySQL, Oracle, JSONB, modélisation, migrations, web scraping, géocodage'),
    ('Web & API', 'FastAPI, Node.js/Express, SQLAlchemy, Pydantic, PHP, Java, React, Next.js, TypeScript, JavaScript, HTML/CSS, Supabase, WordPress'),
    ('Outils', 'Git, GitHub Actions, Docker, Vercel, Render, Fly.io, tests automatisés, Microsoft Office, Zapier, Hostinger, STM32, Tinkercad'),
    ('Notions', 'Scrum, ITIL, cybersécurité (Python), Microsoft 365, Supply Chain'),
]

FORMATION = [
    ('ECAM EPMI, Cergy-Pontoise', 'Bac +4 Convergence Énergie & Data, en alternance', '2024 – aujourd’hui'),
    ('Prépa Saint Jean, Douala', 'CPGE', '2022 – 2024'),
    ('Siantou, Yaoundé', 'BTS +1 Informatique', '2021 – 2022'),
]

CERTIFICATIONS = [
    ('Scrum Fundamentals Certified (SFC™)', 'SCRUMstudy', 'https://www.scrumstudy.com/certification/verify?type=SFC&number=1199635'),
    ('Introduction to Cybersecurity', 'Cisco', 'https://www.credly.com/badges/64b96def-f2f4-421f-8da6-84286dfb794b/linked_in_profile'),
    ('Oracle Database Explorer (95 %)', 'Oracle University', ''),
    ('Getting Started with Data', 'IBM SkillsBuild', 'https://www.credly.com/badges/84a16afb-78ed-46fb-aea2-3ace5f1526c3'),
    ('Data Science Job Simulation', 'BCG X · Forage', FORAGE + '/SKZxezskWgmFjRvj9/Tcz8gTtprzAS4xSoK_SKZxezskWgmFjRvj9_69d5227590814bf6c8cf9490_1788702917194_completion_certificate.pdf'),
    ('Data Science Job Simulation', 'British Airways · Forage', FORAGE + '/tMjbs76F526fF5v3G/NjynCWzGSaWXQCxSX_tMjbs76F526fF5v3G_69d5227590814bf6c8cf9490_1788662355460_completion_certificate.pdf'),
    ('GenAI Job Simulation', 'BCG · Forage', FORAGE + '/SKZxezskWgmFjRvj9/gabev3vXhuACr48eb_SKZxezskWgmFjRvj9_69d5227590814bf6c8cf9490_1789180877242_completion_certificate.pdf'),
    ('Data Visualisation Job Simulation', 'Tata · Forage', FORAGE + '/ifobHAoMjQs9s6bKS/MyXvBcppsW2FkNYCX_ifobHAoMjQs9s6bKS_69d5227590814bf6c8cf9490_1789194819516_completion_certificate.pdf'),
]


def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('"', '&quot;')


def link(href, text):
    return f'<a href="{esc(href)}">{esc(text)}</a>' if href else esc(text)


BODY_FONT = os.environ.get('CV_FONT', "'Helvetica Neue', Arial, sans-serif")


def figures(text):
    """Bolds the measurable results so a recruiter spots them at a glance."""
    return re.sub(r'(\+?\d[\d ]*(?:,\d+)?\+?(?: ?%| M| tables| tests| classes| datasets))', r'<strong>\1</strong>', esc(text))


def art():
    """The floating pitch of the welcome page, drawn as vectors."""
    iso = lambda dy: f'matrix(0.866 0.5 -0.866 0.5 92 {14 + dy})'
    slab = ''.join(f'<rect transform="{iso(d)}" width="150" height="96" fill="#c9bf9f"/>' for d in range(16, 0, -1))
    player = lambda x, y, skin: (
        f'<g transform="translate({x} {y})"><ellipse cx="0" cy="15" rx="7" ry="3" fill="#000" opacity=".2"/>'
        f'<path d="M-3 7 L-4 15 M3 7 L4 15" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'
        f'<rect x="-6" y="-5" width="12" height="14" rx="4" fill="#41444e"/><circle cx="0" cy="-10" r="5" fill="{skin}"/></g>'
    )
    return (
        '<svg class="art" viewBox="0 0 230 150" aria-hidden="true">' + slab
        + f'<g transform="{iso(0)}"><rect width="150" height="96" fill="#faf6ea"/>'
        '<rect x="8" y="8" width="134" height="80" fill="#3f9a4f"/>'
        '<g fill="#48a858"><rect x="8" y="8" width="22" height="80"/><rect x="52" y="8" width="23" height="80"/><rect x="97" y="8" width="22" height="80"/></g>'
        '<g fill="none" stroke="#faf6ea" stroke-width="1.6"><rect x="14" y="14" width="122" height="68"/><path d="M75 14 V82"/>'
        '<circle cx="75" cy="48" r="13"/><rect x="14" y="30" width="18" height="36"/><rect x="118" y="30" width="18" height="36"/></g></g>'
        + player(78, 62, '#5c3a27') + player(122, 70, '#eeb592') + player(104, 98, '#8d5a3b')
        + '<circle cx="134" cy="88" r="5.5" fill="#fff" stroke="#0b0d12" stroke-width="1"/><circle cx="134" cy="88" r="2" fill="#0b0d12"/></svg>'
    )


def build_html():
    experience = ''.join(
        f'<article><h3>{esc(r)}<time>{p}</time></h3><h4>{esc(c)}</h4><p>{figures(n)}</p></article>' for c, r, p, n in EXPERIENCE)
    rows = lambda items: ''.join(f'<p class="row"><b>{label}</b> · {text}</p>' for label, text in items)
    skills = rows((esc(n), esc(v)) for n, v in SKILLS)
    projects = rows((link(h, n), figures(d)) for n, h, d in PROJECTS)
    formation = ''.join(f'<article><h3>{esc(d)}<time>{p}</time></h3><h4>{esc(s)}</h4></article>' for s, d, p in FORMATION)
    certifications = ''.join(f'<li><b>{link(h, t)}</b> <span>— {esc(i)}</span></li>' for t, i, h in CERTIFICATIONS)
    return f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>CV — Ibrahima Poukone</title>
<style>
  @page {{ size: A4; margin: 0; }}
  * {{ box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }}
  body {{ position: relative; width: 210mm; height: 297mm; overflow: hidden; background: #fffdf7; color: #0b0d12; font: 10.3px/1.36 {BODY_FONT}; font-variant-ligatures: none; }}
  a {{ color: inherit; text-decoration: none; }}
  header {{ background: #2349ff; color: #faf6ea; padding: 22px 38px 15px; border-bottom: 5px solid #f2b83b; }}
  h1 {{ font: 700 41px/1 Georgia, serif; }}
  h1 em {{ font-weight: 400; }}
  .role {{ margin-top: 7px; font-size: 12.5px; font-weight: 700; letter-spacing: 0.02em; color: #ffd670; }}
  .contacts {{ margin-top: 10px; font-size: 10.4px; line-height: 1.7; }}
  .contacts i {{ font-style: normal; color: #ffd670; padding: 0 7px; }}
  .art {{ position: absolute; right: 30px; top: 16px; width: 178px; }}
  main {{ padding: 4px 38px 0; }}
  h2 {{ display: flex; align-items: center; gap: 9px; font: 700 13.5px/1.2 Georgia, serif; color: #1832b8; margin: 8px 0 4px; }}
  h2::before {{ content: ''; width: 4px; height: 14px; border-radius: 2px; background: #f2b83b; }}
  h2::after {{ content: ''; flex: 1; height: 1px; background: #cfd6f5; }}
  .lead {{ font-size: 10.6px; }}
  .timeline article {{ margin-left: 3px; padding: 0 0 3.5px 12px; border-left: 1.5px solid #cfd6f5; }}
  .timeline article:last-child {{ border-left-color: transparent; }}
  .timeline h3::before {{ content: ''; flex: none; align-self: center; width: 8px; height: 8px; margin: 0 -2px 0 -16.75px; border-radius: 50%; background: #2349ff; }}
  h3 {{ display: flex; align-items: baseline; gap: 10px; font-size: 10.9px; line-height: 1.3; }}
  h4 {{ font-size: 10.3px; font-weight: 700; color: #1832b8; }}
  time {{ margin-left: auto; font-size: 9.4px; font-weight: 700; color: #1832b8; background: #ece8da; border-radius: 9px; padding: 1px 9px; white-space: nowrap; }}
  .row {{ padding-left: 10px; text-indent: -10px; margin-bottom: 1px; }}
  .row b {{ color: #1832b8; }}
  ul {{ list-style: none; }}
  li {{ border-bottom: 1px solid #ece8da; }}
  li b {{ font-weight: 700; }}
  li span {{ color: #454a57; }}
  .more {{ color: #454a57; margin-top: 1px; }}
</style>
</head>
<body>
<header>
  <h1>Ibrahima <em>Poukone</em></h1>
  <p class="role">Data &amp; IA · Développement backend</p>
  <p class="contacts">
    <a href="mailto:ibrahimapoukone@gmail.com">ibrahimapoukone@gmail.com</a> <i>•</i> <a href="tel:+33759868722">+33 7 59 86 87 22</a> <i>•</i> Paris<br>
    <a href="https://linkedin.com/in/ibrahima-poukone-4701ba253">linkedin.com/in/ibrahima-poukone-4701ba253</a> <i>•</i> <a href="{GH}">github.com/POUKONE</a><br>
    Portfolio : <a href="https://poukone.github.io/portfolio_3D/">poukone.github.io/portfolio_3D</a>
  </p>
</header>
<main>
  <h2>Profil</h2>
  <p class="lead">Étudiant en Bac+4 Data &amp; IA, fort de 3 ans d’expérience en data et développement backend, et de plusieurs projets menés de bout en bout : machine learning appliqué, ingénierie de données et applications full-stack déployées en production.</p>
  <h2>Compétences</h2>{skills}
  <h2>Expérience professionnelle</h2><div class="timeline">{experience}</div>
  <h2>Projets</h2>{projects}
  <p class="more">Autres projets : BatiPro ERP, gestion des patients, Pac-Man, météo desktop.</p>
  <h2>Formation</h2><div class="timeline">{formation}</div>
  <h2>Certifications</h2><ul>{certifications}</ul>
  <h2>Langues et centres d’intérêt</h2>
  {rows([('Langues', 'Français (langue maternelle), anglais (professionnel), allemand (pratiqué)'), ('Centres d’intérêt', 'Football (AS AFC Clamart, défenseur central), mangas, musique')])}
</main>
{art()}
</body>
</html>
'''


def find_chrome():
    cache = os.path.expanduser('~/Library/Caches/ms-playwright')
    candidates = [
        os.environ.get('CHROME', ''),
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        *sorted(glob.glob(cache + '/chromium_headless_shell-*/*/chrome-headless-shell'), reverse=True),
        *sorted(glob.glob(cache + '/chromium_headless_shell-*/*/headless_shell'), reverse=True),
    ]
    for c in candidates:
        if c and os.access(c, os.X_OK):
            return c
    raise SystemExit('No Chromium found: set CHROME=/path/to/browser')


page = HERE / 'cv.html'
page.write_text(build_html(), encoding='utf-8')
with tempfile.TemporaryDirectory() as profile:
    subprocess.run([find_chrome(), '--headless', '--disable-gpu', f'--user-data-dir={profile}', '--no-pdf-header-footer',
                    f'--print-to-pdf={OUT}', page.as_uri()], check=True, capture_output=True, timeout=90)
print(OUT, OUT.stat().st_size, 'bytes')
