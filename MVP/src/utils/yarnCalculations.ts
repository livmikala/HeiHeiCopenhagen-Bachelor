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