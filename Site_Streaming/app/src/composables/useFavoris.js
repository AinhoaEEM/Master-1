import { ref, watch } from 'vue'
import { getFavoris, ajouterFavori, retirerFavori } from '../api'
import { utilisateur } from './useAuth'

const ids = ref([])

async function rafraichir() {
  try {
    ids.value = (await getFavoris()).map((s) => s.id)
  } catch {
    ids.value = []
  }
}

// Recharge les favoris quand l'utilisateur se connecte, les vide quand il se déconnecte
watch(
  utilisateur,
  (u) => {
    if (u) rafraichir()
    else ids.value = []
  },
  { immediate: true }
)

export function useFavoris() {
  const estFavori = (id) => ids.value.includes(Number(id))

  async function basculer(id) {
    const n = Number(id)
    if (estFavori(n)) {
      await retirerFavori(n)
      ids.value = ids.value.filter((f) => f !== n)
    } else {
      await ajouterFavori(n)
      ids.value = [...ids.value, n]
    }
  }

  return { ids, estFavori, basculer, rafraichir }
}
