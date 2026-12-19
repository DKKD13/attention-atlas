# Atlas on the dev machine (doudou-dev)

A second DeepSeek Harness instance with dsh-atlas, next to DSH Projects and never touching it:

| piece | where | port |
|---|---|---|
| this repo | `~/atlas-dev/attention-atlas` | |
| DSH (`atlas` profile, own `DSH_HOME`) | `~/atlas-dev/dsh-home` | 127.0.0.1:18210 |
| researcher hub over a snapshot of the mirrored store (+ a copy of its drop/ in `~/atlas-dev/hub-drop`) | `~/atlas-dev/hub-snapshot/hub.db` | 127.0.0.1:18211 |
| logs, pids | `~/atlas-dev/run/` | |

Model: the same gateway as DSH Projects' default (provider `doudou-ds`, `deepseek-v4.1-flash`, key from
`~/.config/doudou-eval/hakko-newapi.env` into `DOUDOU_DS_API_KEY`, only in the process environment). The hub's library
assistant uses the same gateway.

## One-time setup

1. `dsh --profile atlas plugin add ~/atlas-dev/attention-atlas/plugin` with `DSH_HOME=~/atlas-dev/dsh-home` and Node 24 on PATH.
2. In `~/atlas-dev/dsh-home/profiles/atlas/cordis.patch.yml`, copy the model entries (`llm-pi-ai` with the `doudou-ds`
   provider, `agent-default-model`) from DSH Projects' profile, and add:
   ```yaml
   - id: dsh-atlas
     config:
       libraryHub: http://127.0.0.1:18211
   ```
   No `runCommand`: research-agent runs stay on the Mac.
3. On first login DSH asks for a workspace folder: use `~/atlas-dev/workspace` (empty).

## Daily

```sh
~/atlas-dev/attention-atlas/plugin/dev/devbox/library-hub.sh start   # or refresh: new snapshot + restart
~/atlas-dev/attention-atlas/plugin/dev/devbox/atlas-dsh.sh           # prints the login address
```

From another computer: `ssh -L 18210:127.0.0.1:18210 doudou-dev`, then open the printed address. The panel reaches the
hub through DSH's own `/api/atlas/hub/api/*` routes, so the library shows the whole store behind the DSH login, also
over a tunnel.

## Public entry

https://atlas.doudou-board.workers.dev is a Cloudflare Worker (a copy of DSH Projects' entry worker, its own secrets) that
reaches 127.0.0.1:18210 through a VPC service on the existing dsh-projects tunnel. Two gates: the entry passcode, then
DSH's own login. Its files live on the Mac in `~/.local/state/mira-v4-local/atlas-entry/` (README there: rotate, links,
removal). On the dev machine `~/atlas-dev/run/public-host` holds the host name and `~/atlas-dev/run/entry-push.key` (600)
the push key; with both present `atlas-dsh.sh` starts DSH with `--public-url/--trusted-host` and pushes each new login
token to the Worker. Without them it stays local only.
