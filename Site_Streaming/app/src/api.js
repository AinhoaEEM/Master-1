async function requete(url, options = {}) {
  const r = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!r.ok) {
    const e = new Error(`Erreur ${r.status}`)
    e.status = r.status
    throw e
  }
  return r.json()
}

const corps = (donnees) => JSON.stringify(donnees)

// Catalogue
export const getSeries = () => requete('/api/series')
export const getTop = () => requete('/api/series/top')
export const getSerie = (id) => requete(`/api/series/${id}`)
export const getEpisode = (id) => requete(`/api/episodes/${id}`)

// Connexion
export const getConfigAuth = () => requete('/api/auth/config')
export const getMoi = () => requete('/api/auth/me')
export const connecterGoogle = (credential) =>
  requete('/api/auth/google', { method: 'POST', body: corps({ credential }) })
export const deconnecter = () => requete('/api/auth/logout', { method: 'POST' })

// Favoris
export const getFavoris = () => requete('/api/favoris')
export const ajouterFavori = (serieId) => requete(`/api/favoris/${serieId}`, { method: 'PUT' })
export const retirerFavori = (serieId) => requete(`/api/favoris/${serieId}`, { method: 'DELETE' })

// Historique
export const getHistorique = () => requete('/api/historique')
export const enregistrerPosition = (episodeId, position_secondes, duree_secondes) =>
  requete(`/api/historique/${episodeId}`, {
    method: 'PUT',
    body: corps({ position_secondes, duree_secondes }),
  })
export const supprimerHistorique = (episodeId) =>
  requete(`/api/historique/${episodeId}`, { method: 'DELETE' })
export const viderHistorique = () => requete('/api/historique', { method: 'DELETE' })

// Regarder ensemble
export const creerSalon = (episodeId, emails) =>
  requete('/api/salons', { method: 'POST', body: corps({ episodeId, emails }) })
export const getSalon = (code) => requete(`/api/salons/${code}`)
export const inviterSalon = (code, emails) =>
  requete(`/api/salons/${code}/invitations`, { method: 'POST', body: corps({ emails }) })
export const fermerSalon = (code) => requete(`/api/salons/${code}`, { method: 'DELETE' })
export const getInvitations = () => requete('/api/salons/invitations')
