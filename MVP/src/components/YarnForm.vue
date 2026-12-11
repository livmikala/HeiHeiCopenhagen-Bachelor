<script setup lang="ts">
import { ref, computed } from 'vue'
import { calculateTotalMeters } from '@/utils/yarnCalculations'
import { validateGauge } from '@/utils/yarnValidation'
import LoadingSpinner from '@/components/LoadingSpinner.vue'
import { usePatternSearch } from '@/composables/usePatternSearch'
import type { Yarn } from '@/types/Yarn'

const { findPatterns, isLoading, searchError } = usePatternSearch()

//AI-assisteret udvikling af reaktiv garnformular (OpenAI 2026, Bilag 15.4.3)

const yarnForm = ref<HTMLFormElement | null>(null)
const yarnName = ref('')
const yarnBrand = ref('')
const yarnGrams = ref<number | null>(null)
const yarnMeters = ref<number | null>(null)
const yarnGramsPerSkein = ref<number | null>(null)
const yarnColor = ref('')
const yarnGauge = ref('')
const yarnNeedleSize = ref('')
const validationError = ref('')
const saveSucces = ref('')

//AI-assisteret udvikling af reaktiv beregning af løbelængde (OpenAI 2026, Bilag 15.4.2 og 15.4.3)

const totalMeters = computed(() => {
    const grams = yarnGrams.value
    const gramsPerSkein = yarnGramsPerSkein.value
    const meters = yarnMeters.value

    if (grams === null || gramsPerSkein === null || meters === null) {
        return 0
    }
    if (grams <= 0 || gramsPerSkein <= 0 || meters <= 0) {
        return 0
    }

  return calculateTotalMeters(grams, gramsPerSkein, meters)
})

function createYarn(): Yarn | null {
  saveSucces.value = ''
  validationError.value = ''
  if(!yarnForm.value?.reportValidity()){
    return null
  } 
  if (!validateGauge(yarnGauge.value)) {
    validationError.value = 'Indtast en gyldig strikkefasthed, f.eks. 28 eller 28-30'
    return null
  }
  if (
    typeof yarnGrams.value !== 'number' ||
    typeof yarnMeters.value !== 'number' ||
    typeof yarnGramsPerSkein.value !== 'number' ||
    !Number.isInteger(yarnGrams.value) ||
    !Number.isInteger(yarnMeters.value) ||
    !Number.isInteger(yarnGramsPerSkein.value) ||
    totalMeters.value <= 0 ||
    yarnGrams.value <= 0 ||
    yarnMeters.value <= 0 ||
    yarnGramsPerSkein.value <= 0
  ) {
    validationError.value = 'Indtast gyldige, positive garnmængder.'
    return null
  }

  const yarn: Yarn = {
    name: yarnName.value,
    brand: yarnBrand.value,
    grams: yarnGrams.value,
    meters: yarnMeters.value,
    gramsPerSkein: yarnGramsPerSkein.value,
    color: yarnColor.value,
    gauge: yarnGauge.value,
    needleSize: yarnNeedleSize.value,
    totalMeters: totalMeters.value
  }

  return yarn
}

function submitSearch() {
  const yarn = createYarn()

  if (!yarn) {
    return
  }

  findPatterns(yarn)
}

//AI-assisteret implementering af localStorage (OpenAI 2026, Bilag 15.4.1)

function saveYarn() {
 const yarn = createYarn()
 if (!yarn) {
  return
 }

  const yarnInventory = JSON.parse(localStorage.getItem('savedYarn') || '[]' ) 

  yarnInventory.push(yarn)

  localStorage.setItem('savedYarn', JSON.stringify(yarnInventory))
  saveSucces.value = 'Dit garn er nu gemt i garnlageret'
}
</script>
<template>
  <h2>Tilføj garn til dit garnlager</h2>
  <form ref="yarnForm" @submit.prevent="submitSearch">
    <div>
      <label for="yarnName">Garnets navn:</label>
      <input type="text" id="yarnName" v-model="yarnName" placeholder="f.eks. Arwetta" />
    </div>
    <div>
      <label for="yarnBrand">Mærke:</label>
      <input type="text" id="yarnBrand" v-model="yarnBrand" placeholder="f.eks. Filcolana" />
    </div>
    <div>
      <label for="yarnGrams">Samlet mængde garn (gram)*:</label>
      <input
        type="number"
        id="yarnGrams"
        v-model.number="yarnGrams"
        min="1"
        step="1"
        placeholder="f.eks. 150"
        required
      />
    </div>
    <div>
      <label for="yarnMeters">Løbelængde pr. nøgle (meter)*:</label>
      <input
        type="number"
        id="yarnMeters"
        v-model.number="yarnMeters"
        min="1"
        step="1"
        placeholder="f.eks. 210"
        required
      />
    </div>
    <div>
      <label for="yarnGramsPerSkein">Gram pr. nøgle*:</label>
      <input
        type="number"
        id="yarnGramsPerSkein"
        v-model.number="yarnGramsPerSkein"
        min="1"
        step="1"
        placeholder="f.eks. 50"
        required
      />
    </div>
    <div>
      <label for="yarnColor"> Farve:</label>
      <input type="text" id="yarnColor" v-model="yarnColor" placeholder="f.eks. blå eller 147" />
    </div>
    <div>
      <label for="yarnGauge">Strikkefasthed(masker pr. 10 cm)*:</label>
      <input
        type="text"
        id="yarnGauge"
        v-model="yarnGauge"
        placeholder="f.eks. 28 eller 28-30"
        pattern="[0-9]{1,2}(-[0-9]{1,2})?"
        title="Indtast en strikkefasthed som f.eks. 28 eller 28-30"
        required
      />
    </div>
    <div>
      <label for="yarnNeedleSize">Pindestørrelse:</label>
      <input
        type="text"
        id="yarnNeedleSize"
        v-model="yarnNeedleSize"
        placeholder="f.eks. 3 eller 3,5"
      />
    </div>
    <p>Du har i alt {{ totalMeters }} meter garn</p>
    <button type="submit" :disabled="isLoading">Find opskrifter</button>
    <button type="button" @click="saveYarn" :disabled="isLoading">Gem i garnlager</button>
    <p v-if="saveSucces" role="status" class="save-success">
      {{ saveSucces }}
    </p>
    <LoadingSpinner v-if="isLoading" />
    <p v-if="validationError" role="alert">
      {{ validationError }}
    </p>
    <p v-if="searchError" role="alert">
      {{ searchError }}
    </p>
  </form>
</template>
