export type PatternSize = {
    size: string
    lengthCM?: number
}

export type RequiredYarn = {
    brand: string
    name: string
    needleSize: string
    gramsPerSkein: number
    meters: number
    gramsBySize: Record<string, number>
}

export type YarnOption = {
    optionId: string
    description: string
    requiredYarns: RequiredYarn[]
}

export type Pattern = {
    id: string
    name: string
    designer: string
    category: string
    gauge: number
    needles: number
    sizes: PatternSize[]
    tags?: string[]
    yarnOptions: YarnOption[]
}