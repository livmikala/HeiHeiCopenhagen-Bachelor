<script setup lang="ts">
import { ref } from 'vue'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import { usePatternSearch } from '@/composables/usePatternSearch'
import { calculateTotalMeters } from '@/utils/yarnCalculations'
import { validateGauge } from '@/utils/yarnValidation'
import type { Yarn } from '@/types/Yarn'

//AI-assisteret udvikling af lokal lagring og indlæsning af garnlager (OpenAI 2026, Bilag 15.4.1)

const savedYarn = ref<Yarn[]>(JSON.parse(localStorage.getItem('savedYarn') || '[]'))

//AI-assisteret refaktorering af søgefunktionalitet (OpenAI 2026, Bilag 15.10)

const { findPatterns, isLoading, loadingYarn, searchError } = usePatternSearch()

const editingIndex = ref<number | null>(null)
const editingYarn = ref<Yarn | null>(null)
const validationError = ref('')

function deleteYarn(index: number) {
  if (!window.confirm('Er du sikker på, at du vil slette dette garn?')) return

  savedYarn.value.splice(index, 1)
  localStorage.setItem('savedYarn', JSON.stringify(savedYarn.value))
}

function editYarn(index: number) {
  validationError.value = ''
  editingIndex.value = index
  editingYarn.value = { ...savedYarn.value[index]! }
}
function saveEditedYarn() {
  if (editingIndex.value === null || editingYarn.value === null) return

  validationError.value = ''

  if (!validateGauge(editingYarn.value.gauge)) {
    validationError.value = 'Indtast en gyldig strikkefasthed, f.eks. 28 eller 28-30'
    return
  }

  const { grams, meters, gramsPerSkein } = editingYarn.value

  if (
    !Number.isInteger(grams) ||
    !Number.isInteger(meters) ||
    !Number.isInteger(gramsPerSkein) ||
    grams <= 0 ||
    meters <= 0 ||
    gramsPerSkein <= 0
  ) {
    validationError.value = 'Indtast gyldige, positive garnmængder'
    return
  }

  editingYarn.value.totalMeters = calculateTotalMeters(
    editingYarn.value.grams,
    editingYarn.value.gramsPerSkein,
    editingYarn.value.meters,
  )

  savedYarn.value[editingIndex.value] = { ...editingYarn.value }

  localStorage.setItem('savedYarn', JSON.stringify(savedYarn.value))

  editingIndex.value = null
  editingYarn.value = null
}

function cancelEdit() {
  validationError.value = ''
  editingIndex.value = null
  editingYarn.value = null
}
</script>
<template>
  <h1>Mit garnlager</h1>
  <p v-if="searchError" role="alert">{{ searchError }}</p>
  <div v-for="(yarn, index) in savedYarn" :key="index" class="yarn-card">
    <h3 v-if="editingIndex === index">Rediger garn</h3>
    <h2 v-if="editingIndex !== index">{{ yarn.brand }} {{ yarn.name }} - {{ yarn.color }}</h2>
    <div v-if="editingIndex === index && editingYarn" class="edit-fields">
      <label>
        Garnmærke:
        <input type="text" v-model="editingYarn.brand" />
      </label>

      <label>
        Garnnavn:
        <input type="text" v-model="editingYarn.name" />
      </label>

      <label>
        Farve:
        <input type="text" v-model="editingYarn.color" />
      </label>
    </div>

    <p>
      <input
        type="number"
        v-if="editingIndex === index && editingYarn"
        v-model.number="editingYarn.grams"
      />
      <span v-else>{{ yarn.grams }}</span> gram - {{ yarn.totalMeters }} meter
    </p>
    <p>
      Strikkefasthed:
      <input type="text" v-if="editingIndex === index && editingYarn" v-model="editingYarn.gauge" />
      <span v-else>{{ yarn.gauge }}</span> m/10 cm
    </p>
    <p v-if="editingIndex === index && editingYarn">
      Gram pr. nøgle:
      <input
        type="number"
        v-if="editingIndex === index && editingYarn"
        v-model.number="editingYarn.gramsPerSkein"
      />
      <span v-else>{{ yarn.gramsPerSkein }}</span> gram
    </p>
    <p v-if="editingIndex === index && editingYarn">
      Meter pr. nøgle:
      <input
        type="number"
        v-if="editingIndex === index && editingYarn"
        v-model.number="editingYarn.meters"
      />
      <span v-else>{{ yarn.meters }}</span> meter
    </p>
    <p v-if="editingIndex === index && editingYarn">
      Dit ønske til pindestørrelse:
      <input type="text" v-model="editingYarn.needleSize" /> mm
    </p>

    <div>
      <button type="button" @click="findPatterns(yarn)" :disabled="isLoading">
        Find opskrifter
      </button>
      <button type="button" @click="editYarn(index)" :disabled="isLoading">Rediger</button>
      <button type="button" @click="saveEditedYarn" v-if="editingIndex === index">
        Gem ændringer
      </button>
      <button type="button" @click="cancelEdit" v-if="editingIndex === index">Annuller</button>
      <button type="button" @click="deleteYarn(index)" :disabled="isLoading">Slet</button>
      <p v-if="editingIndex === index && validationError" role="alert">
        {{ validationError }}
      </p>
      <LoadingSpinner v-if="loadingYarn === yarn" />
    </div>
  </div>
</template>
<style scoped>
.yarn-card {
  border: 1px solid black;
  border-radius: 5px;
  padding: 0.8rem;
  margin: 0.5rem 0;
}

.edit-fields {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.5rem;
}
</style>
