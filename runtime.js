/**
 * dsh-plugin-chat-only — runtime half.
 *
 * Mounted inside the `chat-only` agent preset. Local or small models that can't
 * call tools reject any request carrying tool schemas, so this plugin makes the
 * preset's agents see an empty tool list in two layers:
 *
 * 1. `ctx.tools.restrict({ allow: [] })` masks every inherited Host-global tool
 *    (tools from the host composition and installed bundles).
 * 2. The `system-prompt/assemble` waterfall also carries tools registered
 *    directly in an agent's own scope — for example Agent Teams tools — which a
 *    scope restriction cannot filter. Returning the assembly with `tools: []`
 *    drops those too.
 *
 * The preset's own plugins register no tools. This is a preset-scope model
 * visibility control, not a security boundary.
 */

export const name = 'chat-only-no-tools'

export const inject = ['tools']

export function apply(ctx) {
  // 1. Hide inherited tools. `allow: []` is intentionally name-free: the set of
  //    Host-global tools varies by profile and installed bundles.
  ctx.tools.restrict({ allow: [] })

  // 2. Drop tools from the assembled prompt/tool set of every agent under this
  //    preset, including registrations in an agent's own scope.
  ctx.on('system-prompt/assemble', async (_assembly, _context, next) => {
    const resolved = await next()
    return resolved.tools.length === 0 ? resolved : { ...resolved, tools: [] }
  })
}
