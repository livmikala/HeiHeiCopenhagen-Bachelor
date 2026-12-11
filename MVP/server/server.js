import express from 'express'
import 'dotenv/config'
import { rateLimit } from 'express-rate-limit'
import { createPatternPrompt, extractPatternData } from './services/aiService.js'
import { validatePatternData } from './utils/patternValidation.js'
import { normalizePatternData } from './utils/patternNormalization.js'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const app = express()

if (process.env.RENDER === 'true') {
  app.set('trust proxy', 1)
}

const PORT = process.env.PORT || 3000
const isProduction = process.env.NODE_ENV === 'production'

function debugLog(...args) {
  if(!isProduction) {
    console.log(...args)
  }
}

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const distPath = path.resolve(__dirname, '../dist')

//AI-assisteret udvikling udvikling af domæne- og URL-validering (OpenAI 2026, Bilag 15.12)

const allowedDomains = [
  'myfavouritethings-knitwear.com',
  'knittingforolive.dk',
  'anneventzel.com'
]

function isAllowedURL(parsedURL) {
  const hostname = parsedURL.hostname.replace(/^www\./, '')

  return (
    parsedURL.protocol === 'https:' &&
    allowedDomains.includes(hostname) &&
    !parsedURL.username &&
    !parsedURL.password &&
    !parsedURL.port
  )
}

//AI-assisteret udvikling af redirect-håndtering (OpenAI 2026, Bilag 15.12)

async function fetchWithRedirects(parsedURL) {
  let currentURL = parsedURL
  const maxRedirects = 3

  for (let i = 0; i <= maxRedirects; i++) {
    if (!isAllowedURL(currentURL)) {
      throw new Error('URL er ikke tilladt')
    }

    const response = await fetch(currentURL, {
      redirect: 'manual'
    })

    if (![301, 302, 303, 307, 308].includes(response.status)) {
      return response
    }

    const location = response.headers.get('location')

    if (!location) {
      throw new Error('Redirect mangler destination')
    }

    if (i === maxRedirects) {
      throw new Error('For mange redirects')
    }

    currentURL = new URL(location, currentURL)

    debugLog('Redirect til:', currentURL.href)
  }
}

//AI-assisteret udvikling af rate limiting (OpenAI 2026, Bilag 15.12.1)

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'For mange forespørgelser. Prøv igen senere'
  }
})

app.use('/api', apiLimiter)

console.log('Brave API-nøgle fundet:', Boolean(process.env.BRAVE_API_KEY))
console.log('OpenAI API-nøgle fundet:', Boolean(process.env.OPENAI_API_KEY))

app.get('/api/test', (req, res) => {
  res.json({ message: 'Hej fra HeiHeiCopenhagen backend' })
})

//AI-assisteret udvikling af kvotebegrænsning (OpenAI 2026, Bilag 15.12)

let braveRequestCount = 0
const MAX_BRAVE_REQUEST = 100
const BRAVE_RESET_INTERVAL = 24 * 60 * 60 * 1000
let braveResetTime = Date.now()


app.get('/api/search-patterns', async (req, res) => {
  const query = req.query.q
  if (
    typeof query !== 'string' ||
    query.trim().length === 0 ||
    query.length > 2000
  ) {
    return res.status(400).json({
      error: 'Ugyldig søgeparameter'
    })
  }

  if (Date.now() - braveResetTime >= BRAVE_RESET_INTERVAL) {
    braveRequestCount = 0
    braveResetTime = Date.now()
  }

  if (braveRequestCount >= MAX_BRAVE_REQUEST) {
    return res.status(429).json({
      error: 'Grænsen for Brave-kald er nået'
    })
  }

  braveRequestCount++

  debugLog('Express modtager søgningen:', query)
  try {
    const url = new URL('https://api.search.brave.com/res/v1/web/search')
    url.searchParams.set('q', query)
    url.searchParams.set('count', '20')

    const response = await fetch(url, {
      headers: {
        'X-Subscription-Token': process.env.BRAVE_API_KEY,
        Accept: 'application/json',
      },
    })
    if (!response.ok) {
      throw new Error(`Brave API-fejl: ${response.status}`)
    }

    const data = await response.json()

    const results = (data.web?.results ?? []).map((result) => ({
      title: result.title,
      url: result.url,
      description: result.description,
    }))

    res.json(results)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Søgningen mislykkedes' })
  }
})

