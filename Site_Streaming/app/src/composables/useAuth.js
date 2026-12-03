import { ref } from 'vue'
import { getMoi, connecterGoogle, deconnecter } from '../api'

export const utilisateur = ref(null)

let promesse = null
export function chargerUtilisateur() {
  if (!promesse) {
    promesse = getMoi()
      .then((u) => { utilisateur.value = u })
      .catch(() => { utilisateur.value = null })
  }
  return promesse
}

export function useAuth() {
  chargerUtilisateur()

  async function connexion(credential) {
    utilisateur.value = await connecterGoogle(credential)
  }

  async function deconnexion() {
    try { await deconnecter() } catch { /* on déconnecte quand même côté site */ }
    utilisateur.value = null
  }

  return { utilisateur, connexion, deconnexion }
}
