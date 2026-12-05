import { ref } from 'vue'
import type { PatternMatch } from '@/types/PatternMatch'
import type { Yarn } from '@/types/Yarn'
import type { SearchResults } from '@/types/SearchResults'

const patternMatch = ref<PatternMatch[]>([])
const searchedYarn = ref<Yarn | null>(null)
const remainingSearchResults = ref<SearchResults[]>([])

export function usePatternMatch() {
    return {
        patternMatch,
        searchedYarn,
        remainingSearchResults
    }
}