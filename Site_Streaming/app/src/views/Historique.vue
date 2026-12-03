<script setup>
import { ref, onMounted } from 'vue'
import { getHistorique, supprimerHistorique, viderHistorique } from '../api'
import SidebarLayout from '../components/SidebarLayout.vue'

const lignes = ref([])
const charge = ref(false)
const erreur = ref('')

onMounted(async () => {
  try {
    lignes.value = await getHistorique()
  } catch {
    erreur.value = "Impossible de charger l'historique."
  } finally {
    charge.value = true
  }
})

function pourcentage(l) {
  if (!l.duree_secondes) return null
  return Math.min(100, Math.round((l.position_secondes / l.duree_secondes) * 100))
}

function temps(secondes) {
  const m = Math.floor(secondes / 60)
  const s = String(secondes % 60).padStart(2, '0')
  return `${m}:${s}`
}

async function supprimer(l) {
  try {
    await supprimerHistorique(l.episode_id)
    lignes.value = lignes.value.filter((x) => x.episode_id !== l.episode_id)
  } catch {
    erreur.value = 'Impossible de supprimer cette entrée.'
  }
}

async function toutEffacer() {
  if (!window.confirm("Effacer tout l'historique ?")) return
  try {
    await viderHistorique()
    lignes.value = []
  } catch {
    erreur.value = "Impossible d'effacer l'historique."
  }
}
</script>

<template>
  <SidebarLayout
    titre="Mon Historique"
    sous-titre="Reprenez là où vous avez arrêté ou retrouvez vos séries regardées."
  >
    <template #icone>
      <svg viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l3 2" /></svg>
    </template>

    <p v-if="erreur" class="message" role="alert">{{ erreur }}</p>

    <template v-if="charge">
      <p v-if="!lignes.length && !erreur" class="vide">Tu n'as encore rien regardé.</p>

      <ul class="liste">
        <li v-for="l in lignes" :key="l.episode_id" class="ligne">
          <router-link :to="`/serie/${l.serie_id}`" class="ligne__affiche">
            <img v-if="l.affiche" :src="l.affiche" :alt="l.titre" />
          </router-link>

          <div class="ligne__texte">
            <h2>{{ l.titre }}</h2>
            <p>
              Saison {{ l.saison }} • Épisode {{ l.numero }}<span v-if="l.episode_titre"> – {{ l.episode_titre }}</span>
            </p>

            <div v-if="pourcentage(l) !== null" class="progression">
              <div class="progression__piste">
                <div class="progression__barre" :style="{ width: pourcentage(l) + '%' }"></div>
              </div>
              <span>{{ pourcentage(l) }}%</span>
            </div>
            <p v-else-if="l.position_secondes > 0" class="reprise">Reprise à {{ temps(l.position_secondes) }}</p>
          </div>

          <router-link
            :to="`/serie/${l.serie_id}/regarder?episode=${l.episode_id}`"
            class="sm-rond"
            :aria-label="`Reprendre ${l.titre}`"
          >
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
          </router-link>
          <button class="corbeille" :aria-label="`Supprimer ${l.titre} de l'historique`" @click="supprimer(l)">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="m6 6 1 14h10l1-14" /><path d="M10 10v6M14 10v6" /></svg>
          </button>
        </li>
      </ul>

      <div v-if="lignes.length" class="pied">
        <button class="sm-btn" @click="toutEffacer">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="m6 6 1 14h10l1-14" /></svg>
          Effacer tout l'historique
        </button>
      </div>
    </template>
  </SidebarLayout>
</template>

<style scoped>
.liste {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 0;
  margin: 0;
  list-style: none;
}
.ligne {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 10px 18px 10px 10px;
  background: var(--sm-carte);
  border: 1px solid rgba(168, 85, 247, 0.25);
  border-radius: 18px;
}
.ligne__affiche {
  flex: 0 0 auto;
  width: 130px;
  height: 100px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
}
.ligne__affiche img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.ligne__texte {
  flex: 1;
  min-width: 0;
}
.ligne__texte h2 {
  margin: 0 0 4px;
  font-size: 1.25rem;
}
.ligne__texte p {
  margin: 0;
  font-size: 0.95rem;
  opacity: 0.85;
}
.progression {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 14px;
}
.progression__piste {
  flex: 0 1 260px;
  height: 8px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.12);
  border-radius: 999px;
}
.progression__barre {
  height: 100%;
  background: linear-gradient(90deg, #7c1fd8, #c77dff);
  border-radius: 999px;
}
.progression span {
  font-size: 0.9rem;
}
.reprise {
  margin-top: 10px !important;
}
.corbeille {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  color: var(--sm-violet-clair);
  cursor: pointer;
  background: none;
  border: 0;
}
.corbeille:hover {
  color: #fff;
}
.pied {
  display: flex;
  justify-content: center;
  margin-top: 28px;
}
.vide,
.message {
  margin: 0 0 16px;
}
.message {
  color: #fca5a5;
}

@media (max-width: 600px) {
  .ligne { flex-wrap: wrap; }
  .ligne__affiche { width: 100px; height: 80px; }
  .ligne__texte { flex-basis: calc(100% - 130px); }
}
</style>
