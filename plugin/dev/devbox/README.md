# Atlas on the dev machine

A second DeepSeek Harness instance with dsh-atlas, next to DSH Projects and never touching it:

| piece | where | port |
|---|---|---|
| this repo | `~/atlas-dev/attention-atlas` | |
| DSH (`atlas` profile, own `DSH_HOME`) | `~/atlas-dev/dsh-home` | 127.0.0.1:18210 |
| researcher hub over a snapshot of the mirrored store (+ a copy of its drop/ in `~/atlas-dev/hub-drop`) | `~/atlas-dev/hub-snapshot/hub.db` | 127.0.0.1:18211 |
| logs, pids | `~/atlas-dev/run/` | |

Model: the same gateway and model as DSH Projects' default. The key is read from a key file into the environment of
the process only. The hub's library assistant uses the same gateway.

## One-time setup

0. Write `~/atlas-dev/atlas.env` (kept on the machine, not in the repo); both scripts read it:
   ```sh
   ATLAS_KEY_FILE=<the key file>          # lines NAME=value, optionally with export and quotes
   ATLAS_KEY_VAR=<name of the key line>
   ATLAS_BASE_VAR=<name of the gateway address line>
   ATLAS_DSH_KEY_ENV=<the env var DSH's model provider reads the key from>
   ```
1. `dsh --profile atlas plugin add ~/atlas-dev/attention-atlas/plugin` with `DSH_HOME=~/atlas-dev/dsh-home` and Node 24 on PATH.
2. In `~/atlas-dev/dsh-home/profiles/atlas/cordis.patch.yml`, copy the model entries (`llm-pi-ai` with its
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

From another computer: forward the DSH port over ssh to the dev machine (`atlas-dsh.sh` prints the exact command), then
open the printed address. The panel reaches the
hub through DSH's own `/api/atlas/hub/api/*` routes, so the library shows the whole store behind the DSH login, also
over a tunnel.

## Public entry

A Cloudflare Worker (a copy of DSH Projects' entry worker, its own secrets; 入口地址见本机配置) reaches the local DSH
through a VPC service on the existing dsh-projects tunnel. Two gates: the entry passcode, then
DSH's own login. Its files live on the Mac in `~/.local/state/mira-v4-local/atlas-entry/` (README there: rotate, links,
removal). On the dev machine `~/atlas-dev/run/public-host` holds the host name and `~/atlas-dev/run/entry-push.key` (600)
the push key; with both present `atlas-dsh.sh` starts DSH with `--public-url/--trusted-host` and pushes each new login
token to the Worker. Without them it stays local only.
