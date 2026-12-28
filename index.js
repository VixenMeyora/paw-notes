/**
 * 爪记（paw-notes）· 宿主半侧
 *
 * 只做两件事：把每个工作区的笔记读写到 DSH 数据目录，并把
 * `/paw-notes/state`、`/paw-notes/save` 注册成本机路由给浏览器用。
 * 数据目录默认是 `$DSH_HOME/paw-notes/workspaces/<workspaceId>.json`。
 */
import { homedir } from 'node:os'
import { join } from 'node:path'
import { readBody, sendJson, guardLoopback } from './http.js'
import { createStore, InvalidWorkspaceError } from './store.js'

export const inject = ['webServer']

/** 请求体上限：一整本笔记（最多 1000 条）也远小于这个值。 */
const BODY_LIMIT = 512 * 1024

export function apply(ctx, config = {}) {
  const home = process.env.DSH_HOME || join(homedir(), '.dsh')
  const configuredDir = config && typeof config.dir === 'string' ? config.dir.trim() : ''
  const dir = configuredDir || join(home, 'paw-notes')
  const store = createStore({ dir })

  const web = ctx.get('webServer')
  if (!web || typeof web.register !== 'function') {
    console.warn('[paw-notes] 没有 webServer 服务，笔记路由未注册')
    return
  }

  const guarded = handler => async (req, res) => {
    try {
      await handler(req, res)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      try {
        sendJson(res, 500, { ok: false, error: message })
      } catch {
        /* 响应已发出 */
      }
    }
  }

  const state = async (req, res) => {
    if (!guardLoopback(req, res)) return
    const url = new URL(req.url || '/', 'http://localhost')
    const workspaceId = url.searchParams.get('workspace') || ''
    try {
      sendJson(res, 200, { ok: true, ...store.read(workspaceId) })
    } catch (error) {
      if (error instanceof InvalidWorkspaceError) {
        sendJson(res, 400, { ok: false, error: 'invalid workspace id' })
        return
      }
      throw error
    }
  }

  const save = async (req, res) => {
    if (!guardLoopback(req, res)) return
    let body
    try {
      body = await readBody(req, BODY_LIMIT)
    } catch (error) {
      sendJson(res, 413, { ok: false, error: error instanceof Error ? error.message : 'request too large' })
      return
    }
    let parsed
    try {
      parsed = JSON.parse(body)
    } catch {
      sendJson(res, 400, { ok: false, error: 'invalid json' })
      return
    }
    if (!parsed || typeof parsed !== 'object') {
      sendJson(res, 400, { ok: false, error: 'invalid body' })
      return
    }
    try {
      const saved = store.write(parsed.workspaceId, parsed.items)
      sendJson(res, 200, { ok: true, ...saved })
    } catch (error) {
      if (error instanceof InvalidWorkspaceError) {
        sendJson(res, 400, { ok: false, error: 'invalid workspace id' })
        return
      }
      throw error
    }
  }

  for (const path of ['/paw-notes/state', '/api/paw-notes/state']) {
    ctx.effect(() => web.register({ kind: 'exact', path, handler: guarded(state) }))
  }
  for (const path of ['/paw-notes/save', '/api/paw-notes/save']) {
    ctx.effect(() => web.register({ kind: 'exact', path, handler: guarded(save) }))
  }
}
