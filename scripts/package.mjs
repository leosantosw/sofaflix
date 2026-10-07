import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

const SERVICE = 'service/com.trackerindexer.tv.trailer'
const PAGE = 'dist/trailer.html'

if (!existsSync(PAGE)) {
  console.error(`${PAGE} não existe: rode o build antes.`)
  process.exit(1)
}

copyFileSync(PAGE, `${SERVICE}/trailer.html`)
mkdirSync('out', { recursive: true })

const result = spawnSync('ares-package', ['dist', SERVICE, '-o', 'out'], { stdio: 'inherit', shell: true })
process.exit(result.status ?? 1)
