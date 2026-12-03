<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getSerie, creerSalon } from '../api'
import { useAuth } from '../composables/useAuth'
import { useFavoris } from '../composables/useFavoris'
import InviterModal from '../components/InviterModal.vue'

const route = useRoute()
const router = useRouter()
const { utilisateur } = useAuth()
const { estFavori, basculer } = useFavoris()

const serie = ref(null)
const erreur = ref('')

onMounted(async () => {
  try {
    serie.value = await getSerie(route.params.id)
  } catch {
    erreur.value = 'Série introuvable.'
  }
})

const acteurs = computed(() => (serie.value?.acteurs ?? []).slice(0, 6).map((a) => a.nom))

function retour() {
  router.push('/')
}

// Regarder ensemble : on invite par e-mail Google, puis on arrive dans la séance
const modaleOuverte = ref(false)
const creationEnCours = ref(false)

function ouvrirInvitation() {
  if (!utilisateur.value) {
    router.push({ path: '/connexion', query: { retour: route.fullPath } })
    return
  }
  modaleOuverte.value = true
}

async function lancerSeance(emails) {
  creationEnCours.value = true
  try {
    const { code } = await creerSalon(serie.value.episodes[0].id, emails)
    router.push(`/salon/${code}`)
  } catch {
    erreur.value = 'Impossible de lancer la séance. Réessaie dans un instant.'
    modaleOuverte.value = false
  } finally {
    creationEnCours.value = false
  }
}

async function basculerFavori() {
  if (!utilisateur.value) {
    router.push({ path: '/connexion', query: { retour: route.fullPath } })
    return
  }
  try {
    await basculer(serie.value.id)
  } catch {
    erreur.value = 'Impossible de modifier tes favoris.'
  }
}
</script>

<template>
  <div class="sm-fond page">
    <button class="sm-rond retour" aria-label="Retour" @click="retour">
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></svg>
    </button>

    <p v-if="erreur" class="message" role="alert">{{ erreur }}</p>

    <template v-if="serie">
      <div class="haut">
        <img v-if="serie.affiche" class="affiche" :src="serie.affiche" :alt="serie.titre" />

        <div class="infos">
          <h1 class="titre-serie">{{ serie.titre }}</h1>

          <section v-if="serie.resume">
            <div class="entete">
              <svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="9" width="18" height="12" rx="1.5" /><path d="m3 9 2-5 16 4-1 3" /><path d="M9 14h6M12 11v6" /></svg>
              <h2>Résumé</h2>
              <span class="entete__trait"></span>
            </div>
            <p class="resume">{{ serie.resume }}</p>
          </section>

          <div class="blocs">
            <div v-if="acteurs.length" class="bloc">
              <svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor"><circle cx="9" cy="8" r="3.5" /><path d="M2 20c0-4 3-6 7-6s7 2 7 6z" /><circle cx="17" cy="9" r="2.8" /><path d="M16 14c4 0 6 2 6 5h-5c0-2-.5-3.700-1-5z" /></svg>
              <div>
                <h3>Casting principal</h3>
                <p>{{ acteurs.join(', ') }}</p>
              </div>
            </div>
            <div v-if="serie.annee" class="bloc">
              <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
              <div>
                <h3>Année</h3>
                <p>{{ serie.annee }}</p>
              </div>
            </div>
            <div v-if="serie.pays_origine" class="bloc">
              <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></svg>
              <div>
                <h3>Origine</h3>
                <p>{{ serie.pays_origine }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="bas">
        <div class="tuile">
          <span>Saisons</span>
          <strong>{{ serie.nombre_saisons }}</strong>
        </div>
        <div v-if="serie.episodes.length" class="tuile">
          <span>Épisodes</span>
          <strong>{{ serie.episodes.length }}</strong>
        </div>

        <div class="actions">
          <router-link
            v-if="serie.episodes.length"
            :to="`/serie/${serie.id}/regarder`"
            class="sm-btn sm-btn--plein"
          >
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
            Regarder
          </router-link>
          <button v-if="serie.episodes.length" class="sm-btn" @click="ouvrirInvitation">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><circle cx="9" cy="8" r="3.5" /><path d="M2 20c0-4 3-6 7-6s7 2 7 6z" /><circle cx="17" cy="9" r="2.8" /><path d="M16 14c4 0 6 2 6 5h-5c0-2-.5-3.700-1-5z" /></svg>
            Regarder ensemble
          </button>
          <button class="sm-btn" @click="basculerFavori">
            <svg viewBox="0 0 24 24" width="22" height="22" :fill="estFavori(serie.id) ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" /></svg>
            {{ estFavori(serie.id) ? 'Retirer des favoris' : 'Ajouter aux favoris' }}
          </button>
        </div>
      </div>

      <InviterModal
        :ouvert="modaleOuverte"
        :occupe="creationEnCours"
        @fermer="modaleOuverte = false"
        @valider="lancerSeance"
      />
    </template>

    <p v-else-if="!erreur">Chargement…</p>
  </div>
</template>

<style scoped>
.page {
  position: relative;
  padding: 36px clamp(20px, 5vw, 64px) 56px;
}
.retour {
  margin-bottom: 20px;
}
.message {
  color: #fca5a5;
}
.haut {
  display: flex;
  flex-wrap: wrap;
  gap: 40px;
}
.affiche {
  flex: 0 0 auto;
  width: min(100%, 360px);
  height: fit-content;
  border: 3px solid var(--sm-violet);
  border-radius: 22px;
  box-shadow: 0 0 36px rgba(168, 85, 247, 0.5);
}
.infos {
  flex: 1;
  min-width: 280px;
}
.titre-serie {
  margin: 0 0 18px;
  font-size: clamp(1.8rem, 3.5vw, 2.8rem);
}
.entete {
  display: flex;
  align-items: center;
  gap: 18px;
  color: var(--sm-violet-clair);
}
.entete h2 {
  margin: 0;
  color: #fff;
  font-size: 1.8rem;
}
.entete__trait {
  flex: 1;
  height: 2px;
  background: linear-gradient(90deg, var(--sm-violet), transparent);
}
.resume {
  max-width: 62ch;
  margin: 16px 0 28px;
  font-size: 1.15rem;
  line-height: 1.55;
}
.blocs {
  display: flex;
  flex-wrap: wrap;
  gap: 0;
}
.bloc {
  display: flex;
  gap: 14px;
  padding: 0 28px;
  color: var(--sm-violet-clair);
}
.bloc:first-child {
  padding-left: 0;
}
.bloc + .bloc {
  border-left: 2px solid rgba(168, 85, 247, 0.5);
}
.bloc h3 {
  margin: 0 0 6px;
  font-size: 1.3rem;
}
.bloc p {
  margin: 0;
  max-width: 24ch;
  color: #fff;
  font-size: 1.1rem;
  line-height: 1.45;
}

.bas {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 20px;
  margin-top: 32px;
}
.tuile {
  display: flex;
  flex-direction: column;
  min-width: 170px;
  padding: 14px 24px;
  background: var(--sm-carte);
  border: 2px solid var(--sm-bord);
  border-radius: 20px;
}
.tuile span {
  font-weight: 600;
}
.tuile strong {
  font-size: 2.4rem;
  line-height: 1.1;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-left: auto;
}

@media (max-width: 700px) {
  .bloc { padding: 12px 0; }
  .bloc + .bloc { border-left: 0; border-top: 2px solid rgba(168, 85, 247, 0.5); }
  .blocs { flex-direction: column; }
  .actions { margin-left: 0; }
}
</style>
