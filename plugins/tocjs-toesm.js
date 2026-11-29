const fs = require('node:fs')
const path = require('node:path')

function cjsToEsm(src) {
  let out = String(src || '')

  out = out.replace(
    /^[ \t]*const\s+\{\s*([^}]+?)\s*\}\s*=\s*require\((['"])([^'"]+)\2\)[ \t]*;?[ \t]*$/gm,
    (_, names, q, mod) => `import { ${names.trim()} } from ${q}${mod}${q}`
  )

  out = out.replace(
    /^[ \t]*(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*require\((['"])([^'"]+)\2\)[ \t]*;?[ \t]*$/gm,
    (_, name, q, mod) => `import ${name} from ${q}${mod}${q}`
  )

  out = out.replace(/^[ \t]*module\.exports\s*=\s*/gm, 'export default ')
  out = out.replace(/^[ \t]*exports\.([A-Za-z_$][\w$]*)\s*=\s*/gm, 'export const $1 = ')

  return out
}

function esmToCjs(src) {
  let out = String(src || '')

  out = out.replace(
    /^[ \t]*import\s+\{\s*([^}]+?)\s*\}\s*from\s*(['"])([^'"]+)\2[ \t]*;?[ \t]*$/gm,
    (_, names, q, mod) => `const { ${names.trim()} } = require(${q}${mod}${q})`
  )

  out = out.replace(
    /^[ \t]*import\s+([A-Za-z_$][\w$]*)\s*from\s*(['"])([^'"]+)\2[ \t]*;?[ \t]*$/gm,
    (_, name, q, mod) => `const ${name} = require(${q}${mod}${q})`
  )

  out = out.replace(/^[ \t]*export\s+default\s+/gm, 'module.exports = ')
  out = out.replace(/^[ \t]*export\s+(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*/gm, 'exports.$1 = ')

  return out
}

function resolveSource(m, text) {
  const quotedText = (m && m.quoted && (m.quoted.text || m.quoted.caption)) || ''
  const rawArg = String(text || '').trim()
  const cleanArg = rawArg.replace(/^(toesm|tocjs)\s*/i, '').trim()

  const looksLikePath = cleanArg && !cleanArg.includes('\n') && !cleanArg.includes('require(') && !cleanArg.includes('import ')
  const candidatePath = looksLikePath ? path.resolve('/home/container', cleanArg) : null

  if (candidatePath && fs.existsSync(candidatePath) && fs.statSync(candidatePath).isFile()) {
    return {
      filePath: candidatePath,
      source: fs.readFileSync(candidatePath, 'utf8')
    }
  }

  return {
    filePath: null,
    source: quotedText || cleanArg
  }
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
  const rawArg = String(text || '').trim()
  const isToCjs = /cjs/i.test(command) || /^tocjs\b/i.test(rawArg)
  const { filePath, source } = resolveSource(m, text)

  if (!source) {
    return m.reply(
      `Reply kode/pesan atau beri path file.\nContoh:\n${usedPrefix}toesm plugins/file.js\n${usedPrefix}tocjs plugins/file.js`
    )
  }

  const toEsm = !isToCjs
  const result = toEsm ? cjsToEsm(source) : esmToCjs(source)

  if (filePath) {
    fs.writeFileSync(filePath, result, 'utf8')
    return m.reply(`Berhasil ubah ${path.relative('/home/container', filePath)} ke ${toEsm ? 'ESM' : 'CJS'}!`)
  }

  return conn.sendMessage(m.chat, { text: result }, { quoted: m })
}

handler.help = ['tocjs-toesm', 'toesm', 'tocjs']
handler.tags = ['tools']
handler.command = /^(tocjs-toesm|toesm|tocjs)$/i

module.exports = handler
