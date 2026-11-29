//wm:zia ulhaq

const fetch = require('node-fetch')
const AdmZip = (() => { try { return require('adm-zip'); } catch { return require('/home/container/node_modules/adm-zip/adm-zip.js'); } })()
const { downloadContentFromMessage } = require('@adiwajshing/baileys')

const GH_TOKEN = 'MASUKAN TOKEN GH KALIAN DISINI'
const GH_OWNER = 'MASUKAN USERNAME GH KALIAN DISINI'
const GH_BRANCH = global.ghBranch || process.env.GH_BRANCH || 'main'
const CONCURRENCY = 3
const STEP_DELAY_MS = 60
const MAX_FILE_BYTES = 25 * 1024 * 1024
const SKIP_PREFIXES = ['sessions/', 'tmp/', 'node_modules/', '.git/']

const sleep = ms => new Promise(r => setTimeout(r, ms))

function renderBar(pct) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)))
  const filled = Math.round(clamped / 10)
  return '█'.repeat(filled) + '░'.repeat(10 - filled) + ' ' + clamped + '%'
}

async function getQuotedDoc(m) {
  const q = m.quoted
  if (!q) return null
  const msg = q.message || q
  const doc = msg.documentMessage || msg.viewOnceMessageV2?.message?.documentMessage || msg.viewOnceMessage?.message?.documentMessage || (q.mtype === 'documentMessage' ? q.msg || q : null)
  if (!doc) return null
  const stream = await downloadContentFromMessage(doc, 'document')
  const chunks = []
  for await (const chunk of stream) chunks.push(chunk)
  return { buffer: Buffer.concat(chunks), fileName: doc.fileName || 'archive.zip' }
}

function ghHeaders() {
  return { Authorization: 'Bearer ' + GH_TOKEN.trim(), Accept: 'application/vnd.github+json', 'User-Agent': 'ZIA-MD-Bot' }
}

async function ghJson(url, opts = {}, retries = 3) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, opts)
      if (res.ok) return await res.json()
      if (attempt < retries && (res.status === 403 || res.status === 429 || res.status >= 500)) {
        await sleep(2000 * Math.pow(2, attempt))
        continue
      }
      const errText = await res.text()
      throw new Error('HTTP ' + res.status + ' ' + errText.slice(0, 160))
    } catch (err) {
      if (attempt < retries) {
        await sleep(2000 * Math.pow(2, attempt))
        continue
      }
      throw err
    }
  }
}

async function repoExists(repo) {
  const res = await fetch('https://api.github.com/repos/' + GH_OWNER + '/' + repo, { headers: ghHeaders() })
  return res.ok
}

async function ensureRepo(repo, isPrivate) {
  const exists = await repoExists(repo)
  if (exists) return false
  await ghJson('https://api.github.com/user/repos', { method: 'POST', headers: { ...ghHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify({ name: repo, private: isPrivate, auto_init: true }) })
  await sleep(1500)
  return true
}

async function getBranchHeadSha(repo) {
  const refData = await ghJson('https://api.github.com/repos/' + GH_OWNER + '/' + repo + '/git/ref/heads/' + encodeURIComponent(GH_BRANCH), { headers: ghHeaders() })
  return refData.object.sha
}

async function createBlob(repo, buf) {
  const data = await ghJson('https://api.github.com/repos/' + GH_OWNER + '/' + repo + '/git/blobs', { method: 'POST', headers: { ...ghHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify({ content: buf.toString('base64'), encoding: 'base64' }) })
  return data.sha
}

async function runPool(items, limit, worker) {
  let idx = 0
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (idx < items.length) {
      const cur = items[idx++]
      await worker(cur)
      if (STEP_DELAY_MS > 0) await sleep(STEP_DELAY_MS)
    }
  })
  await Promise.all(runners)
}

