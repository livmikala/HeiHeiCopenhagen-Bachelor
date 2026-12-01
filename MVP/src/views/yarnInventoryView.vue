<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const isLoading = ref(false)
const loadingYarn = ref<Yarn | null>(null)
const searchError = ref('')

import { usePatternMatch } from '@/composables/usePatternMatch'

import { calculateTotalMeters, getMetersBySize } from '@/utils/yarnCalculations'
import { parseGauge, checkYarnMeters, findMatchingPatterns } from '@/utils/matchPatterns'

import type { Pattern } from '@/types/Pattern'
import type { YarnOptionMatch } from '@/types/PatternMatch'

type Yarn = {
  name: string
  brand: string
  grams: number
  meters: number
  gramsPerSkein: number
  color: string
  gauge: string
  needleSize: string
  totalMeters: number
}

const savedYarn = ref<Yarn[]>(JSON.parse(localStorage.getItem('savedYarn') || '[]'))

const { patternMatch } = usePatternMatch()
const router = useRouter()

async function findPatterns(yarn: Yarn) {
  if (isLoading.value) return

  isLoading.value = true
  loadingYarn.value = yarn
  searchError.value = ''
  patternMatch.value = []
  try {
    const searchResults = await searchBravePatterns(yarn)

    if (searchResults.length === 0) {
      console.log('Ingen opskrifter fundet')
      return
    }

    const fetchedPatterns: Pattern[] = []

    const filteredResults = searchResults.filter((result: { title: string }) => {
      const title = result.title.toLowerCase()

      return (
        !title.includes('sådan') &&
        !title.includes('guide') &&
        !title.includes('garngruppe') &&
        !title.includes('opskrifter til')
      )
    })

    console.log('Filtrerede søgeresultater:', filteredResults)

    for (const result of filteredResults) {
      try {
        console.log('Undersøger søgeresultatet:', result.title)

        const pattern = await fetchPatternData(result.url)

        fetchedPatterns.push(pattern)

        console.log('Opskrift fra backend:', pattern)
      } catch (error) {
        console.warn('Fejl ved søgning efter opskrifter:', error)
      }
    }

    if (filteredResults.length > 0 && fetchedPatterns.length === 0) {
      searchError.value =
        'Der kunne ikke findes tilstrækkelige oplysninger fra de fundne opskrifter. Prøv igen senere eller søg med et andet garn.'
      return
    }

    const { minGauge, maxGauge } = parseGauge(yarn.gauge)

    const matchingPatterns = findMatchingPatterns(minGauge, maxGauge, fetchedPatterns)

    console.log('Mulige opskrifter:', matchingPatterns)
    console.log('Brugerens samlede løbelængde:', yarn.totalMeters)
    console.log('Brugerens valgte garn:', yarn.brand, yarn.name)

    matchingPatterns.forEach((pattern) => {
      const options: YarnOptionMatch[] = []

      pattern.yarnOptions.forEach((option) => {
        const requiresMultipleYarns = option.requiredYarns.length > 1

        const yarnNames = option.requiredYarns.map((requiredYarn) => requiredYarn.name)

        const requiredYarn = option.requiredYarns[0]

        if (!requiredYarn) return

        const results = requiresMultipleYarns
          ? null
          : checkYarnMeters(
              getMetersBySize(
                requiredYarn.gramsBySize,
                requiredYarn.gramsPerSkein,
                requiredYarn.meters,
              ),
              yarn.totalMeters,
            )
        options.push({
          optionId: option.optionId,
          yarnNames: yarnNames,
          requiresMultipleYarns: requiresMultipleYarns,
          results: results,
        })
      })

      patternMatch.value.push({
        pattern: pattern,
        options: options,
      })
    })
    console.log('De her oplysninger bliver vist:', patternMatch.value)
    router.push({ name: 'patternResults' })
  } catch (error) {
    console.error('Fejl ved søgning efter opskrifter:', error)
    searchError.value = 'Der opstod en fejl under søgningen. Prøv igen senere.'
  } finally {
    isLoading.value = false
    loadingYarn.value = null
  }
}

async function searchBravePatterns(yarn: Yarn) {
  const { minGauge, maxGauge } = parseGauge(yarn.gauge)

  console.log('Minimum strikkefasthed:', minGauge)
  console.log('Maksimum strikkefasthed:', maxGauge)

  const gaugeValues: number[] = []

  for (let i = minGauge; i <= maxGauge; i++) {
    gaugeValues.push(i)
  }

  console.log('Strikkefastheder til søgning:', gaugeValues)

  const gaugeQuery = gaugeValues.map((gauge) => `"${gauge} masker" OR "${gauge} m"`).join(' OR ')

  // const query = `strikkeopskrift sweater (${gaugeQuery}) garn`
  const query = `(site:myfavouritethings-knitwear.com OR site:knittingforolive.dk OR site:anneventzel.com) strikkefasthed dansk (${gaugeQuery})`
  console.log('Søgeord sendt til Brave:', query)

  const response = await fetch(`/api/search-patterns?q=${encodeURIComponent(query)}`)

  if (!response.ok) {
    throw new Error('Brave-søgningen mislykkedes')
  }

  const results = await response.json()

  console.log('Resultater fra Brave:', results)

  return results
}

async function fetchPatternData(url: string): Promise<Pattern> {
  const response = await fetch(`/api/test-pattern-page?url=${encodeURIComponent(url)}`)

  if (!response.ok) {
    throw new Error('Kunne ikke hente opskriftsdata')
  }

  const pattern = await response.json()
  return pattern
}

const editingIndex = ref<number | null>(null)
const editingYarn = ref<Yarn | null>(null)

function deleteYarn(index: number) {
  if (!window.confirm('Er du sikker på, at du vil slette dette garn?')) return

  savedYarn.value.splice(index, 1)
  localStorage.setItem('savedYarn', JSON.stringify(savedYarn.value))
}

function editYarn(index: number) {
  editingIndex.value = index
  editingYarn.value = { ...savedYarn.value[index]! }
}
function saveEditedYarn() {
  if (editingIndex.value === null || editingYarn.value === null) return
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
      <p v-if="loadingYarn === yarn" role="status">
        Vi undersøger, hvilke opskrifter der passer til dit garn. Det kan tage lidt tid.
      </p>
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
