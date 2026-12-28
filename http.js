/**
 * 爪记的路由零件：读请求体、只放行本机、写 JSON。
 */

export function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let total = 0
    let settled = false
    req.on('data', chunk => {
      if (settled) return
      total += chunk.length
      if (total > limit) {
        settled = true
        reject(new Error('request too large'))
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (settled) return
      settled = true
      resolve(Buffer.concat(chunks).toString('utf8'))
    })
    req.on('error', error => {
      if (settled) return
      settled = true
      reject(error)
    })
  })
}

function isLoopback(address) {
  if (!address) return false
  return address === '::1'
    || address === 'localhost'
    || /^127\./.test(address)
    || /^::ffff:127\./i.test(address)
}

export function sendJson(res, status, body) {
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(JSON.stringify(body))
}

/** 笔记只允许本机访问；返回 false 时已经写好 403。 */
export function guardLoopback(req, res) {
  const address = req.socket && req.socket.remoteAddress
  if (address && !isLoopback(address)) {
    sendJson(res, 403, { ok: false, error: 'loopback only' })
    return false
  }
  return true
}
