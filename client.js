/**
 * 爪记（paw-notes）· 浏览器半侧
 *
 * 在右侧栏注册一种标签页：按工作区读写的待问清单。
 * 数据经宿主路由 `/paw-notes/state`、`/paw-notes/save` 存取；
 * 「填入」只把问题放进输入框，由用户自己按回车发送。
 *
 * ⚠️ 本文件 __ModuleLoader__.load({ id }) 的 id 必须严格等于 package.json 的 name。
 */
window.__ModuleLoader__.load({
  id: '@local/paw-notes',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /** 标签实现身份；同时是正文插槽的 key。 */
    const TAB_ID = '@local/paw-notes'
    /** 标签类型；`openTab` 按它打开。 */
    const TAB_KIND = 'paw-notes'
    /** 客户端文案命名空间。 */
    const NS = 'paw-notes'
    /** 宿主路由的两种前缀：桌面端走 /api 桥，浏览器直连路由。 */
    const ROUTES = ['/api/paw-notes', '/paw-notes']
    /** 稳定空数组：工作区还没解析出来时不触发无意义的重渲染。 */
    const NO_ITEMS = []

    const DICTS = {
      en: {
        'tab.title': 'Paw notes',
        'guide.title': 'Paw notes · to ask',
        'tab.guide': 'Keep the questions you cannot ask yet; put one back into the composer when this thread settles.',
        'panel.title': 'Paw notes',
        'panel.pending': '{n} open',
        'panel.none': 'All caught up',
        'panel.workspace': 'Workspace',
        'panel.unknown': 'Unnamed workspace',
        'panel.sessionScoped': 'This conversation only',
        'composer.placeholder': 'What is on your mind? Note it here first…',
        'composer.add': 'Jot it down',
        'composer.hint': 'Enter to add · Shift+Enter for a new line',
        'group.open': 'To ask',
        'group.done': 'Handled',
        'empty.title': 'Nothing noted yet',
        'empty.body': 'Drop a thought here; when the current thread settles, put it back into the composer one by one.',
        'empty.filtered': 'Nothing noted in this conversation yet.',
        'empty.filteredHint': 'The whole workspace still has {n} open.',
        'empty.filteredCaughtUp': 'No open questions in this chat; handled ones are still in the list.',
        'empty.openCleared': 'No open questions. Note the next one in the box above.',
        'empty.noworkspace': 'This conversation is not in a workspace, so notes cannot be stored.',
        'source.current': 'this chat',
        'source.other': 'another chat',
        'action.fill': 'Fill',
        'action.send': 'Fill & send',
        'action.open': 'Open Paw notes',
        'action.sendHint': 'Fill and send now; it will take the current turn',
        'action.showAll': 'Show all',
        'action.edit': 'Edit',
        'action.delete': 'Delete',
        'action.done': 'Mark handled',
        'action.save': 'Save',
        'action.cancel': 'Cancel',
        'action.retry': 'Retry',
        'status.loading': 'Loading notes…',
        'status.saving': 'Saving…',
        'status.saved': 'Saved',
        'status.saveError': 'Save failed',
        'status.loadError': 'Could not load notes',
        'status.filled': 'Filled into the composer',
        'status.sent': 'Sent, moved to handled',
        'status.movedDone': 'Moved to handled',
        'status.fillError': 'Could not fill the composer',
        'status.sendError': 'Could not send',
        'status.undo': 'Deleted',
        'status.undoAction': 'Undo',
        'status.noInput': 'The composer is not available here.',
        'confirm.replace': 'The composer already has a draft. Sending will replace it.',
        'confirm.replaceSend': 'Replace & send',
        'meta.sent': 'sent',
        'filter.all': 'All',
        'filter.session': 'This chat',
        'time.justNow': 'just now',
        'time.minutesAgo': '{n} min ago',
        'page.unavailable': 'The right sidebar is not available in this build.',
      },
      zh: {
        'tab.title': '爪记',
        'guide.title': '爪记 · 待问',
        'tab.guide': '攒下暂时来不及问的问题，等这一轮忙完再填回输入框。',
        'panel.title': '爪记',
        'panel.pending': '{n} 条待问',
        'panel.none': '都清干净了',
        'panel.workspace': '工作区',
        'panel.unknown': '未命名工作区',
        'panel.sessionScoped': '仅本对话',
        'composer.placeholder': '想到什么？先记在这里…',
        'composer.add': '记下',
        'composer.hint': 'Enter 记下 · Shift+Enter 换行',
        'group.open': '待问',
        'group.done': '已处理',
        'empty.title': '还没有记下的问题',
        'empty.body': '想到什么就先丢进来；等手头这一轮忙完，再一条条填回输入框。',
        'empty.filtered': '本对话还没有记下问题。',
        'empty.filteredHint': '全部里还有 {n} 条待问。',
        'empty.filteredCaughtUp': '本对话没有待问了；已经处理的还在清单里。',
        'empty.openCleared': '待问清空了。新问题记在上面的框里。',
        'empty.noworkspace': '当前对话不属于任何工作区，笔记暂时没有地方存。',
        'source.current': '本对话',
        'source.other': '其他对话',
        'action.fill': '填入',
        'action.send': '直发',
        'action.open': '打开爪记',
        'action.sendHint': '填入并立即发送，会占用当前轮次',
        'action.showAll': '看全部',
        'action.edit': '编辑',
        'action.delete': '删除',
        'action.done': '标记已处理',
        'action.save': '保存',
        'action.cancel': '取消',
        'action.retry': '重试',
        'status.loading': '正在读取笔记…',
        'status.saving': '保存中…',
        'status.saved': '已保存',
        'status.saveError': '保存失败',
        'status.loadError': '读取失败',
        'status.filled': '已填入输入框',
        'status.sent': '已发送，移到已处理',
        'status.movedDone': '已移到已处理',
        'status.fillError': '填入失败',
        'status.sendError': '发送失败',
        'status.undo': '已删除',
        'status.undoAction': '撤销',
        'status.noInput': '这里拿不到输入框。',
        'confirm.replace': '输入框里已有草稿，直发会替换它。',
        'confirm.replaceSend': '替换并发送',
        'meta.sent': '已发',
        'filter.all': '全部',
        'filter.session': '本对话',
        'time.justNow': '刚刚',
        'time.minutesAgo': '{n} 分钟前',
        'page.unavailable': '当前版本没有右侧栏，爪记暂时无处安放。',
      },
    }

    const CSS = [
      '.paw-notes-root{display:flex;flex-direction:column;height:100%;min-height:0;overflow:hidden;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.5}',
      '.paw-notes-header{padding:13px 16px 10px;border-bottom:1px solid var(--dsw-alias-border-l1);flex:none}',
      '.paw-notes-title-row{display:flex;align-items:baseline;gap:8px;min-width:0}',
      '.paw-notes-title{font-size:14px;font-weight:600;letter-spacing:-.01em;flex:none}',
      '.paw-notes-count{font-size:11.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.paw-notes-status{margin-left:auto;font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap;flex:none;max-width:52%;overflow:hidden;text-overflow:ellipsis}',
      '.paw-notes-status.is-error{color:var(--dsw-alias-state-error-primary)}',
      '.paw-notes-status.is-ok{color:var(--dsw-alias-label-secondary)}',
      '.paw-notes-workspace{margin-top:4px;font-size:11.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.paw-notes-filters{display:flex;gap:6px;margin-top:9px}',
      '.paw-notes-chip{height:26px;padding:0 10px;font-size:11.5px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;line-height:24px}',
      '.paw-notes-chip:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}',
      '.paw-notes-chip.is-active{border-color:var(--dsw-alias-button-ghost-active-border);background:var(--dsw-alias-button-ghost-active-fill);color:var(--dsw-alias-label-primary)}',
      '.paw-notes-composer{padding:12px 16px;border-bottom:1px solid var(--dsw-alias-border-l1);display:flex;flex-direction:column;gap:8px;flex:none}',
      '.paw-notes-input{width:100%;box-sizing:border-box;min-height:62px;max-height:160px;padding:9px 11px;border-radius:var(--dsw-radius-md,12px);border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px;line-height:1.6;outline:none;resize:none;overflow-y:auto}',
      '.paw-notes-input:focus{border-color:var(--dsw-alias-brand-primary)}',
      '.paw-notes-input::placeholder{color:var(--dsw-alias-label-secondary)}',
      '.paw-notes-composer-row{display:flex;align-items:center;gap:8px}',
      '.paw-notes-hint{font-size:10.5px;color:var(--dsw-alias-label-secondary);flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.paw-notes-btn{height:28px;padding:0 10px;font-size:11.5px;border-radius:var(--dsw-radius-sm,8px);border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;white-space:nowrap;line-height:26px}',
      '.paw-notes-btn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}',
      '.paw-notes-btn:disabled{opacity:.45;cursor:default}',
      '.paw-notes-btn-primary{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}',
      '.paw-notes-btn-primary:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-brand-primary)}',
      '.paw-notes-btn-ghost{border-color:transparent}',
      '.paw-notes-danger:hover:not(:disabled){color:var(--dsw-alias-state-error-primary)}',
      '.paw-notes-notice{margin:8px 16px 0;padding:7px 10px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);display:flex;align-items:center;gap:8px;font-size:11.5px;color:var(--dsw-alias-label-secondary);flex:none}',
      '.paw-notes-notice.is-error{border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}',
      '.paw-notes-notice-text{flex:1;min-width:0;line-height:1.5;word-break:break-word}',
      '.paw-notes-notice-actions{display:flex;gap:4px;flex:none}',
      '.paw-notes-list{flex:1;min-height:0;overflow-y:auto;padding:4px 16px 24px}',
      '.paw-notes-group-head{display:flex;align-items:center;justify-content:space-between;width:100%;box-sizing:border-box;gap:6px;margin:10px 0 7px;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}',
      '.paw-notes-group-head.is-toggle{background:none;border:0;padding:0;font:inherit;font-size:10.5px;letter-spacing:inherit;text-transform:inherit;color:inherit;cursor:pointer}',
      '.paw-notes-group-head.is-toggle:hover{color:var(--dsw-alias-label-primary)}',
      '.paw-notes-group-count{opacity:.75}',
      '.paw-notes-item{border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md,12px);background:var(--dsw-alias-card-fill);padding:9px 11px 8px;margin-bottom:8px;transition:border-color .15s,background .15s}',
      '.paw-notes-item:hover{border-color:var(--dsw-alias-border-l3);background:var(--dsw-alias-card-fill-hover)}',
      '.paw-notes-item.is-new{border-color:var(--dsw-alias-brand-primary)}',
      '.paw-notes-item.is-done .paw-notes-text{color:var(--dsw-alias-label-secondary);text-decoration:line-through;text-decoration-thickness:1px}',
      '.paw-notes-item-row{display:flex;align-items:flex-start;gap:8px}',
      '.paw-notes-check-hit{flex:none;display:flex;align-items:center;justify-content:center;width:24px;height:24px;margin:-4px -4px 0 -4px;cursor:pointer}',
      '.paw-notes-check{width:16px;height:16px;margin:0;accent-color:var(--dsw-alias-brand-primary);cursor:pointer}',
      '.paw-notes-text{flex:1;min-width:0;font-size:12.5px;line-height:1.65;white-space:pre-wrap;word-break:break-word}',
      '.paw-notes-edit{flex:1;min-width:0;box-sizing:border-box;min-height:58px;padding:7px 9px;border-radius:var(--dsw-radius-sm,8px);border:1px solid var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font:inherit;font-size:12.5px;line-height:1.6;outline:none;resize:vertical}',
      '.paw-notes-actions{display:flex;gap:2px;flex-wrap:wrap;margin:3px 0 0 32px}',
      '.paw-notes-actions.is-open{margin-left:32px}',
      '.paw-notes-meta{display:flex;align-items:center;gap:6px;margin:5px 0 0 32px;font-size:10.5px;color:var(--dsw-alias-label-secondary);flex-wrap:wrap}',
      '.paw-notes-dot{opacity:.55}',
      '.paw-notes-source{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.paw-notes-sent{color:var(--dsw-alias-label-secondary)}',
      '.paw-notes-cleared{margin:12px 0 2px;font-size:11.5px;line-height:1.6;color:var(--dsw-alias-label-secondary)}',
      '.paw-notes-empty{padding:36px 10px;text-align:center}',
      '.paw-notes-empty-icon{display:flex;justify-content:center;opacity:.4;margin-bottom:10px}',
      '.paw-notes-empty-title{font-size:13px;font-weight:600;margin-bottom:6px}',
      '.paw-notes-empty-body{font-size:11.5px;line-height:1.7;color:var(--dsw-alias-label-secondary);max-width:34ch;margin:0 auto;white-space:pre-wrap}',
      '.paw-notes-empty button{margin-top:12px}',
      '.paw-notes-center{padding:28px 12px;text-align:center;font-size:12px;color:var(--dsw-alias-label-secondary)}',
      '.paw-notes-center.is-error{color:var(--dsw-alias-state-error-primary)}',
      '.paw-notes-center button{margin-top:10px}',
    ].join('\n')

    /** 输入框工具条上的入口按钮只需要自己这一小块样式。 */
    const OPEN_CSS = [
      '.paw-notes-open{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:var(--dsw-radius-sm,8px);background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}',
      '.paw-notes-open:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}',
    ].join('\n')

    /** 标签的指南页图标。 */
    function GuideIcon(props) {
      const size = typeof props.size === 'number' && props.size > 0 ? Math.round(props.size) : 18
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.6,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
          focusable: 'false',
          style: { display: 'block' },
        },
        h('path', { key: 'page', d: 'M7 3.8h7.2L19 8.6v11.6H7z' }),
        h('path', { key: 'fold', d: 'M14.2 3.8v4.8H19' }),
        h('ellipse', { key: 'paw', cx: 12.6, cy: 15, rx: 2.4, ry: 2 }),
        h('circle', { key: 'toe1', cx: 9.9, cy: 12.6, r: 0.8 }),
        h('circle', { key: 'toe2', cx: 14.9, cy: 12.4, r: 0.8 }),
        h('circle', { key: 'toe3', cx: 11.7, cy: 11.6, r: 0.8 }),
        h('circle', { key: 'toe4', cx: 13.7, cy: 11.6, r: 0.8 })
      )
    }

    function messageOf(error) {
      return error instanceof Error ? error.message : String(error)
    }

    function newId() {
      try {
        if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
      } catch {
        /* 退回时间戳 */
      }
      return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8)
    }

    async function call(suffix, init) {
      let lastError
      for (const base of ROUTES) {
        try {
          const response = await fetch(base + suffix, { cache: 'no-store', ...init })
          const data = await response.json().catch(() => null)
          if (response.ok && data && data.ok) return data
          lastError = new Error((data && data.error) || 'HTTP ' + response.status)
        } catch (error) {
          lastError = error
        }
      }
      throw lastError || new Error('network error')
    }

    async function loadNotes(workspaceId) {
      const data = await call('/state?workspace=' + encodeURIComponent(workspaceId))
      return { items: Array.isArray(data.items) ? data.items : [], updatedAt: data.updatedAt ?? null }
    }

    async function saveNotes(workspaceId, items, keepalive) {
      await call('/save', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ workspaceId, items }),
        ...(keepalive ? { keepalive: true } : {}),
      })
    }

    function timeLabel(timestamp, t) {
      const now = Date.now()
      const diff = now - timestamp
      if (diff >= 0 && diff < 60_000) return t('time.justNow')
      if (diff >= 0 && diff < 3_600_000) return t('time.minutesAgo').replace('{n}', String(Math.floor(diff / 60_000)))
      const date = new Date(timestamp)
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const hour = String(date.getHours()).padStart(2, '0')
      const minute = String(date.getMinutes()).padStart(2, '0')
      return month + '-' + day + ' ' + hour + ':' + minute
    }

    /** 不依赖 hook 的空读取器，用来保持 hook 顺序稳定。 */
    const NO_HOOK = () => undefined

    function registerTexts(ctx) {
      const install = () => {
        const disposers = []
        for (const locale of Object.keys(DICTS)) {
          try {
            disposers.push(ctx.locale.register(NS, locale, DICTS[locale]))
          } catch (error) {
            console.error('[paw-notes] locale register failed: ' + locale, error)
          }
        }
        return () => {
          while (disposers.length > 0) {
            try {
              disposers.pop()()
            } catch {
              /* 已释放 */
            }
          }
        }
      }
      if (typeof ctx.effect === 'function') ctx.effect(install)
      else install()
    }

    function createBody(ctx) {
      const t = ctx.locale.bind(NS)

      return function PawNotesBody(props) {
        const sessionId = props.sessionId
        const inputActions = props.inputActions
        const useWorkspaces = typeof props.useWorkspaces === 'function' ? props.useWorkspaces : NO_HOOK
        const useSessions = typeof props.useSessions === 'function' ? props.useSessions : NO_HOOK
        const useInput = typeof props.useInput === 'function' ? props.useInput : NO_HOOK

        const [, bumpLocale] = React.useReducer(value => value + 1, 0)
        React.useEffect(() => {
          let off = null
          try {
            off = ctx.locale.subscribe(() => bumpLocale())
          } catch {
            off = null
          }
          return () => {
            if (off) {
              try {
                off()
              } catch {
                /* 已释放 */
              }
            }
          }
        }, [])

        const workspaceSnapshot = useWorkspaces(state => state)
        const sessionTitle = useSessions(state => {
          const row = state && state.byId ? state.byId[sessionId] : undefined
          return row ? row.displayTitle || row.title : undefined
        })
        const inputState = useInput(state => state)

        const workspaceList = workspaceSnapshot && Array.isArray(workspaceSnapshot.items) ? workspaceSnapshot.items : NO_ITEMS
        const workspacesReady = workspaceSnapshot ? workspaceSnapshot.phase !== 'pending' : false
        const workspace = sessionId
          ? workspaceList.find(row => Array.isArray(row.sessionIds) && row.sessionIds.includes(sessionId))
          : undefined
        const workspaceKey = workspace
          ? String(workspace.workspaceId)
          : sessionId && workspacesReady
            ? 'session-' + String(sessionId)
            : null
        const workspaceName = workspace
          ? workspace.displayTitle || workspace.title || workspace.path || ''
          : ''

        const inputDraft = inputState && typeof inputState.draft === 'string' ? inputState.draft : ''

        const [notes, setNotes] = React.useState({ key: null, phase: 'idle', items: NO_ITEMS, error: null })
        const notesRef = React.useRef(notes)
        notesRef.current = notes

        const [reloadTick, setReloadTick] = React.useState(0)
        const [draft, setDraft] = React.useState('')
        const [filter, setFilter] = React.useState('all')
        const [showDone, setShowDone] = React.useState(false)
        const [saveState, setSaveState] = React.useState('idle')
        const [saveError, setSaveError] = React.useState('')
        const [flash, setFlash] = React.useState(null)
        const [editingId, setEditingId] = React.useState(null)
        const [editText, setEditText] = React.useState('')
        const [confirmSendId, setConfirmSendId] = React.useState(null)
        const [removed, setRemoved] = React.useState(null)
        const [justAdded, setJustAdded] = React.useState(null)

        const listRef = React.useRef(null)
        const inputRef = React.useRef(null)
        const saveTimer = React.useRef(null)
        const pendingSave = React.useRef(null)
        const flashTimer = React.useRef(null)
        const undoableTimer = React.useRef(null)
        const removedRef = React.useRef(null)
        removedRef.current = removed
        const scrollToEnd = React.useRef(false)

        // ── 读取 ────────────────────────────────────────────────────
        React.useEffect(() => {
          if (!workspaceKey) {
            setNotes({ key: null, phase: 'idle', items: NO_ITEMS, error: null })
            return undefined
          }
          let alive = true
          setNotes({ key: workspaceKey, phase: 'loading', items: NO_ITEMS, error: null })
          loadNotes(workspaceKey)
            .then(result => {
              if (!alive) return
              setNotes({ key: workspaceKey, phase: 'ready', items: result.items, error: null })
              setSaveState('idle')
            })
            .catch(error => {
              if (!alive) return
              setNotes({ key: workspaceKey, phase: 'error', items: NO_ITEMS, error: messageOf(error) })
            })
          return () => {
            alive = false
          }
        }, [workspaceKey, reloadTick])

        // ── 保存 ────────────────────────────────────────────────────
        const flushSave = React.useCallback(async () => {
          const pending = pendingSave.current
          if (!pending) return
          pendingSave.current = null
          setSaveState('saving')
          try {
            await saveNotes(pending.key, pending.items)
            setSaveState('saved')
            setSaveError('')
          } catch (error) {
            pendingSave.current = pending
            setSaveState('error')
            setSaveError(messageOf(error))
          }
        }, [])

        const scheduleSave = React.useCallback(
          (key, items) => {
            pendingSave.current = { key, items }
            if (saveTimer.current) clearTimeout(saveTimer.current)
            setSaveState('saving')
            saveTimer.current = setTimeout(() => {
              saveTimer.current = null
              void flushSave()
            }, 350)
          },
          [flushSave]
        )

        // 卸载时把还没落盘的改动送出去。
        React.useEffect(
          () => () => {
            if (saveTimer.current) {
              clearTimeout(saveTimer.current)
              saveTimer.current = null
            }
            const pending = pendingSave.current
            if (pending) {
              pendingSave.current = null
              void saveNotes(pending.key, pending.items, true).catch(() => {})
            }
            if (flashTimer.current) clearTimeout(flashTimer.current)
            if (undoableTimer.current) clearTimeout(undoableTimer.current)
          },
          []
        )

        // 「已保存」两秒后淡掉，避免一直占着状态位。
        React.useEffect(() => {
          if (saveState !== 'saved') return undefined
          const timer = setTimeout(() => setSaveState('idle'), 2000)
          return () => clearTimeout(timer)
        }, [saveState])

        // 记下新问题后把列表滚到底，让她看到刚写的那条。
        React.useEffect(() => {
          if (!scrollToEnd.current) return
          scrollToEnd.current = false
          const element = listRef.current
          if (element) element.scrollTop = element.scrollHeight
        }, [notes.items])

        const flashMessage = React.useCallback((text, tone) => {
          setFlash({ text, tone: tone || 'ok' })
          if (flashTimer.current) clearTimeout(flashTimer.current)
          flashTimer.current = setTimeout(() => setFlash(null), 2600)
        }, [])

        const commit = React.useCallback(
          nextItems => {
            const current = notesRef.current
            if (!current.key || current.phase !== 'ready') return false
            const next = { ...current, items: nextItems }
            notesRef.current = next
            setNotes(next)
            scheduleSave(current.key, nextItems)
            return true
          },
          [scheduleSave]
        )

        // ── 操作 ────────────────────────────────────────────────────
        function addNote() {
          const current = notesRef.current
          if (!current.key || current.phase !== 'ready') return
          const text = draft.trim()
          if (!text) return
          const now = Date.now()
          const item = { id: newId(), text, createdAt: now, updatedAt: now, status: 'open' }
          if (sessionId) item.source = { sessionId: String(sessionId), title: sessionTitle ? String(sessionTitle) : '' }
          commit([...current.items, item])
          setDraft('')
          if (inputRef.current) inputRef.current.style.height = ''
          setJustAdded(item.id)
          setTimeout(() => setJustAdded(value => (value === item.id ? null : value)), 1600)
          scrollToEnd.current = true
        }

        function toggleDone(item) {
          const becomingDone = item.status !== 'done'
          commit(
            notesRef.current.items.map(row =>
              row.id === item.id
                ? { ...row, status: row.status === 'done' ? 'open' : 'done', updatedAt: Date.now() }
                : row
            )
          )
          if (becomingDone) flashMessage(t('status.movedDone'))
          if (editingId === item.id) {
            setEditingId(null)
            setEditText('')
          }
        }

        function deleteNote(item) {
          const items = notesRef.current.items
          const index = items.findIndex(row => row.id === item.id)
          if (index < 0) return
          commit(items.filter(row => row.id !== item.id))
          setRemoved({ item, index, key: notesRef.current.key })
          if (undoableTimer.current) clearTimeout(undoableTimer.current)
          undoableTimer.current = setTimeout(() => setRemoved(null), 8000)
        }

        function undoDelete() {
          const target = removedRef.current
          if (!target) return
          if (target.key !== notesRef.current.key) {
            setRemoved(null)
            return
          }
          const items = notesRef.current.items.slice()
          const at = Math.min(target.index, items.length)
          items.splice(at, 0, target.item)
          commit(items)
          setRemoved(null)
          if (undoableTimer.current) clearTimeout(undoableTimer.current)
        }

        function startEdit(item) {
          setEditingId(item.id)
          setEditText(item.text)
          setConfirmSendId(null)
        }

        function saveEdit(item) {
          const text = editText.trim()
          if (!text) return
          commit(
            notesRef.current.items.map(row =>
              row.id === item.id ? { ...row, text, updatedAt: Date.now() } : row
            )
          )
          setEditingId(null)
          setEditText('')
        }

        function fillNote(item) {
          if (!inputActions) {
            flashMessage(t('status.noInput'), 'error')
            return
          }
          try {
            if (inputDraft.trim() === '') {
              inputActions.setDraft(item.text)
            } else {
              let inserted = false
              try {
                const span = inputActions.captureInsertion()
                const separator = /\s$/.test(inputDraft) ? '' : '\n\n'
                inserted = inputActions.insertText(separator + item.text, span)
              } catch {
                inserted = false
              }
              if (!inserted) inputActions.setDraft(inputDraft + '\n\n' + item.text)
            }
            flashMessage(t('status.filled'))
          } catch (error) {
            flashMessage(t('status.fillError') + ': ' + messageOf(error), 'error')
          }
        }

        function sendNote(item) {
          if (!inputActions) {
            flashMessage(t('status.noInput'), 'error')
            return
          }
          if (inputDraft.trim() !== '') {
            setConfirmSendId(item.id)
            return
          }
          performSend(item)
        }

        function performSend(item) {
          if (!inputActions) return
          try {
            inputActions.setDraft(item.text)
          } catch (error) {
            flashMessage(t('status.sendError') + ': ' + messageOf(error), 'error')
            return
          }
          setConfirmSendId(null)
          window.setTimeout(() => {
            try {
              inputActions.submit()
              commit(
                notesRef.current.items.map(row =>
                  row.id === item.id
                    ? { ...row, status: 'done', sentAt: Date.now(), updatedAt: Date.now() }
                    : row
                )
              )
              flashMessage(t('status.sent'))
            } catch (error) {
              flashMessage(t('status.sendError') + ': ' + messageOf(error), 'error')
            }
          }, 0)
        }

        // ── 视图 ────────────────────────────────────────────────────
        const items = notes.items
        const scopedItems =
          filter === 'session'
            ? items.filter(item => item.source && item.source.sessionId === String(sessionId))
            : items
        const openItems = scopedItems
          .filter(item => item.status !== 'done')
          .slice()
          .sort((left, right) => left.createdAt - right.createdAt)
        const doneItems = scopedItems
          .filter(item => item.status === 'done')
          .slice()
          .sort((left, right) => right.updatedAt - left.updatedAt)
        const sessionKey = sessionId === undefined ? '' : String(sessionId)
        const allOpen = items.filter(item => item.status !== 'done').length
        const sessionOpen = items.filter(
          item => item.status !== 'done' && item.source && item.source.sessionId === sessionKey
        ).length
        const pendingTotal = filter === 'session' ? sessionOpen : allOpen

        let statusText = ''
        let statusTone = ''
        if (flash) {
          statusText = flash.text
          statusTone = flash.tone === 'error' ? 'is-error' : 'is-ok'
        } else if (saveState === 'saving') {
          statusText = t('status.saving')
        } else if (saveState === 'saved') {
          statusText = t('status.saved')
        } else if (saveState === 'error') {
          statusText = t('status.saveError')
          statusTone = 'is-error'
        }

        const confirming = confirmSendId ? items.find(item => item.id === confirmSendId) : null
        const canInput = Boolean(inputActions)
        const ready = Boolean(workspaceKey) && notes.phase === 'ready'

        function renderItem(item) {
          const editing = editingId === item.id
          const isDone = item.status === 'done'
          return h(
            'div',
            {
              key: item.id,
              className:
                'paw-notes-item' +
                (isDone ? ' is-done' : '') +
                (justAdded === item.id ? ' is-new' : ''),
            },
            h(
              'div',
              { className: 'paw-notes-item-row' },
              h(
                'label',
                { className: 'paw-notes-check-hit' },
                h('input', {
                  type: 'checkbox',
                  className: 'paw-notes-check',
                  checked: isDone,
                  onChange: () => toggleDone(item),
                  'aria-label': t('action.done'),
                  title: t('action.done'),
                })
              ),
              editing
                ? h('textarea', {
                    className: 'paw-notes-edit',
                    value: editText,
                    autoFocus: true,
                    onChange: event => setEditText(event.target.value),
                    onKeyDown: event => {
                      if (event.key === 'Escape') {
                        event.preventDefault()
                        setEditingId(null)
                        setEditText('')
                      } else if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                        event.preventDefault()
                        saveEdit(item)
                      }
                    },
                  })
                : h('div', { className: 'paw-notes-text' }, item.text)
            ),
            editing
              ? h(
                  'div',
                  { className: 'paw-notes-actions is-open' },
                  h(
                    'button',
                    { type: 'button', className: 'paw-notes-btn paw-notes-btn-primary', onClick: () => saveEdit(item) },
                    t('action.save')
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'paw-notes-btn paw-notes-btn-ghost',
                      onClick: () => {
                        setEditingId(null)
                        setEditText('')
                      },
                    },
                    t('action.cancel')
                  )
                )
              : h(
                  'div',
                  { className: 'paw-notes-actions' },
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'paw-notes-btn paw-notes-btn-primary',
                      disabled: !canInput,
                      title: t('action.fill'),
                      onClick: () => fillNote(item),
                    },
                    t('action.fill')
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'paw-notes-btn',
                      disabled: !canInput,
                      title: t('action.sendHint'),
                      onClick: () => sendNote(item),
                    },
                    t('action.send')
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'paw-notes-btn paw-notes-btn-ghost',
                      onClick: () => startEdit(item),
                    },
                    t('action.edit')
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'paw-notes-btn paw-notes-btn-ghost paw-notes-danger',
                      onClick: () => deleteNote(item),
                    },
                    t('action.delete')
                  )
                ),
            h(
              'div',
              { className: 'paw-notes-meta' },
              h('span', null, timeLabel(item.createdAt, t)),
              item.source
                ? h('span', { className: 'paw-notes-dot' }, '·')
                : null,
              item.source
                ? h(
                    'span',
                    { className: 'paw-notes-source', title: item.source.title || '' },
                    item.source.sessionId === String(sessionId)
                      ? t('source.current')
                      : item.source.title || t('source.other')
                  )
                : null,
              item.sentAt ? h('span', { className: 'paw-notes-sent' }, t('meta.sent')) : null
            )
          )
        }

        function renderEmpty() {
          const filteredEmpty = filter === 'session' && items.length > 0
          return h(
            'div',
            { className: 'paw-notes-empty' },
            h('div', { className: 'paw-notes-empty-icon' }, h(GuideIcon, { size: 30 })),
            h('div', { className: 'paw-notes-empty-title' }, filteredEmpty ? t('empty.filtered') : t('empty.title')),
            h(
              'div',
              { className: 'paw-notes-empty-body' },
              filteredEmpty
                ? allOpen > 0
                  ? t('empty.filteredHint').replace('{n}', String(allOpen))
                  : t('empty.filteredCaughtUp')
                : t('empty.body')
            ),
            filteredEmpty && allOpen > 0
              ? h(
                  'button',
                  { type: 'button', className: 'paw-notes-btn', onClick: () => setFilter('all') },
                  t('action.showAll')
                )
              : null
          )
        }

        let body
        if (!workspaceKey && !workspacesReady && sessionId) {
          body = h('div', { className: 'paw-notes-center' }, t('status.loading'))
        } else if (!workspaceKey) {
          body = h('div', { className: 'paw-notes-center is-error' }, t('page.unavailable'))
        } else if (notes.phase === 'loading' || notes.phase === 'idle') {
          body = h('div', { className: 'paw-notes-center' }, t('status.loading'))
        } else if (notes.phase === 'error') {
          body = h(
            'div',
            { className: 'paw-notes-center is-error' },
            h('div', null, t('status.loadError') + '：' + notes.error),
            h(
              'button',
              {
                type: 'button',
                className: 'paw-notes-btn',
                onClick: () => setReloadTick(value => value + 1),
              },
              t('action.retry')
            )
          )
        } else {
          const nothing = openItems.length === 0 && doneItems.length === 0
          body = h(
            'div',
            { className: 'paw-notes-list', ref: listRef },
            nothing
              ? renderEmpty()
              : h(
                  React.Fragment,
                  null,
                  openItems.length > 0
                    ? h(
                        React.Fragment,
                        null,
                        h(
                          'div',
                          { className: 'paw-notes-group-head' },
                          h('span', null, t('group.open')),
                          h('span', { className: 'paw-notes-group-count' }, String(openItems.length))
                        ),
                        openItems.map(renderItem)
                      )
                    : h('div', { className: 'paw-notes-cleared' }, t('empty.openCleared')),
                  doneItems.length > 0
                    ? h(
                        React.Fragment,
                        null,
                        h(
                          'button',
                          {
                            type: 'button',
                            className: 'paw-notes-group-head is-toggle',
                            'aria-expanded': showDone,
                            onClick: () => setShowDone(value => !value),
                          },
                          h('span', null, (showDone ? '▾ ' : '▸ ') + t('group.done')),
                          h('span', { className: 'paw-notes-group-count' }, String(doneItems.length))
                        ),
                        showDone ? doneItems.map(renderItem) : null
                      )
                    : null
                )
          )
        }

        return h(
          'div',
          { className: 'paw-notes-root' },
          h('style', { key: 'styles' }, CSS),
          h(
            'div',
            { className: 'paw-notes-header' },
            h(
              'div',
              { className: 'paw-notes-title-row' },
              h('span', { className: 'paw-notes-title' }, t('panel.title')),
              h(
                'span',
                { className: 'paw-notes-count' },
                pendingTotal > 0 ? t('panel.pending').replace('{n}', String(pendingTotal)) : t('panel.none')
              ),
              statusText
                ? h(
                    'span',
                    {
                      className: 'paw-notes-status ' + statusTone,
                      title: saveError || statusText,
                      role: 'status',
                      'aria-live': 'polite',
                    },
                    statusText
                  )
                : null
            ),
            h(
              'div',
              { className: 'paw-notes-workspace', title: workspaceName || workspaceKey || '' },
              workspace ? t('panel.workspace') + ' · ' + (workspaceName || t('panel.unknown')) : t('panel.sessionScoped')
            ),
            h(
              'div',
              { className: 'paw-notes-filters' },
              h(
                'button',
                {
                  type: 'button',
                  className: 'paw-notes-chip' + (filter === 'all' ? ' is-active' : ''),
                  'aria-pressed': filter === 'all',
                  onClick: () => setFilter('all'),
                },
                t('filter.all') + (allOpen > 0 ? ' ' + allOpen : '')
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'paw-notes-chip' + (filter === 'session' ? ' is-active' : ''),
                  'aria-pressed': filter === 'session',
                  onClick: () => setFilter('session'),
                },
                t('filter.session') + (sessionOpen > 0 ? ' ' + sessionOpen : '')
              )
            )
          ),
          h(
            'div',
            { className: 'paw-notes-composer' },
            h('textarea', {
              ref: inputRef,
              className: 'paw-notes-input',
              value: draft,
              placeholder: t('composer.placeholder'),
              'aria-label': t('composer.placeholder'),
              rows: 2,
              disabled: !ready,
              onChange: event => {
                setDraft(event.target.value)
                const element = event.target
                element.style.height = 'auto'
                element.style.height = Math.min(element.scrollHeight, 160) + 'px'
              },
              onKeyDown: event => {
                if (
                  event.key === 'Enter' &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing &&
                  event.nativeEvent.keyCode !== 229
                ) {
                  event.preventDefault()
                  addNote()
                }
              },
            }),
            h(
              'div',
              { className: 'paw-notes-composer-row' },
              h('span', { className: 'paw-notes-hint' }, t('composer.hint')),
              h(
                'button',
                {
                  type: 'button',
                  className: 'paw-notes-btn paw-notes-btn-primary',
                  disabled: !ready || draft.trim() === '',
                  onClick: addNote,
                },
                t('composer.add')
              )
            )
          ),
          confirming
            ? h(
                'div',
                { className: 'paw-notes-notice' },
                h('span', { className: 'paw-notes-notice-text' }, t('confirm.replace')),
                h(
                  'div',
                  { className: 'paw-notes-notice-actions' },
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'paw-notes-btn paw-notes-btn-ghost',
                      onClick: () => setConfirmSendId(null),
                    },
                    t('action.cancel')
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'paw-notes-btn paw-notes-btn-primary',
                      onClick: () => performSend(confirming),
                    },
                    t('confirm.replaceSend')
                  )
                )
              )
            : null,
          saveState === 'error'
            ? h(
                'div',
                { className: 'paw-notes-notice is-error' },
                h('span', { className: 'paw-notes-notice-text' }, t('status.saveError') + '：' + saveError),
                h(
                  'div',
                  { className: 'paw-notes-notice-actions' },
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'paw-notes-btn',
                      onClick: () => {
                        void flushSave()
                      },
                    },
                    t('action.retry')
                  )
                )
              )
            : null,
          removed
            ? h(
                'div',
                { className: 'paw-notes-notice' },
                h('span', { className: 'paw-notes-notice-text' }, t('status.undo')),
                h(
                  'div',
                  { className: 'paw-notes-notice-actions' },
                  h(
                    'button',
                    { type: 'button', className: 'paw-notes-btn', onClick: undoDelete },
                    t('status.undoAction')
                  )
                )
              )
            : null,
          body
        )
      }
    }

    /** 输入框左侧的小按钮：在任意会话里一键打开爪记。 */
    function createOpenButton(ctx) {
      const t = ctx.locale.bind(NS)
      return function PawNotesOpenButton() {
        function open() {
          let controller
          try {
            controller = ctx.sidebarRight
          } catch {
            controller = undefined
          }
          if (!controller && typeof ctx.get === 'function') controller = ctx.get('sidebarRight')
          if (controller && typeof controller.openTab === 'function') {
            controller.openTab(TAB_KIND)
          } else {
            console.warn('[paw-notes] 右侧栏不可用，无法打开爪记')
          }
        }
        return h(
          React.Fragment,
          null,
          h('style', { key: 'styles' }, OPEN_CSS),
          h(
            'button',
            {
              type: 'button',
              className: 'paw-notes-open',
              title: t('action.open'),
              'aria-label': t('action.open'),
              onClick: open,
            },
            h(GuideIcon, { size: 16 })
          )
        )
      }
    }

    return {
      // sidebarRight / sidebarRightTabs 在 DSH 0.3.0-rc.2 起必须显式注入才能拿到，
      // 只靠 ctx.get(name) 会拿不到服务，标签类型和打开动作都会悄悄失效。
      inject: ['slots', 'locale', 'sidebarRightTabs', 'sidebarRight'],
      apply(ctx) {
        registerTexts(ctx)

        const t = ctx.locale.bind(NS)
        const Body = createBody(ctx)
        const OpenButton = createOpenButton(ctx)

        let tabs
        try {
          tabs = ctx.sidebarRightTabs
        } catch {
          tabs = undefined
        }
        if (!tabs && typeof ctx.get === 'function') tabs = ctx.get('sidebarRightTabs')
        if (tabs && typeof tabs.register === 'function') {
          ctx.effect(() =>
            tabs.register({
              id: TAB_ID,
              kind: TAB_KIND,
              priority: 'extension',
              keepMounted: true,
              title: () => t('tab.title'),
              guide: [
                {
                  id: TAB_KIND,
                  order: 120,
                  title: () => t('guide.title'),
                  description: () => t('tab.guide'),
                  icon: GuideIcon,
                },
              ],
            })
          )
        } else {
          console.warn('[paw-notes] 右侧栏标签注册表不可用：没有 sidebarRightTabs 服务')
        }

        if (ctx.slots && typeof ctx.slots.inject === 'function') {
          ctx.slots.inject('sidebar.right.pane.tab', () =>
            ctx.slots.register({ name: 'sidebar.right.pane.tab', key: TAB_ID, order: 120 }, Body)
          )
          ctx.slots.inject('conversation.input.left', () =>
            ctx.slots.register(
              { name: 'conversation.input.left', id: 'paw-notes-open', order: 40, label: () => t('action.open') },
              OpenButton
            )
          )
        }
      },
    }
  },
})
