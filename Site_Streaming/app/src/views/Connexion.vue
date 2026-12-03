<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getConfigAuth } from '../api'
import { useAuth } from '../composables/useAuth'

const route = useRoute()
const router = useRouter()
const { utilisateur, connexion, deconnexion } = useAuth()

const boutonGoogle = ref(null)
const erreur = ref('')

function chargerScriptGoogle() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve()
    const s = document.createElement('script')
    s.src = 'https://accounts.google.com/gsi/client'
    s.async = true
    s.onload = resolve
    s.onerror = () => reject(new Error('Script Google indisponible'))
    document.head.appendChild(s)
  })
}

async function apresGoogle({ credential }) {
  try {
    await connexion(credential)
    router.replace(route.query.retour || '/')
  } catch {
    erreur.value = 'La connexion a échoué. Réessaie dans un instant.'
  }
}

function retour() {
  if (window.history.length > 1) router.back()
  else router.push('/')
}

onMounted(async () => {
  if (utilisateur.value) return
  try {
    const { clientId } = await getConfigAuth()
    if (!clientId) {
      erreur.value = "La connexion Google n'est pas configurée sur le serveur."
      return
    }
    await chargerScriptGoogle()
    window.google.accounts.id.initialize({ client_id: clientId, callback: apresGoogle })
    window.google.accounts.id.renderButton(boutonGoogle.value, {
      theme: 'outline',
      size: 'large',
      shape: 'pill',
      text: 'signin_with',
      locale: 'fr',
      width: 360,
    })
  } catch {
    erreur.value = 'Impossible de charger la connexion Google.'
  }
})
</script>

<template>
  <div class="sm-fond page">
    <button class="sm-rond retour" aria-label="Retour" @click="retour">
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></svg>
    </button>

    <h1 class="sm-logo logo">StreamMe <span class="play">&#9654;</span></h1>

    <div class="carte">
      <div class="g-rond">
        <svg viewBox="0 0 48 48" width="62" height="62" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
          <path fill="#FBBC05" d="M10.5 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" />
          <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
        </svg>
      </div>

      <template v-if="!utilisateur">
        <h2>Connexion avec Google</h2>
        <p class="texte">Accédez à votre compte StreamMe<br />en un seul clic.</p>

        <div ref="boutonGoogle" class="bouton-google"></div>
        <p v-if="erreur" class="erreur" role="alert">{{ erreur }}</p>
      </template>

      <template v-else>
        <h2>Connecté</h2>
        <p class="texte">{{ utilisateur.nom || utilisateur.email }}</p>
        <div class="actions">
          <router-link to="/" class="sm-btn sm-btn--plein">Aller à l'accueil</router-link>
          <button class="sm-btn" @click="deconnexion">Se déconnecter</button>
        </div>
      </template>

      <p class="secure">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 1a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-1V6a5 5 0 0 0-5-5zm-3 8V6a3 3 0 1 1 6 0v3z" /></svg>
        Vos données sont sécurisées
      </p>
    </div>
  </div>
</template>

<style scoped>
.page {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 32px 20px 48px;
}
.retour {
  position: absolute;
  top: 28px;
  left: 28px;
}
.logo {
  margin: 8px 0 28px;
  font-size: clamp(2.6rem, 6vw, 4rem);
}
.play {
  color: var(--sm-violet-clair);
  font-size: 0.6em;
  text-shadow: none;
}
.carte {
  width: min(100%, 560px);
  padding: 0 32px 28px;
  text-align: center;
  background: linear-gradient(160deg, rgba(76, 29, 149, 0.5), rgba(20, 8, 40, 0.8));
  border: 1px solid var(--sm-bord);
  border-radius: 28px;
  box-shadow: 0 0 40px rgba(124, 31, 216, 0.25);
}
.g-rond {
  display: grid;
  place-items: center;
  width: 124px;
  height: 124px;
  margin: -34px auto 14px;
  background: #0d0719;
  border: 3px solid var(--sm-violet);
  border-radius: 50%;
  box-shadow: 0 0 28px rgba(168, 85, 247, 0.6);
}
h2 {
  margin: 0 0 8px;
  font-size: clamp(1.5rem, 3vw, 2rem);
}
.texte {
  margin: 0 0 24px;
  font-size: 1.1rem;
  opacity: 0.85;
}
.bouton-google {
  display: flex;
  justify-content: center;
  min-height: 44px;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: center;
}
.erreur {
  margin: 14px 0 0;
  color: #fca5a5;
}
.secure {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 28px 0 0;
  font-size: 0.9rem;
  opacity: 0.85;
}
.secure svg {
  color: var(--sm-violet-clair);
}
</style>
