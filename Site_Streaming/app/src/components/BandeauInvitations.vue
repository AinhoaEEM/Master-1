<script setup>
import { useRouter } from 'vue-router'
import { useInvitations } from '../composables/useInvitations'

const router = useRouter()
const { invitations, retirer } = useInvitations()

function rejoindre(invitation) {
  retirer(invitation.code)
  router.push(`/salon/${invitation.code}`)
}
</script>

<template>
  <div v-if="invitations.length" class="bandeaux" aria-live="polite">
    <div v-for="i in invitations" :key="i.code" class="bandeau" role="alert">
      <svg class="bandeau__icone" viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true"><circle cx="9" cy="8" r="3.5" /><path d="M2 20c0-4 3-6 7-6s7 2 7 6z" /><circle cx="17" cy="9" r="2.8" /><path d="M16 14c4 0 6 2 6 5h-5c0-2-.5-3.700-1-5z" /></svg>
      <p>
        <strong>{{ i.hote }}</strong> vous invite à regarder <strong>{{ i.serieTitre }}</strong> ensemble.
      </p>
      <div class="bandeau__actions">
        <button class="sm-btn sm-btn--plein" @click="rejoindre(i)">Rejoindre</button>
        <button class="sm-btn" @click="retirer(i.code, true)">Refuser</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bandeaux {
  position: fixed;
  top: 16px;
  left: 50%;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: min(640px, calc(100vw - 24px));
  transform: translateX(-50%);
}
.bandeau {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  padding: 14px 18px;
  color: #fff;
  font-family: 'Inter', system-ui, sans-serif;
  background: linear-gradient(160deg, rgba(76, 29, 149, 0.96), rgba(20, 8, 40, 0.97));
  border: 1px solid var(--sm-violet-clair);
  border-radius: 18px;
  box-shadow: 0 0 30px rgba(168, 85, 247, 0.5);
}
.bandeau__icone {
  flex: 0 0 auto;
  color: var(--sm-violet-clair);
}
.bandeau p {
  flex: 1 1 220px;
  margin: 0;
}
.bandeau__actions {
  display: flex;
  gap: 10px;
}
.bandeau__actions .sm-btn {
  padding: 8px 18px;
}
</style>
