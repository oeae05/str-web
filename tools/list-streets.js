#!/usr/bin/env node
const fs = require('fs')
const path = require('path')

function normalizeName(s) {
  if (!s) return ''
  return s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

async function main() {
  const toolsDir = __dirname
  const tilesBase = path.join(toolsDir, '..', 'public', 'assets', 'tiles_strasbourg', '14')

  if (!fs.existsSync(tilesBase)) {
    console.error('Tiles folder not found:', tilesBase)
    process.exit(2)
  }

  let Pbf, VectorTile
  try {
    const pbfMod = await import('pbf')
    Pbf = pbfMod.default || pbfMod
  } catch (e) {
    console.error('import(pbf) failed:', e && e.message)
  }

  try {
    let vtMod
    try {
      vtMod = await import('@mapbox/vector-tile')
    } catch (e) {
      console.error("import('@mapbox/vector-tile') failed:", e && e.message)
      try {
        vtMod = await import('vector-tile')
      } catch (e2) {
        console.error("import('vector-tile') failed:", e2 && e2.message)
        vtMod = null
      }
    }
    if (vtMod) VectorTile = vtMod.VectorTile || (vtMod.default && vtMod.default.VectorTile)
  } catch (e) {
    console.error(e)
  }

  if (!Pbf || !VectorTile) {
    console.error('Missing runtime dependencies. Please run in this package:')
    console.error('  npm install pbf @mapbox/vector-tile')
    process.exit(3)
  }

  const nameCounts = new Map()
  let filesProcessed = 0

  const xs = fs.readdirSync(tilesBase).filter(f => fs.statSync(path.join(tilesBase, f)).isDirectory())
  for (const x of xs) {
    const xdir = path.join(tilesBase, x)
    const files = fs.readdirSync(xdir).filter(f => f.endsWith('.pbf'))
    for (const f of files) {
      const p = path.join(xdir, f)
      try {
        const buf = fs.readFileSync(p)
        const tile = new VectorTile(new Pbf(buf))
        Object.keys(tile.layers).forEach(layerName => {
          const layer = tile.layers[layerName]
          for (let i = 0; i < layer.length; i++) {
            try {
              const feature = layer.feature(i)
              const props = feature.properties || {}
              const rawName = props.name || props['name:fr'] || props['name:en'] || props.ref || props.label || ''
              const nm = String(rawName || '').trim()
              if (!nm) continue
              const norm = normalizeName(nm)
              if (!norm) continue
              const prev = nameCounts.get(nm) || 0
              nameCounts.set(nm, prev + 1)
            } catch (fe) {
            }
          }
        })
        filesProcessed++
        if (filesProcessed % 200 === 0) process.stdout.write(`Processed ${filesProcessed} tiles...\r`)
      } catch (e) {
        console.error('Error reading/parsing tile', p, e && e.message)
      }
    }
  }

  const entries = Array.from(nameCounts.entries())
  entries.sort((a, b) => {
    const na = normalizeName(a[0])
    const nb = normalizeName(b[0])
    return na.localeCompare(nb, 'fr')
  })

  // Accept a query string as first CLI arg (e.g. 'salv') and filter
  // only names that start with one of the allowed prefixes.
  const rawQuery = (process.argv[2] || '').trim()
  const query = normalizeName(rawQuery)

  const allowedPrefixes = ['avenue', 'rue', 'place', 'impasse']
  const prefixRegex = new RegExp('^(' + allowedPrefixes.join('|') + ')\\b')

  let filtered = entries
  if (query) {
    filtered = entries.filter(([name]) => {
      const norm = normalizeName(name)
      // must contain the query and start with allowed prefix
      return norm.includes(query) && prefixRegex.test(norm)
    })
  }

  const outFile = path.join(toolsDir, rawQuery ? `streets-${rawQuery}.txt` : 'streets-list.txt')
  const outLines = filtered.map(([name, count]) => `${name}\t${count}`)
  fs.writeFileSync(outFile, outLines.join('\n'), 'utf8')

  console.log('\nFinished. Files processed:', filesProcessed)
  console.log('Unique street-like names found (before filter):', entries.length)
  console.log('Query:', rawQuery || '<none>')
  console.log('Matches after prefix+query filter:', filtered.length)
  console.log('Wrote filtered list to', outFile)
  console.log('Sample:')
  for (let i = 0; i < Math.min(50, filtered.length); i++) console.log(filtered[i][0])
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
