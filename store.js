/**
 * 爪记的文件存储：一个工作区一个 JSON 文件。
 *
 * 目录布局：<dir>/workspaces/<workspaceId>.json
 * 内容：{ version, workspaceId, updatedAt, items }
 */
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

/** 一个工作区的笔记上限，防止客户端异常时把文件撑爆。 */
const MAX_ITEMS = 1000
/** 单条笔记正文上限（字符）。 */
const MAX_TEXT = 8000

const ID_PATTERN = /^[A-Za-z0-9_-]{1,80}$/

export class InvalidWorkspaceError extends Error {
  constructor(workspaceId) {
    super('invalid workspace id: ' + String(workspaceId))
    this.name = 'InvalidWorkspaceError'
  }
}

function asText(value, limit) {
  return typeof value === 'string' ? value.slice(0, limit) : ''
}

function asTime(value, fallback) {
  const time = typeof value === 'number' && Number.isFinite(value) ? Math.trunc(value) : fallback
  return time > 0 ? time : fallback
}

function newId() {
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8)
}

/** 只保留客户端字段里认识的形状，避免坏数据写进文件。 */
export function sanitizeItems(input) {
  if (!Array.isArray(input)) return []
  const items = []
  for (const raw of input.slice(0, MAX_ITEMS)) {
    if (!raw || typeof raw !== 'object') continue
    const text = asText(raw.text, MAX_TEXT).trim()
    if (!text) continue
    const createdAt = asTime(raw.createdAt, Date.now())
    const item = {
      id: ID_PATTERN.test(String(raw.id)) ? String(raw.id) : newId(),
      text,
      createdAt,
      updatedAt: asTime(raw.updatedAt, createdAt),
      status: raw.status === 'done' ? 'done' : 'open',
    }
    const sentAt = asTime(raw.sentAt, 0)
    if (sentAt) item.sentAt = sentAt
    const source = raw.source
    if (source && typeof source === 'object') {
      const sessionId = asText(source.sessionId, 160)
      if (sessionId) {
        item.source = { sessionId, title: asText(source.title, 200) }
      }
    }
    items.push(item)
  }
  return items
}

/**
 * 建一个工作区笔记存储。
 * @param {{ dir: string }} options - 插件数据目录。
 */
export function createStore({ dir }) {
  const root = join(dir, 'workspaces')

  function fileFor(workspaceId) {
    if (typeof workspaceId !== 'string' || !ID_PATTERN.test(workspaceId)) {
      throw new InvalidWorkspaceError(workspaceId)
    }
    return join(root, workspaceId + '.json')
  }

  function read(workspaceId) {
    const file = fileFor(workspaceId)
    let raw
    try {
      raw = readFileSync(file, 'utf8')
    } catch (error) {
      if (error && error.code === 'ENOENT') {
        return { workspaceId, items: [], updatedAt: null }
      }
      throw error
    }
    let parsed
    try {
      parsed = JSON.parse(raw)
    } catch {
      return { workspaceId, items: [], updatedAt: null }
    }
    return {
      workspaceId,
      items: sanitizeItems(parsed && parsed.items),
      updatedAt: typeof (parsed && parsed.updatedAt) === 'number' ? parsed.updatedAt : null,
    }
  }

  function write(workspaceId, items) {
    const file = fileFor(workspaceId)
    const clean = sanitizeItems(items)
    const updatedAt = Date.now()
    const body = JSON.stringify({ version: 1, workspaceId, updatedAt, items: clean }, null, 2)
    mkdirSync(root, { recursive: true })
    const temp = file + '.' + process.pid + '.tmp'
    writeFileSync(temp, body, 'utf8')
    try {
      renameSync(temp, file)
    } catch (error) {
      // Windows 上目标文件被占用时 rename 可能失败；退回直接覆盖，并清掉临时文件。
      try {
        rmSync(temp, { force: true })
      } catch {
        /* 忽略清理失败 */
      }
      writeFileSync(file, body, 'utf8')
    }
    return { workspaceId, updatedAt, count: clean.length }
  }

  return { dir, root, fileFor, read, write }
}
