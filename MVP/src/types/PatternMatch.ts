import type { Pattern } from "./Pattern";

export type SizeMatch = {
    size: string
    requiredMeters: number
    minRequiredMeters?: number
    hasEnough: boolean
    possiblyEnough: boolean
}

export type YarnOptionMatch = {
    optionId: string
    yarnNames: string[]
    requiresMultipleYarns: boolean
    results: SizeMatch[] | null
}

export type PatternMatch = {
    pattern: Pattern
    options: YarnOptionMatch[]
}