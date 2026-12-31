import { useState } from 'react';
import { Champ, Liste } from './Champ.jsx';

const ETAPES = [
  ['Profil personnel', 'Informations personnelles', 'Renseignez vos coordonnées pour commencer.'],
  ['Connexion', 'Connexion', 'Créez votre mot de passe.'],
  ['Formation', 'Formation', 'Choisissez votre formation.'],
  ['Confirmation', 'Confirmation', 'Vérifiez vos informations.'],
];
const VIDE = { prenom: '', nom: '', email: '', tel: '', naissance: '', genre: '', ville: '',
  adresse: '', mdp: '', mdp2: '', formation: '', niveau: '', ok: false };
const NOMS = { prenom: 'Prénom', nom: 'Nom', email: 'Email', tel: 'Téléphone', naissance: 'Date de naissance',
  genre: 'Genre', ville: 'Ville', adresse: 'Adresse', formation: 'Formation', niveau: 'Niveau' };

function calculerAge(date) {
  const n = new Date(date), a = new Date();
  const passe = a >= new Date(a.getFullYear(), n.getMonth(), n.getDate());
  return a.getFullYear() - n.getFullYear() - (passe ? 0 : 1);
}

function lire() {
  try { return JSON.parse(localStorage.getItem('inscriptions')) || []; }
  catch { return []; }
}

function Resume({ data }) {
  return (
    <dl>
      {Object.entries(NOMS).flatMap(([cle, nom]) => [
        <dt key={cle}>{nom}</dt>, <dd key={cle + 'v'}>{data[cle] || '—'}</dd>,
      ])}
    </dl>
  );
}

export default function App() {
  const [etape, setEtape] = useState(0);
  const [data, setData] = useState(VIDE);
  const [liste, setListe] = useState(lire);
  const [photo, setPhoto] = useState('JPG ou PNG · 2 Mo maximum');
  const [fenetre, setFenetre] = useState(null); 

  const champ = name => ({
    name,
    value: data[name],
    onChange: e => setData({ ...data, [name]: e.target.value }),
  });

  function reinitialiser() {
    setData(VIDE);
    setEtape(0);
    setPhoto('JPG ou PNG · 2 Mo maximum');
  }

  function choisirPhoto(e) {
    const f = e.target.files[0];
    if (!f) return;
    const ok = ['image/png', 'image/jpeg'].includes(f.type) && f.size <= 2 * 1024 * 1024;
    setPhoto(ok ? f.name : 'Fichier refusé : JPG ou PNG, 2 Mo maximum');
  }


  function envoyer(e) {
    e.preventDefault();
    if (etape < 3) return setEtape(etape + 1);
    const { mdp, mdp2, ok, ...inscription } = data; 
    const nouvelle = [...liste, inscription];
    localStorage.setItem('inscriptions', JSON.stringify(nouvelle));
    setListe(nouvelle);
    reinitialiser();
    setFenetre('succes');
  }

  return (
    <>
      <header>
        <div className="logo"><span>≋</span> Forma</div>
        <button type="button" className="link" onClick={() => setFenetre('liste')}>Inscriptions ({liste.length})</button>
      </header>

      <main>
        <aside>
          <p className="tag">ESPACE CANDIDAT</p>
          <h1>Inscription<br />en ligne</h1>
          <ol>
            {ETAPES.map(([nom], i) => <li key={nom} className={i === etape ? 'actif' : ''}>{nom}</li>)}
          </ol>
          <i className="soleil" /><i className="v1" /><i className="v2" /><i className="v3" />
        </aside>

        <form id="form" onSubmit={envoyer}>
          <p className="tag">ÉTAPE 0{etape + 1} / 04</p>
          <h2>{ETAPES[etape][1]}</h2>
          <p className="intro">{ETAPES[etape][2]}</p>

          {etape === 0 && (
            <div className="grille">
              <Champ label="Prénom" {...champ('prenom')} />
              <Champ label="Nom" {...champ('nom')} />
              <small className="large">Nom complet · {`${data.prenom} ${data.nom}`.trim() || '—'}</small>
              <Champ label="Adresse email" type="email" {...champ('email')} />
              <Champ label="Téléphone" type="tel" pattern="0[5-7][0-9]{8}" title="10 chiffres, ex : 0612345678" {...champ('tel')} />
              <Champ label={'Date de naissance' + (data.naissance ? ` · ${calculerAge(data.naissance)} ans` : '')} type="date" max={new Date().toISOString().slice(0, 10)} {...champ('naissance')} />
              <fieldset>
                <legend>Genre</legend>
                <div className="radios">
                  {['Homme', 'Femme'].map(g => (
                    <label key={g}>
                      <input type="radio" required {...champ('genre')} value={g} checked={data.genre === g} /> {g}
                    </label>
                  ))}
                </div>
              </fieldset>
              <Liste label="Ville" options={['Agadir', 'Inezgane', 'Aït Melloul', 'Casablanca', 'Rabat', 'Marrakech']} {...champ('ville')} />
              <label>Adresse (facultatif)
                <textarea maxLength={200} {...champ('adresse')} />
                <small>{data.adresse.length} / 200</small>
              </label>
              <label className="photo large">
                <span><b>Photo de profil (facultatif)</b><small>{photo}</small></span>
                <strong>Parcourir</strong>
                <input type="file" accept="image/png,image/jpeg" hidden onChange={choisirPhoto} />
              </label>
            </div>
          )}

          {etape === 1 && (
            <div className="grille">
              <Champ label="Mot de passe" type="password" minLength={8} {...champ('mdp')} />
              <Champ label="Confirmer le mot de passe" type="password" pattern={data.mdp.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&')} title="Les deux mots de passe doivent être identiques" {...champ('mdp2')} />
            </div>
          )}

          {etape === 2 && (
            <div className="grille">
              <Liste label="Formation" options={['Développement digital', 'Infrastructure digitale', 'Gestion des entreprises', 'Design graphique']} {...champ('formation')} />
              <Liste label="Niveau d’études" options={['Niveau bac', 'Baccalauréat', 'Bac +2 ou plus']} {...champ('niveau')} />
            </div>
          )}

          {etape === 3 && (
            <>
              <Resume data={data} />
              <label className="check">
                <input type="checkbox" required checked={data.ok} onChange={e => setData({ ...data, ok: e.target.checked })} />
                Je confirme que ces informations sont exactes.
              </label>
            </>
          )}

          <footer>
            <button type="button" className="link" onClick={reinitialiser}>↺ Réinitialiser</button>
            <button type="button" className="link" onClick={() => setFenetre('apercu')}>◉ Prévisualiser</button>
            {etape > 0 && <button type="button" className="link" onClick={() => setEtape(etape - 1)}>← Retour</button>}
            <button className="principal">{etape === 3 ? 'Confirmer' : 'Continuer →'}</button>
          </footer>
        </form>
      </main>

      {fenetre && (
        <dialog ref={d => d && !d.open && d.showModal()} onClose={() => setFenetre(null)}>
          {fenetre === 'apercu' && <Resume data={data} />}
          {fenetre === 'succes' && <p>Inscription enregistrée.</p>}
          {fenetre === 'liste' && (liste.length
            ? liste.map((i, n) => <p key={n}>{i.prenom} {i.nom} : {i.formation}</p>)
            : <p>Aucune inscription.</p>)}
          <form method="dialog"><button className="principal">Fermer</button></form>
        </dialog>
      )}
    </>
  );
}
