import { ref } from 'vue'
import type { PatternMatch } from '@/types/PatternMatch'
import type { Yarn } from '@/types/Yarn'

const patternMatch = ref<PatternMatch[]>([])
const searchedYarn = ref<Yarn | null>(null)

export function usePatternMatch() {
    return {
        patternMatch,
        searchedYarn
    }
}