import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../.agents/skills/', import.meta.url))
const sources = [
  {
    repo: 'vercel-labs/agent-skills',
    commit: '18e8440f8e9eebe072fe1617bf19af957e942a97',
    skills: {
      'react-best-practices': '498796db66357b3f5c040807b8e3e160d3abe71157e161bcb0679b0dad8c252f',
      'web-design-guidelines': '27eb790657f4b98b984a03454ed8efc829b753ade4fbc62396c1de24ba97cb48',
    },
  },
  {
    repo: 'shadcn-ui/ui',
    commit: '00d00f6a6c64c5854dcfa5be1351d9f00c57383c',
    skills: { shadcn: 'ceb1ece29bf82bc9b844d7a3ac68745265d241c68092953c9713e64ba7764853' },
  },
]

// Hash relative paths and file contents in a stable order across platforms.
function digest(dir) {
  const hash = createHash('sha256')
  for (const path of readdirSync(dir, { recursive: true }).sort()) {
    const file = join(dir, path)
    const stat = lstatSync(file)
    if (stat.isDirectory()) continue
    if (!stat.isFile()) throw new Error('Unsupported file: ' + file)
    hash.update(JSON.stringify([path.replaceAll('\\', '/'), stat.size]))
    hash.update(readFileSync(file))
  }
  return hash.digest('hex')
}

function verify(dir, expected) {
  if (!lstatSync(dir).isDirectory() || !existsSync(join(dir, 'SKILL.md')) || digest(dir) !== expected) {
    throw new Error('Integrity check failed. Inspect the files before retrying: ' + dir)
  }
}

mkdirSync(root, { recursive: true })
for (const { repo, commit, skills } of sources) {
  const missing = []
  for (const [name, expected] of Object.entries(skills)) {
    const dir = join(root, name)
    if (!existsSync(dir)) missing.push(name)
    else {
      verify(dir, expected)
      console.log('Verified', name)
    }
  }
  if (!missing.length) continue

  const temp = mkdtempSync(join(root, '.setup-'))
  const git = (...args) => execFileSync('git', ['-C', temp, ...args], { encoding: 'utf8' })
  try {
    git('init', '--quiet')
    git('config', 'core.autocrlf', 'false')
    git('remote', 'add', 'origin', 'https://github.com/' + repo + '.git')
    git('fetch', '--quiet', '--depth=1', '--filter=blob:none', 'origin', commit)
    if (git('rev-parse', 'FETCH_HEAD').trim() !== commit) throw new Error('Unexpected revision')
    git('sparse-checkout', 'set', '--no-cone', ...missing.map(name => '/skills/' + name + '/'))
    git('checkout', '--quiet', '--detach', 'FETCH_HEAD')
    for (const name of missing) verify(join(temp, 'skills', name), skills[name])
    for (const name of missing) {
      renameSync(join(temp, 'skills', name), join(root, name))
      console.log('Installed', name)
    }
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
}
