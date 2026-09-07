import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

const repoRoot = process.cwd()

function collectTypeScriptFiles(root: string): string[] {
  const entries = readdirSync(root, { withFileTypes: true })
  const files: string[] = []

  for (const entry of entries) {
    const fullPath = join(root, entry.name)
    if (entry.isDirectory()) {
      files.push(...collectTypeScriptFiles(fullPath))
      continue
    }

    if (entry.isFile() && fullPath.endsWith('.ts')) {
      files.push(fullPath)
    }
  }

  return files
}

function collectChannels(roots: string[], pattern: RegExp): Map<string, string[]> {
  const channels = new Map<string, string[]>()

  for (const root of roots) {
    if (!statSync(root, { throwIfNoEntry: false })?.isDirectory()) {
      continue
    }

    for (const file of collectTypeScriptFiles(root)) {
      const source = readFileSync(file, 'utf8')
      for (const match of source.matchAll(pattern)) {
        const channel = match[1]
        if (!channel) continue
        const relativeFile = file.replace(`${repoRoot}/`, '')
        channels.set(channel, [...(channels.get(channel) ?? []), relativeFile])
      }
    }
  }

  return channels
}

const mainChannels = collectChannels(
  [join(repoRoot, 'packages/main/src/ipc'), join(repoRoot, 'packages/main/src/services')],
  /ipcMain\.(?:handle|on)\(\s*["']([^"']+)["']/g
)

const preloadChannels = collectChannels(
  [join(repoRoot, 'packages/preload/src')],
  /ipcRenderer\.(?:invoke|send)\(\s*["']([^"']+)["']/g
)

const documentedPreloadOnlyChannels = new Set([
  // Product modifier UI bridge exists, but no registered main handler was found
  // in the static scan. Keep explicit until the products batch resolves it.
  'modifiers:create',
  // Exposed from the legacy payment preload wrapper, but the current main
  // payment service does not register a matching handler.
  'payment:connection-token',
])

const documentedMainOnlyChannels = new Set([
  'admin:systemSettings',
  'data-export:auto-export',
  'data-export:export',
  'data-export:show-dialog',
  'database:backup-storage-info',
  'database:cleanup-backups',
  'license:getSSEStatus',
  'log:write',
  'printer:initialize',
  'printer:interfaces',
  'printer:print',
  'printer:status',
  'printer:test',
  'products:adjustStock',
  'reports:view',
  'seed:custom',
  'seed:run',
  'shifts:end',
  'update:get-download-state',
  'update:pause-download',
  'update:resume-download',
  'users:delete',
])

describe('IPC channel coverage', () => {
  it('keeps every preload channel backed by main or explicitly documented', () => {
    const missingMainHandler = [...preloadChannels.keys()]
      .filter(channel => !mainChannels.has(channel) && !documentedPreloadOnlyChannels.has(channel))
      .sort()

    expect(missingMainHandler).toEqual([])
  })

  it('keeps every main-only channel explicitly documented', () => {
    const undocumentedMainOnly = [...mainChannels.keys()]
      .filter(channel => !preloadChannels.has(channel) && !documentedMainOnlyChannels.has(channel))
      .sort()

    expect(undocumentedMainOnly).toEqual([])
  })
})