let handler = async (m, { conn, args, text, usedPrefix, command }) => {
  const sock = conn || m.conn
  if (!GH_TOKEN || !GH_TOKEN.trim()) throw 'Token GitHub belum diatur.'
  const rawInput = (text || args.join(' ')).trim()
  if (!rawInput) throw 'Reply file *.zip* lalu ketik:\n*' + usedPrefix + command + ' <nama-repo>|<public/private>*'
  const [repoPart, visPart] = rawInput.split('|').map(s => (s || '').trim())
  const repo = repoPart.replace(/\s+/g, '-')
  if (!repo) throw 'Nama repo tidak valid.'
  const visLower = (visPart || 'private').toLowerCase()
  if (visLower !== 'public' && visLower !== 'private') throw 'Visibilitas harus *public* atau *private*!'
  const isPrivate = visLower === 'private'
  const quoted = await getQuotedDoc(m)
  if (!quoted) throw 'Reply dokumen *.zip* lalu ketik *' + usedPrefix + command + ' <nama-repo>|<public/private>*'
  if (!quoted.fileName.toLowerCase().endsWith('.zip')) throw 'File yang di-reply harus berformat *.zip*!'
  const created = await ensureRepo(repo, isPrivate)
  const zip = new AdmZip(quoted.buffer)
  const rawEntries = zip.getEntries().filter(entry => !entry.isDirectory)
  if (!rawEntries.length) throw 'File zip kosong atau tidak ada file di dalamnya.'
  const tasks = []
  let skipped = 0
  for (const entry of rawEntries) {
    const cleanPath = entry.entryName.replace(/^\/+/, '')
    if (!cleanPath || cleanPath.includes('..') || SKIP_PREFIXES.some(p => cleanPath.startsWith(p))) { skipped++; continue }
    const buf = entry.getData()
    if (buf.length > MAX_FILE_BYTES) { skipped++; continue }
    tasks.push({ cleanPath, buf })
  }
  const initText = (created ? '_Repo baru dibuat (' + visLower + ')._\n' : '') + '_Mengunggah ke *' + GH_OWNER + '/' + repo + '*..._\n' + renderBar(1) + '\n_Proses: 0/' + tasks.length + ' file (skip: ' + skipped + ')_'
  let statusMsg = await sock.sendMessage(m.chat, { text: initText }, { quoted: m })
  let doneCount = 0
  let lastPct = 1
  let lastEditAt = Date.now()
  let editQueue = Promise.resolve()
  function editStatus(textBody) {
    editQueue = editQueue.then(async () => {
      try {
        if (statusMsg && statusMsg.key && typeof sock.sendMessage === 'function') {
          await sock.sendMessage(m.chat, { text: textBody, edit: statusMsg.key })
        } else {
          statusMsg = await sock.sendMessage(m.chat, { text: textBody }, { quoted: m })
        }
      } catch {}
    })
  }
  function onFileDone() {
    const total = tasks.length || 1
    const pct = Math.max(1, Math.min(99, Math.floor((doneCount / total) * 100)))
    const now = Date.now()
    if (pct > lastPct && now - lastEditAt >= 1200) {
      lastPct = pct
      lastEditAt = now
      const body = '_Mengunggah ke *' + GH_OWNER + '/' + repo + '*..._\n' + renderBar(pct) + '\n_Proses: ' + doneCount + '/' + tasks.length + ' file_'
      editStatus(body)
    }
  }
  const treeItems = []
  const failed = []
  await runPool(tasks, CONCURRENCY, async ({ cleanPath, buf }) => {
    try {
      const sha = await createBlob(repo, buf)
      treeItems.push({ path: cleanPath, mode: '100644', type: 'blob', sha })
    } catch (e) {
      failed.push(cleanPath + ' (' + (e.message || 'err') + ')')
    } finally {
      doneCount++
      onFileDone()
    }
  })
  if (!treeItems.length) throw 'Tidak ada blob file yang berhasil dibuat.'
  const baseCommitSha = await getBranchHeadSha(repo)
  const treeData = await ghJson('https://api.github.com/repos/' + GH_OWNER + '/' + repo + '/git/trees', { method: 'POST', headers: { ...ghHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify({ base_tree: baseCommitSha, tree: treeItems }) })
  const commitData = await ghJson('https://api.github.com/repos/' + GH_OWNER + '/' + repo + '/git/commits', { method: 'POST', headers: { ...ghHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'Upload ' + treeItems.length + ' files from ' + quoted.fileName + ' via WhatsApp', tree: treeData.sha, parents: [baseCommitSha] }) })
  await ghJson('https://api.github.com/repos/' + GH_OWNER + '/' + repo + '/git/refs/heads/' + encodeURIComponent(GH_BRANCH), { method: 'PATCH', headers: { ...ghHeaders(), 'Content-Type': 'application/json' }, body: JSON.stringify({ sha: commitData.sha, force: false }) })
  let finalText = renderBar(100) + '\nSelesai! *' + treeItems.length + '/' + tasks.length + '* file ter-commit sekaligus ke *' + GH_OWNER + '/' + repo + '* (' + visLower + ', branch: ' + GH_BRANCH + ').'
  if (skipped > 0) finalText += '\n_Dilewati: ' + skipped + ' file._'
  if (failed.length > 0) finalText += '\n_Gagal (' + failed.length + '): ' + failed.slice(0, 4).join(', ') + '_'
  editStatus(finalText)
  await editQueue
}

handler.help = ['upgh <nama-repo>|<public/private>']
handler.tags = ['owner']
handler.command = /^(uploadgh|upgh|pushgh)$/i
handler.rowner = true

module.exports = handler
