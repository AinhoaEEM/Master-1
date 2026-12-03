<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'

defineProps({
  titre: { type: String, required: true },
  sousTitre: { type: String, default: '' },
})

const router = useRouter()
const { utilisateur, deconnexion } = useAuth()
const menuProfil = ref(false)

const initiale = computed(() =>
  (utilisateur.value?.nom || utilisateur.value?.email || '?').charAt(0).toUpperCase()
)

async function seDeconnecter() {
  menuProfil.value = false
  await deconnexion()
  router.push('/')
}
</script>

<template>
  <div class="sm-fond cadre">
    <aside class="barre">
      <router-link to="/" class="sm-logo barre__logo">StreamMe <span class="play">&#9654;</span></router-link>

      <nav class="barre__nav" aria-label="Navigation principale">
        <router-link to="/" class="lien">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M12 3 2 12h3v8h5v-5h4v5h5v-8h3z" /></svg>
          <span>Accueil</span>
        </router-link>
        <router-link to="/favoris" class="lien">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" /></svg>
          <span>Favoris</span>
        </router-link>
        <router-link to="/historique" class="lien">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l3 2" /></svg>
          <span>Historique</span>
        </router-link>
      </nav>
    </aside>

    <section class="contenu">
      <header class="contenu__entete">
        <div class="titre">
          <span class="titre__icone"><slot name="icone" /></span>
          <div>
            <h1>{{ titre }}</h1>
            <p v-if="sousTitre">{{ sousTitre }}</p>
          </div>
          <span class="titre__trait"></span>
        </div>

        <div v-if="utilisateur" class="profil">
          <button class="profil__bouton" aria-label="Mon compte" @click="menuProfil = !menuProfil">
            <img v-if="utilisateur.photo" :src="utilisateur.photo" alt="" referrerpolicy="no-referrer" />
            <span v-else>{{ initiale }}</span>
          </button>
          <div v-if="menuProfil" class="profil__menu">
            <p>{{ utilisateur.nom || utilisateur.email }}</p>
            <button class="profil__sortie" @click="seDeconnecter">Se déconnecter</button>
          </div>
        </div>
      </header>

      <slot />
    </section>
  </div>
</template>

<style scoped>
.cadre {
  display: flex;
}
.barre {
  flex: 0 0 240px;
  padding: 28px 18px;
  border-right: 1px solid rgba(168, 85, 247, 0.25);
}
.barre__logo {
  display: block;
  margin: 0 0 48px 10px;
  font-size: 2rem;
}
.play {
  color: var(--sm-violet-clair);
  font-size: 1.2rem;
  text-shadow: none;
}
.barre__nav {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.lien {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 18px;
  color: #fff;
  font-size: 1.05rem;
  text-decoration: none;
  border: 2px solid transparent;
  border-radius: 16px;
}
.lien svg {
  color: var(--sm-violet-clair);
}
.lien:hover {
  background: rgba(138, 43, 226, 0.15);
}
.lien.router-link-active {
  font-weight: 700;
  background: rgba(138, 43, 226, 0.25);
  border-color: var(--sm-violet-clair);
  box-shadow: 0 0 18px rgba(168, 85, 247, 0.35);
}

.contenu {
  flex: 1;
  min-width: 0;
  padding: 28px 40px 48px;
}
.contenu__entete {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 32px;
}
.titre {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 18px;
}
.titre__icone {
  color: var(--sm-violet-clair);
  display: grid;
}
.titre h1 {
  margin: 0;
  font-size: clamp(1.6rem, 3vw, 2.4rem);
}
.titre p {
  margin: 6px 0 0;
  font-size: 0.95rem;
  opacity: 0.85;
}
.titre__trait {
  flex: 1;
  height: 2px;
  min-width: 40px;
  background: linear-gradient(90deg, var(--sm-violet), transparent);
}

.profil {
  position: relative;
}
.profil__bouton {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  overflow: hidden;
  color: #fff;
  font-size: 1.2rem;
  font-weight: 700;
  cursor: pointer;
  background: linear-gradient(135deg, #7c1fd8, #a855f7);
  border: 0;
  border-radius: 50%;
}
.profil__bouton img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.profil__menu {
  position: absolute;
  right: 0;
  top: 58px;
  z-index: 5;
  min-width: 200px;
  padding: 14px;
  background: #12091f;
  border: 1px solid var(--sm-bord);
  border-radius: 14px;
}
.profil__menu p {
  margin: 0 0 10px;
  font-size: 0.9rem;
  word-break: break-word;
}
.profil__sortie {
  width: 100%;
  padding: 8px;
  color: #fff;
  font: inherit;
  cursor: pointer;
  background: rgba(138, 43, 226, 0.2);
  border: 1px solid var(--sm-bord);
  border-radius: 10px;
}

@media (max-width: 760px) {
  .cadre { flex-direction: column; }
  .barre {
    flex: none;
    padding: 14px 16px;
    border-right: 0;
    border-bottom: 1px solid rgba(168, 85, 247, 0.25);
  }
  .barre__logo { margin: 0 0 12px; font-size: 1.6rem; }
  .barre__nav { flex-direction: row; gap: 8px; overflow-x: auto; }
  .lien { padding: 10px 14px; font-size: 0.95rem; }
  .contenu { padding: 20px 16px 40px; }
}
</style>
