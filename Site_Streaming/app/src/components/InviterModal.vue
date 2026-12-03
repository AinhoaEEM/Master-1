<script setup>
import { ref, watch, nextTick } from 'vue'

const props = defineProps({
  ouvert: { type: Boolean, default: false },
  titre: { type: String, default: 'Regarder ensemble' },
  bouton: { type: String, default: 'Lancer la séance' },
  occupe: { type: Boolean, default: false },
})
const emit = defineEmits(['fermer', 'valider'])

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const saisie = ref('')
const emails = ref([])
const erreur = ref('')
const champ = ref(null)

watch(
  () => props.ouvert,
  async (o) => {
    if (!o) return
    saisie.value = ''
    emails.value = []
    erreur.value = ''
    await nextTick()
    champ.value?.focus()
  }
)

function ajouter() {
  const mail = saisie.value.trim().toLowerCase()
  if (!mail) return
  if (!REGEX_EMAIL.test(mail)) {
    erreur.value = "Cette adresse e-mail n'est pas valide."
    return
  }
  if (emails.value.includes(mail)) {
    erreur.value = 'Cette adresse est déjà ajoutée.'
    return
  }
  if (emails.value.length >= 10) {
    erreur.value = 'Tu peux inviter 10 personnes au maximum.'
    return
  }
  emails.value.push(mail)
  saisie.value = ''
  erreur.value = ''
}

function retirer(mail) {
  emails.value = emails.value.filter((e) => e !== mail)
}

function valider() {
  // Ajoute l'adresse en cours de saisie si elle est valide
  if (saisie.value.trim()) ajouter()
  if (erreur.value || !emails.value.length) return
  emit('valider', [...emails.value])
}
</script>

<template>
  <div v-if="ouvert" class="voile" @click.self="emit('fermer')" @keydown.esc="emit('fermer')">
    <div class="modale" role="dialog" aria-modal="true" aria-labelledby="modale-titre">
      <h2 id="modale-titre">{{ titre }}</h2>
      <p class="texte">
        Invite quelqu'un avec son adresse Google. Dès qu'il est connecté à StreamMe, il reçoit
        l'invitation et rejoint ta séance : la lecture reste synchronisée.
      </p>

      <label class="champ">
        <span>Adresse Google de la personne</span>
        <div class="ligne">
          <input
            ref="champ"
            v-model="saisie"
            type="email"
            placeholder="prenom@gmail.com"
            autocomplete="off"
            @keydown.enter.prevent="ajouter"
          />
          <button type="button" class="sm-btn" @click="ajouter">Ajouter</button>
        </div>
      </label>
      <p v-if="erreur" class="erreur" role="alert">{{ erreur }}</p>

      <ul v-if="emails.length" class="puces">
        <li v-for="mail in emails" :key="mail">
          <span>{{ mail }}</span>
          <button type="button" :aria-label="`Retirer ${mail}`" @click="retirer(mail)">&times;</button>
        </li>
      </ul>

      <div class="actions">
        <button type="button" class="sm-btn" @click="emit('fermer')">Annuler</button>
        <button
          type="button"
          class="sm-btn sm-btn--plein"
          :disabled="occupe || (!emails.length && !saisie.trim())"
          @click="valider"
        >{{ bouton }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.voile {
  position: fixed;
  inset: 0;
  z-index: 900;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(0, 0, 0, 0.7);
}
.modale {
  width: min(520px, 100%);
  padding: 28px;
  color: #fff;
  font-family: 'Inter', system-ui, sans-serif;
  background: linear-gradient(160deg, rgba(76, 29, 149, 0.95), rgba(14, 6, 28, 0.98));
  border: 1px solid var(--sm-bord);
  border-radius: 24px;
  box-shadow: 0 0 40px rgba(124, 31, 216, 0.4);
}
h2 {
  margin: 0 0 8px;
  font-size: 1.6rem;
}
.texte {
  margin: 0 0 20px;
  line-height: 1.5;
  opacity: 0.85;
}
.champ span {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
}
.ligne {
  display: flex;
  gap: 10px;
}
.ligne input {
  flex: 1;
  min-width: 0;
  padding: 12px 14px;
  color: #fff;
  font: inherit;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid var(--sm-bord);
  border-radius: 12px;
}
.ligne input:focus-visible {
  outline: 2px solid var(--sm-violet-clair);
}
.ligne .sm-btn {
  padding: 10px 18px;
}
.erreur {
  margin: 8px 0 0;
  color: #fca5a5;
}
.puces {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 0;
  margin: 16px 0 0;
  list-style: none;
}
.puces li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px 6px 14px;
  background: rgba(138, 43, 226, 0.3);
  border-radius: 999px;
}
.puces button {
  width: 24px;
  height: 24px;
  color: #fff;
  font-size: 1.1rem;
  line-height: 1;
  cursor: pointer;
  background: rgba(255, 255, 255, 0.15);
  border: 0;
  border-radius: 50%;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}
.sm-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
