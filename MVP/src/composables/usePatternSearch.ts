import { ref } from 'vue'
import { useRouter } from 'vue-router'

import { usePatternMatch } from '@/composables/usePatternMatch'

import { getMetersBySize } from '@/utils/yarnCalculations'
import { parseGauge, checkYarnMeters, findMatchingPatterns } from '@/utils/matchPatterns'

import type { Yarn } from '@/types/Yarn'
import type { Pattern } from '@/types/Pattern'
import type { YarnOptionMatch } from '@/types/PatternMatch'
import type { SearchResults } from '@/types/SearchResults'

function debugLog(...args: unknown[]) {
  if (import.meta.env.DEV) {
    console.log(...args)
  }
}

const isLoading = ref(false)
const loadingYarn = ref<Yarn | null>(null)
const searchError = ref('')

export function usePatternSearch() {
  const { patternMatch, searchedYarn, remainingSearchResults } = usePatternMatch()
  const router = useRouter()

//AI-assisteret udvikling udvikling af filtrering og søgefunktionalitet (OpenAI 2026, Bilag 15.9 og 15.10)

  async function findPatterns(yarn: Yarn) {
    if (isLoading.value) return

    isLoading.value = true
    loadingYarn.value = yarn
    searchError.value = ''
    patternMatch.value = []
    remainingSearchResults.value = []
    try {
      const searchResults = await searchBravePatterns(yarn)

      if (searchResults.length === 0) {
        debugLog('Ingen opskrifter fundet')
        return
      }

      const filteredResults = searchResults.filter((result) => {
        const title = result.title.toLowerCase()

        return (
          !title.includes('sådan') &&
          !title.includes('guide') &&
          !title.includes('garngruppe') &&
          !title.includes('opskrifter til')
        )
      })

      debugLog('Filtrerede søgeresultater:', filteredResults)

      const uniqueResults = filteredResults.filter(
        (result, index, results) => index === results.findIndex((item) => item.url === result.url),
      )

      remainingSearchResults.value = uniqueResults

      await processSearchResults(remainingSearchResults.value.splice(0, 5), yarn)

      searchedYarn.value = { ...yarn }
      router.push({ name: 'patternResults' })
    } catch (error) {
      console.error('Fejl ved søgning efter opskrifter:', error)
      searchError.value = 'Der opstod en fejl under søgningen. Prøv igen senere.'
    } finally {
      isLoading.value = false
      loadingYarn.value = null
    }
  }

//AI-assisteret udvikling af portionsvis behandling af søgeresultater (OpenAI 2026, Bilag 15.9.2)

  async function findMorePatterns() {
    const yarn = searchedYarn.value

    if (isLoading.value || !yarn || remainingSearchResults.value.length === 0) {
      return
    }

    isLoading.value = true
    searchError.value = ''

    try {
      await processSearchResults(remainingSearchResults.value.splice(0, 5), yarn)
    } catch (error) {
      console.error('Fejl ved søgning efter flere opskrifter:', error)
      searchError.value = 'Der opstod en fejl. Prøv igen senere.'
    } finally {
      isLoading.value = false
    }
  }

//AI-assisteret udvikling af matchinglogik og resultatstruktur (OpenAI 2026, Bilag 15.10 og 15.11)

  async function processSearchResults(results: SearchResults[], yarn: Yarn) {
    const fetchedPatterns: Pattern[] = []

    for (const result of results) {
      try {
        debugLog('Undersøger søgeresultatet:', result.title)

        const pattern = await fetchPatternData(result.url, yarn.gauge)

        fetchedPatterns.push(pattern)

        debugLog('Opskrift fra backend:', pattern)
      } catch (error) {
        console.warn('Fejl ved søgning efter opskrifter:', error)
      }
    }

    if (results.length > 0 && fetchedPatterns.length === 0) {
      searchError.value =
        'Der kunne ikke hentes tilstrækkelige oplysninger fra de senest undersøgte opskrifter.'
      return
    }

    const { minGauge, maxGauge } = parseGauge(yarn.gauge)

    const matchingPatterns = findMatchingPatterns(minGauge, maxGauge, fetchedPatterns)

    debugLog('Mulige opskrifter:', matchingPatterns)
    debugLog('Brugerens samlede løbelængde:', yarn.totalMeters)
    debugLog('Brugerens valgte garn:', yarn.brand, yarn.name)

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
    debugLog('De her oplysninger bliver vist:', patternMatch.value)
  }

//AI-assisteret udvikling af dynamiske søgestrenge (OpenAI 2026, Bilag 15.9.1)

  async function searchBravePatterns(yarn: Yarn): Promise<SearchResults[]> {
    const { minGauge, maxGauge } = parseGauge(yarn.gauge)

    debugLog('Minimum strikkefasthed:', minGauge)
    debugLog('Maksimum strikkefasthed:', maxGauge)

    const gaugeValues: number[] = []

    for (let i = minGauge; i <= maxGauge; i++) {
      gaugeValues.push(i)
    }

    debugLog('Strikkefastheder til søgning:', gaugeValues)

    const gaugeQuery = gaugeValues.map((gauge) => `"${gauge} masker" OR "${gauge} m"`).join(' OR ')

    const query = `(
    site:myfavouritethings-knitwear.com OR 
    site:knittingforolive.dk OR 
    site:anneventzel.com) strikkefasthed dansk (${gaugeQuery})`
    debugLog('Søgeord sendt til Brave:', query)

    const response = await fetch(`/api/search-patterns?q=${encodeURIComponent(query)}`)

    if (!response.ok) {
      throw new Error('Brave-søgningen mislykkedes')
    }

    const results = await response.json()

    debugLog('Resultater fra Brave:', results)

    return results
  }

//AI-assisteret integration af frontend og backend (OpenAI 2026, Bilag 15.8.1)

  async function fetchPatternData(url: string, gauge: string): Promise<Pattern> {
    const response = await fetch(
      `/api/test-pattern-page?url=${encodeURIComponent(url)}&gauge=${encodeURIComponent(gauge)}`,
    )

    if (!response.ok) {
      throw new Error('Kunne ikke hente opskriftsdata')
    }

    const pattern = await response.json()
    return pattern
  }

  return {
    findPatterns,
    findMorePatterns,
    isLoading,
    loadingYarn,
    searchError,
  }
}
