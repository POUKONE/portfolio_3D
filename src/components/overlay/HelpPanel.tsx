import { Title } from '../Title'
export function HelpPanel() {
  return (
    <div>
      <span className="tag">Officiel de Match</span>
      <Title>Comment Naviguer</Title>
      <p style={{ marginBottom: 18 }}>Quelques conseils de l'arbitre avant le coup d'envoi.</p>
      <div className="stat-row">
        <span>Menu du bas</span>
        <span>Va directement à une section ou suis la visite</span>
      </div>
      <div className="stat-row">
        <span>Clavier</span>
        <span>← → pour avancer, Échap pour fermer</span>
      </div>
      <div className="stat-row">
        <span>Joueurs</span>
        <span>Clique sur l'un d'eux pour ouvrir une section</span>
      </div>
      <div className="stat-row">
        <span>But lointain</span>
        <span>Tire dedans pour me contacter</span>
      </div>
      <div className="stat-row">
        <span>Icônes HUD</span>
        <span>Infos, son, jour / nuit</span>
      </div>
    </div>
  )
}
