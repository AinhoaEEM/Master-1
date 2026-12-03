<script setup>
import { ref, onMounted } from 'vue'
import { getFavoris, retirerFavori } from '../api'
import SidebarLayout from '../components/SidebarLayout.vue'

const favoris = ref([])
const charge = ref(false)
const erreur = ref('')

onMounted(async () => {
  try {
    favoris.value = await getFavoris()
  } catch {
    erreur.value = 'Impossible de charger tes favoris.'
  } finally {
    charge.value = true
  }
})

async function retirer(serie) {
  try {
    await retirerFavori(serie.id)
    favoris.value = favoris.value.filter((s) => s.id !== serie.id)
  } catch {
    erreur.value = 'Impossible de retirer ce favori.'
  }
}

const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`

function details(s) {
  const morceaux = []
  if (s.nombre_saisons) morceaux.push(pluriel(s.nombre_saisons, 'saison'))
  if (s.nombre_episodes) morceaux.push(pluriel(s.nombre_episodes, 'épisode'))
  return morceaux.join(' • ')
}
</script>

<template>
  <SidebarLayout titre="Mes favoris">
    <template #icone>
      <svg viewBox="0 0 24 24" width="54" height="54" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" /></svg>
    </template>

    <p v-if="erreur" class="message" role="alert">{{ erreur }}</p>

    <div v-if="charge" class="grille">
      <article v-for="s in favoris" :key="s.id" class="carte">
        <router-link :to="`/serie/${s.id}`" class="carte__lien">
          <img v-if="s.affiche" :src="s.affiche" :alt="s.titre" class="carte__affiche" />
          <div v-else class="carte__affiche carte__affiche--vide"></div>
          <h2>{{ s.titre }}</h2>
          <p v-if="details(s)">{{ details(s) }}</p>
        </router-link>
        <button class="etoile" :aria-label="`Retirer ${s.titre} des favoris`" @click="retirer(s)">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" /></svg>
        </button>
      </article>

      <router-link to="/" class="decouvrir">
        <span class="decouvrir__plus">+</span>
        <span>Découvrir d'autres séries</span>
      </router-link>
    </div>
  </SidebarLayout>
</template>

<style scoped>
.grille {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 28px 24px;
}
.carte {
  position: relative;
}
.carte__lien {
  display: block;
  color: #fff;
  text-decoration: none;
}
.carte__affiche {
  display: block;
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  border: 2px solid var(--sm-bord);
  border-radius: 20px;
  box-shadow: 0 0 22px rgba(124, 31, 216, 0.25);
  transition: transform 0.2s, box-shadow 0.2s;
}
.carte__affiche--vide {
  background: var(--sm-carte);
}
.carte__lien:hover .carte__affiche {
  transform: translateY(-4px);
  box-shadow: 0 0 30px rgba(168, 85, 247, 0.5);
}
.carte h2 {
  margin: 12px 0 2px;
  font-size: 1.05rem;
}
.carte p {
  margin: 0;
  font-size: 0.9rem;
  opacity: 0.8;
}
.etoile {
  position: absolute;
  top: 0;
  right: 0;
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  color: var(--sm-violet-clair);
  cursor: pointer;
  background: rgba(10, 4, 24, 0.7);
  border: 0;
  border-radius: 0 20px 0 14px;
}
.etoile:hover {
  color: #fff;
}
.decouvrir {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 190px;
  aspect-ratio: 1 / 1;
  color: var(--sm-violet-clair);
  font-weight: 600;
  text-align: center;
  text-decoration: none;
  background: var(--sm-carte);
  border: 2px solid var(--sm-bord);
  border-radius: 20px;
}
.decouvrir:hover {
  background: rgba(138, 43, 226, 0.18);
}
.decouvrir__plus {
  font-size: 3rem;
  line-height: 1;
}
.message {
  color: #fca5a5;
}
</style>
