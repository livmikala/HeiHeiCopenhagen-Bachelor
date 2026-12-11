// AI-assisteret udvikling (OpenAI, Bilag 15.4.2)

export function calculateTotalMeters(
    grams: number,
    gramsPerSkein: number,
    meters: number
): number {
    if (gramsPerSkein <= 0) {
        return 0
    }

    return (grams/gramsPerSkein) * meters
}

//AI-assisteret udvikling (OpenAI 2026, Bilag 15.5.5)

export function calculateRequiredMeters(
    requiredGrams: number,
    gramsPerSkein: number,
    metersPerSkein: number
) :  number {

if (gramsPerSkein <= 0) {
    return 0
}    
    return (requiredGrams/gramsPerSkein) * metersPerSkein
}

//AI-assisteret udvikling (OpenAI 2026, Bilag 15.5.6)

export function getMetersBySize(
    gramsBySize: Record<string, number | string>,
    gramsPerSkein: number,
    metersPerSkein: number
) {
    return Object.entries(gramsBySize).map(([size, grams]) => {
        if (typeof grams === 'string') {
            const [minGrams, maxGrams] = grams.split(/[-–]/).map(Number)

            return {
                size: size,
                requiredMeters: calculateRequiredMeters(
                    maxGrams!,
                    gramsPerSkein,
                    metersPerSkein
                ),
                minRequiredMeters: calculateRequiredMeters(
                    minGrams!,
                    gramsPerSkein,
                    metersPerSkein
                )
            }
        }
        return {
            size: size,
            requiredMeters: calculateRequiredMeters(
                grams,
                gramsPerSkein,
                metersPerSkein
            )
        }
    })
}