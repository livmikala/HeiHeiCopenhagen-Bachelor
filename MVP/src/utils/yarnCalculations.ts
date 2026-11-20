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

export function getMetersBySize(
    gramsBySize: Record<string, number>,
    gramsPerSkein: number,
    metersPerSkein: number
) {
    return Object.entries(gramsBySize).map(([size, grams]) => {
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