"""Runs checkid v2.1 and v2.2 on the same pages and prints both raw outputs, page by page.

    python3 compare_checkid.py <web dir> <key> [<key> ...]
    python3 compare_checkid.py <web dir> @keys.txt          # one key per line

<web dir> is the folder checkid serves (the one with index.html). A key is what follows #signal- in the page address.
Screenshots go to a fresh temp folder that is deleted at the end; nothing in <web dir> is written.
Needs the same Python, playwright and Chrome that checkid.v2.1.py already runs with on this machine.
Run ONE instance at a time: checkid serves on a fixed port (18797). This script stops if the port is taken.
Exit code 1 if any page passed v2.1 at a viewport and fails v2.2 there, so that case cannot be overlooked.
(That is expected for a page that really shows reference-link leftovers: it was wrong before and is now reported.)
"""
import hashlib, os, shutil, subprocess, sys, tempfile

here = os.path.dirname(os.path.abspath(__file__))
OLD, NEW = os.path.join(here, "orig", "checkid.v2.1.py"), os.path.join(here, "checkid.v2.2.py")
if len(sys.argv) < 3:
    sys.exit(__doc__)
web = os.path.abspath(sys.argv[1])
keys = []
for a in sys.argv[2:]:
    keys += [l.strip() for l in open(a[1:], encoding="utf-8") if l.strip()] if a.startswith("@") else [a]
sha = lambda f: hashlib.sha256(open(f, "rb").read()).hexdigest()
for f in (OLD, NEW, os.path.join(here, "raw_md.py")):
    print(sha(f), os.path.relpath(f, here))
print("python", sys.version.split()[0], "| pages", len(keys), "\n")
tmp = tempfile.mkdtemp(prefix="checkid-cmp-")


PORT = 18797  # checkid hard-codes this port and discards its server's stderr


def port_free():
    """True when nothing is LISTENING on the port. Tested by connecting, not by binding: after a checkid run the
    port holds dozens of closed connections in TIME_WAIT for up to 30 s, which makes a plain bind fail although
    nothing is listening and checkid's own server (which sets SO_REUSEADDR) can start fine."""
    import socket
    try:
        socket.create_connection(("127.0.0.1", PORT), timeout=0.5).close()
        return False
    except ConnectionRefusedError:
        return True                              # refused = nobody listening
    except OSError:
        return False                             # timeout or anything unclear: treat as busy, do not run


def run(script, key, tag):
    # If another checkid is running, this one's server cannot bind, fails silently, and the browser reads the
    # OTHER run's pages. The result looks normal and is wrong. So refuse to start rather than report it.
    for _ in range(80):                      # up to 40 s for a previous server to finish closing
        if port_free(): break
        import time; time.sleep(0.5)
    else:
        sys.exit(f"port {PORT} is in use: another checkid is running. Run one at a time. Nothing was checked for {key}.")
    r = subprocess.run([sys.executable, script, web, key, os.path.join(tmp, tag)], capture_output=True, text=True)
    lines = [l for l in r.stdout.splitlines() if l.strip()]
    verdict = {l.split()[0]: l.split()[1] for l in lines if len(l.split()) > 1 and l.split()[1] in ("PASS", "FAIL")}
    return r, lines, verdict


newly, changed = [], []
try:
    for k in keys:
        ro, lo, vo = run(OLD, k, "old")
        rn, ln, vn = run(NEW, k, "new")
        same = vo == vn
        print(f"=== {k}   v2.1 {vo} exit {ro.returncode}   v2.2 {vn} exit {rn.returncode}   {'same' if same else 'CHANGED'}")
        for l in lo: print("  v2.1 |", l)
        for l in ln: print("  v2.2 |", l)
        for r, tag in ((ro, "v2.1"), (rn, "v2.2")):
            if r.stderr.strip(): print(f"  {tag} stderr |", r.stderr.strip()[-600:])
        if not same: changed.append(k)
        if any(vo.get(w) == "PASS" and vn.get(w) != "PASS" for w in vo): newly.append(k)
finally:
    shutil.rmtree(tmp, ignore_errors=True)
print(f"\nSUMMARY pages {len(keys)} | verdict changed {len(changed)} {changed}")
print(f"passed v2.1 and fails v2.2: {len(newly)} {newly}")
sys.exit(1 if newly else 0)
