import { readFile, writeFile } from 'node:fs/promises'

const update = async (file, find, replace) => {
  const source = await readFile(file, 'utf8')
  if (!source.includes(find)) throw new Error(`Cannot patch ${file}`)
  await writeFile(file, source.replace(find, replace))
}

await update(
  'apps/frontend/src/state/epics/valkeyEpics.ts',
  '      tap(() => {\n        const host = import.meta.env.VITE_LOCAL_VALKEY_HOST',
  `      tap(() => {
        fetch("/bootstrap")
          .then((response) => response.ok ? response.json() : null)
          .then((connectionDetails) => {
            if (!connectionDetails) return
            store.dispatch(connectPending({
              connectionId: buildNormalizedConnectionId(connectionDetails.host, connectionDetails.port, connectionDetails.db),
              connectionDetails: { ...connectionDetails, usePreconfiguredConnection: true },
            }))
          })
          .catch(() => undefined)

        const host = import.meta.env.VITE_LOCAL_VALKEY_HOST`,
)

await update(
  'apps/server/src/actions/connection.ts',
  'import { GlideClusterClient } from "@valkey/valkey-glide"',
  'import { GlideClusterClient } from "@valkey/valkey-glide"\nimport { initialConnectionDetails, preConfiguredConnection } from "../metrics-orchestrator"',
)
await update(
  'apps/server/src/actions/connection.ts',
  '  db: number;\n}',
  '  db: number;\n  usePreconfiguredConnection?: boolean;\n}',
)
await update(
  'apps/server/src/actions/connection.ts',
  '    const { connectionId, connectionDetails } = payload',
  `    const { connectionId } = payload
    const connectionDetails = payload.connectionDetails.usePreconfiguredConnection && preConfiguredConnection
      ? initialConnectionDetails
      : payload.connectionDetails`,
)
await update(
  'apps/server/src/actions/connection.ts',
  '      payload,\n      { probed, endpoint },',
  '      { ...payload, connectionDetails },\n      { probed, endpoint },',
)

await update(
  'apps/server/src/index.ts',
  'const app = express()\n',
  'const app = express()\napp.set("trust proxy", 1)\n',
)
await update(
  'apps/server/src/index.ts',
  '  startPreconfiguredMetricsServers,\n',
  '',
)
await update(
  'apps/server/src/index.ts',
  `  if (preConfiguredConnection) {
    startPreconfiguredMetricsServers().catch(exitOnMisconfiguration("preconfigured connection"))
  }
`,
  '',
)
await update(
  'apps/server/src/index.ts',
  '// Fallback to index.html for SPA routing',
  `app.get("/bootstrap", (_req: Request, res: Response) => {
  if (!preConfiguredConnection) {
    res.sendStatus(204)
    return
  }
  const { password, ...connectionDetails } = initialConnectionDetails
  res.json(connectionDetails)
})

// Fallback to index.html for SPA routing`,
)
