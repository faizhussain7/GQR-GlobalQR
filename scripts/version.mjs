import { appendFileSync, readFileSync, writeFileSync } from 'node:fs'

const fail = (message) => {
  console.error(message)
  process.exit(1)
}

const request = process.argv[2] ?? 'current'
const app = readFileSync('app.json', 'utf8')
const { version: from, android } = JSON.parse(app).expo
let versionCode = android.versionCode
if (!Number.isInteger(versionCode)) fail('app.json needs a whole number at expo.android.versionCode')

const parse = (text) => {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(text)
  return match ? match.slice(1).map(Number) : null
}
const [major, minor, patch] = parse(from) ?? fail(`app.json has an unexpected version: ${from}`)
const bumps = {
  current: from,
  major: `${major + 1}.0.0`,
  minor: `${major}.${minor + 1}.0`,
  patch: `${major}.${minor}.${patch + 1}`,
}
const version = bumps[request] ?? request
const next = parse(version) ?? fail(`Use current, patch, minor, major or a number like 2.4.0, not "${request}"`)

if (version !== from) {
  const older = next.map((part, i) => part - [major, minor, patch][i]).find((difference) => difference !== 0) < 0
  if (older) fail(`${version} is lower than the current ${from}`)
  versionCode += 1

  const edit = (file, pattern, value) => {
    const text = readFileSync(file, 'utf8')
    if (!pattern.test(text)) fail(`Could not find the version in ${file}`)
    const swap = (_, before, between) => before + value + (typeof between === 'string' ? between + value : '')
    writeFileSync(file, text.replace(pattern, swap))
  }
  edit('app.json', /("version": ")\d+\.\d+\.\d+/, version)
  edit('app.json', /("versionCode": )\d+/, versionCode)
  edit('package.json', /("version": ")\d+\.\d+\.\d+/, version)
  edit('README.md', /(!\[Version )\d+\.\d+\.\d+(\]\(https:\/\/img\.shields\.io\/badge\/Version-)\d+\.\d+\.\d+/, version)

  const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'))
  lock.version = lock.packages[''].version = version
  writeFileSync('package-lock.json', `${JSON.stringify(lock, null, 2)}\n`)
}

console.log(`version ${version} (versionCode ${versionCode})`)
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `version=${version}\nversion_code=${versionCode}\n`)
