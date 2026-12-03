import { createRouter, createWebHistory } from 'vue-router'
import Accueil from '../views/Accueil.vue'
import Connexion from '../views/Connexion.vue'
import Favoris from '../views/Favoris.vue'
import Historique from '../views/Historique.vue'
import Pays from '../views/Pays.vue'
import Salon from '../views/Salon.vue'
import InfoSerie from '../views/InfoSerie.vue'
import Visionnage from '../views/Visionnage.vue'
import { chargerUtilisateur, utilisateur } from '../composables/useAuth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'accueil', component: Accueil },
    { path: '/connexion', name: 'connexion', component: Connexion },
    { path: '/favoris', name: 'favoris', component: Favoris, meta: { connexion: true } },
    { path: '/historique', name: 'historique', component: Historique, meta: { connexion: true } },
    { path: '/pays/:cle', name: 'pays', component: Pays },
    { path: '/salon/:code', name: 'salon', component: Salon, meta: { connexion: true } },
    { path: '/serie/:id', name: 'serie', component: InfoSerie },
    { path: '/serie/:id/regarder', name: 'visionnage', component: Visionnage },
  ],
})

// Les pages Favoris et Historique demandent d'être connecté
router.beforeEach(async (to) => {
  if (to.meta.connexion) {
    await chargerUtilisateur()
    if (!utilisateur.value) {
      return { path: '/connexion', query: { retour: to.fullPath } }
    }
  }
})

export default router
