//AI-assisteret udvikling (OpenAI 2026, Bilag 15.7.3)

export function normalizePatternData(patternData, url) {
  return {
    ...patternData,
    id: url,
    url: url,
    category:
      typeof patternData.category === 'string' ? patternData.category.trim().toLowerCase() : null,
    
    designer: typeof patternData.designer === 'string' ? patternData.designer.trim() || null : null,

    needles: Number.isFinite(patternData.needles) && patternData.needles > 0 ? patternData.needles : null,

    yarnOptions: patternData.yarnOptions.map((option, index) => ({
        ...option,
        optionId: `opt-${index + 1}`,
        requiredYarns: option.requiredYarns.map(yarn => ({
            ...yarn,
            brand: typeof yarn.brand === 'string' ? yarn.brand.trim() || 'Ukendt' : 'Ukendt',
            name: typeof yarn.name === 'string' ? yarn.name.trim() || 'Ukendt' : 'Ukendt'
        }))
    }))
  }
}
