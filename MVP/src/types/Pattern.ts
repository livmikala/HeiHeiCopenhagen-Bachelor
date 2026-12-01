export type PatternSize = {
    size: string
    lengthCm?: number
}

export type RequiredYarn = {
    brand: string
    name: string
    needleSize?: string
    gramsPerSkein: number
    meters: number
    gramsBySize: Record<string, number | string>
}

export type YarnOption = {
    optionId: string
    description?: string
    requiredYarns: RequiredYarn[]
}

export type Pattern = {
    id: string
    name: string
    designer: string | null
    url: string
    category: string | null
    gauge: number
    needles: number | null
    sizes: PatternSize[]
    tags?: string[]
    yarnOptions: YarnOption[]
}