//AI-assisteret integration af dataudtræk og behandling af AI-svar (OpenAI 2026, Bilag 15.6 og 15.8)

app.get('/api/test-pattern-page', async (req, res) => {
  try {
    const url = req.query.url
    const gauge = req.query.gauge

    if (typeof url !== 'string') {
      return res.status(400).json({
        error: 'Ugyldig URL'
      })
    }

    if (typeof gauge !== 'string' || !/^[0-9]{1,2}(-[0-9]{1,2})?$/.test(gauge)) {
      return res.status(400).json({ error: 'Ugyldig strikkefasthed'})
    }

    const [minGauge, maxGauge = minGauge] = gauge.split('-').map(Number)

    if (minGauge <= 0 || maxGauge < minGauge) {
      return res.status(400).json({ error: 'Ugyldigt strikkefasthedsinterval' })
    }

    let parsedURL

    try {
      parsedURL = new URL(url)
    } catch {
      return res.status(400).json({
        error: 'Ugyldig URL'
      })
    }

    if (!isAllowedURL(parsedURL)) {
      return res.status(403).json({
        error: 'URL er ikke tilladt'
      })
    }

    const response = await fetchWithRedirects(parsedURL)
    
    if (!response.ok) {
      throw new Error(`HTTP-fejl: ${response.status}`)
    }

    debugLog('Opskriftssidens status:', response.status)

    const html = await response.text()

    debugLog('HTML hentet:', html.length, 'tegn')
    debugLog('Indeholder strikkefasthed:', html.toLowerCase().includes('strikkefasthed'))

    const position = html.toLowerCase().indexOf('strikkefasthed')

    const tekst = html.slice(position, position + 500)
    debugLog('Tekst omkring strikkefasthed:', tekst)

    const aiTekst = html.slice(Math.max(0, position - 2000), position + 2000)
    debugLog('Tekst til AI:', aiTekst)

    const metaDescription = html.match(/<meta property="og:description" content="([^"]*)"/i)
    debugLog('Meta description:', metaDescription?.[1])

    const metaText = metaDescription?.[1] || ''

    const pageTitle = html.match(/<title>(.*?)<\/title>/is)?.[1] || ''

    const aiInput = metaText.toLowerCase().includes('strikkefasthed')
      ? `${pageTitle}\n${metaText}`
      : `${pageTitle}\n${metaText}\n${aiTekst}`
    debugLog('AI input:', aiInput)

    const prompt = createPatternPrompt(aiInput, minGauge, maxGauge)
    debugLog('AI-prompt:', prompt)

    const aiData = await extractPatternData(prompt)
    const message = aiData.output.find((item) => item.type === 'message')
    const aiText = message?.content.find((item) => item.type === 'output_text')?.text

    if (!aiText) {
      throw new Error('AI returnerede ingen opskriftsdata')
    }

    const patternData = JSON.parse(aiText)
    debugLog('AI-data inden validering:')
    if (!isProduction) {
    console.dir(patternData, { depth: null })
    }
    if (!validatePatternData(patternData)) {
      throw new Error('Opskriften indeholder ugyldige eller manglende data')
    }

    debugLog('Validering af opskriftsdata: Godkendt')

    const normalizedPattern = normalizePatternData(patternData, url)

    debugLog('Normaliseret opskrift:')
    if (!isProduction) {
    console.dir(normalizedPattern, { depth: null })
    }

    console.log('Tokenforbrug:', aiData.usage)

    const match =
      tekst.match(/10\s*cm\s*=\s*(\d+)\s*masker/i) ||
      tekst.match(/strikkefasthed:\s*(\d+)\s*masker/i)
    debugLog('Fundet antal masker:', match?.[1] ?? 'Ikke fundet')

    res.json(normalizedPattern)
  } catch (error) {
    console.error('Fejl ved hentning af opskriftssiden:', error)
    res.status(500).json({ error: 'Kunne ikke hente opskriftssiden' })
  }
})

//AI-assisteret opsætning af produktionsmiljø (OpenAI 2026, Bilag 15.13)

app.use(express.static(distPath))

app.get('/{*splat}', (req, res) => {
  if (req.path === '/api' || req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API-endpoint findes ikke' })
  }

  res.sendFile(path.join(distPath, 'index.html'))
})

app.listen(PORT, () => {
  console.log(`Serveren kører på ${PORT}`)
})
