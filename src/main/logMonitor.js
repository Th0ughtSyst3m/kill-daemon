const fs = require('fs')
const path = require('path')
const { setTimeout: delay } = require('timers/promises')

// Regex from your Python
const deathRe =
  /<Actor Death>.*?'(.*?)'\s*\[.*?\]\s*in zone\s*'(.*?)'\s*killed by\s*'(.*?)'\s*\[.*?\]\s*using\s*'(.*?)'\s*\[.*?\]\s*with damage type\s*'(.*?)'/

// Detect handle from typical lines
const handleRes = [/User Login Success - Handle\[(.*?)\]/, /nickname="([^"]+)"/]

async function waitForFile(file) {
  while (!fs.existsSync(file)) await delay(1000)
}

function startMonitor(logPath, db, config) {
  let pos = 0
  let timer = null

  async function poll() {
    try {
      if (!logPath) return
      await waitForFile(logPath)

      const stat = fs.statSync(logPath)
      if (stat.size < pos) {
        // truncated/rotated
        pos = 0
      }
      if (stat.size > pos) {
        const stream = fs.createReadStream(logPath, {
          start: pos,
          end: stat.size - 1,
          encoding: 'utf8',
        })
        let buf = ''
        for await (const chunk of stream) {
          buf += chunk
          let idx
          while ((idx = buf.indexOf('\n')) >= 0) {
            const line = buf.slice(0, idx)
            buf = buf.slice(idx + 1)
            processLine(line)
          }
        }
        pos = stat.size
      }
    } catch {
      // ignore transient read errors
    }
  }

  function processLine(line) {
    // 1) grab handle if seen
    for (const hr of handleRes) {
      const m = line.match(hr)
      if (m && m[1]) {
        const found = m[1].trim()
        if (found && config.get('player_handle') !== found) {
          config.set('player_handle', found)
        }
        break
      }
    }

    // 2) parse deaths — store only raw fields from Game.log
    if (line.includes('<Actor Death>')) {
      const m = line.match(deathRe)
      if (m) {
        const [_, victim, zone, killer, weapon, damage] = m
        const rec = {
          timestamp: Math.floor(Date.now() / 1000),
          victim,
          killer,
          weapon,
          damage_type: damage,
          zone,
        }
        db.insertDeath(rec)
      }
    }
  }

  // set initial pos to end
  ;(async () => {
    try {
      await waitForFile(logPath)
      pos = fs.statSync(logPath).size
    } catch {}
  })()

  timer = setInterval(poll, 300)

  return () => {
    if (timer) clearInterval(timer)
  }
}

module.exports = { startMonitor }
