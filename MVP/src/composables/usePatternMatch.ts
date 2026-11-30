import { ref } from 'vue'
import type { PatternMatch } from '@/types/PatternMatch'

const patternMatch = ref<PatternMatch[]>([])

export function usePatternMatch() {
    return {
        patternMatch
    }
}