import { ref } from 'vue'
import { useRouter } from 'vue-router'

import { usePatternMatch } from '@/composables/usePatternMatch'

import { getMetersBySize } from '@/utils/yarnCalculations'
import { parseGauge, checkYarnMeters, findMatchingPatterns } from '@/utils/matchPatterns'

import type { Yarn } from '@/types/Yarn'
import type { Pattern } from '@/types/Pattern'
import type { YarnOptionMatch } from '@/types/PatternMatch'

export function usePatternSearch() {
  const isLoading = ref(false)
  const loadingYarn = ref<Yarn | null>(null)
  const searchError = ref('')

  const { patternMatch, searchedYarn } = usePatternMatch()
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

          const pattern = await fetchPatternData(result.url, yarn.gauge)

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

  async function fetchPatternData(url: string, gauge: string): Promise<Pattern> {
    const response = await fetch(`/api/test-pattern-page?url=${encodeURIComponent(url)}&gauge=${encodeURIComponent(gauge)}`)

    if (!response.ok) {
      throw new Error('Kunne ikke hente opskriftsdata')
    }

    const pattern = await response.json()
    return pattern
  }

  return {
    findPatterns,
    isLoading,
    loadingYarn,
    searchError
  }
}
