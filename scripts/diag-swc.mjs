// TEMPORARY: prints why @swc/core fails to load on the Cloudflare build. Delete after use.
import { readdirSync, existsSync, readFileSync } from 'node:fs'
import { execSync } from 'node:child_process'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const run = (cmd) => {
  try {
    return execSync(cmd, { encoding: 'utf8' }).trim()
  } catch (e) {
    return `failed: ${e.message.split('\n')[0]}`
  }
}

console.log('--- swc diagnostics ---')
console.log('node', process.version, process.platform, process.arch)
console.log('glibc runtime:', process.report?.getReport?.().header?.glibcVersionRuntime ?? 'none')
console.log('npm omit:', run('npm config get omit'), '| optional:', run('npm config get optional'))
console.log('SWC_NATIVE_BINDING_CACHE =', JSON.stringify(process.env.SWC_NATIVE_BINDING_CACHE))
console.log('HOME =', process.env.HOME, '| XDG_CACHE_HOME =', process.env.XDG_CACHE_HOME)
console.log('/tmp perms:', run('ls -ld /tmp /opt/buildhome /opt/buildhome/.cache'))
console.log(
    'env:',
    Object.keys(process.env).filter((k) => /^(npm_config_|NPM_CONFIG_|NODE_ENV|CI$)/.test(k))
)
try {
  console.log('ldd mentions musl:', readFileSync('/usr/bin/ldd', 'utf8').includes('musl'))
} catch (e) {
  console.log('ldd read failed:', e.code)
}
console.log('node_modules/@swc:', existsSync('node_modules/@swc') ? readdirSync('node_modules/@swc') : 'MISSING')
const pkg = 'node_modules/@swc/core-linux-x64-gnu'
console.log(pkg, existsSync(pkg) ? readdirSync(pkg) : 'MISSING')
try {
  require('@swc/core')
  console.log('RESULT: @swc/core loaded fine')
} catch (e) {
  console.log('RESULT: failed to load. cause:')
  console.log(e.cause ?? e)
}
console.log('--- end diagnostics ---')