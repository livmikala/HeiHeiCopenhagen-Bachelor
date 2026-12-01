import type { Pattern } from "./Pattern";

export type SizeMatch = {
    size: string
    requiredMeters: number
    minRequiredMeters?: number
    hasEnough: boolean
    possiblyEnough: boolean
}

export type PatternMatch = {
    pattern: Pattern
    optionId: string
    yarnName: string
    requiresMultipleYarns: boolean
    results: SizeMatch[] | null
}