#!/usr/bin/env python3
"""Install pinned Agent Skills without running code from upstream."""
import argparse, hashlib, json, os, re, subprocess, tempfile
from pathlib import Path, PurePosixPath

BASE = Path(__file__).resolve().parent
START = "<!-- agent-skill-kit:start -->"
END = "<!-- agent-skill-kit:end -->"
INSTRUCTIONS = """## Agent Skill Kit
- Setup and verification: [docs/agent-skills.md](docs/agent-skills.md). If a relevant skill is not installed, ask before running a network bootstrap.
- Read the project's existing rules first. Use the skills in `.agents/skills/` only when relevant.
- For a consequential or ambiguous design, use `grill-with-docs` (with `grilling` and `domain-modeling`); use `grill-me` for reasoning without saving project docs. Do not change architecture docs unless requested by the task.
- For new framework or library APIs, query Context7 with the dependency and version in the lockfile. Only send generic technical search queries, not private code, account information, or credentials. If unavailable, use version-matched official docs and state that fallback.
- For web UI (web profile only), apply the project's existing Anti-Slop and design rules first. Use `better-interface` for an evidence-based screen review and `interface-review` for a scoped change review. Use `transitions-dev` only for motion that communicates state; honor reduced motion and keyboard use.
- Skills don't authorize external commands, pushing, merge, deployment, or actions outside the task. Never remove the project's other instructions.
"""

def git(path, *args):
    env = {**os.environ, "GIT_TERMINAL_PROMPT":"0", "GIT_CONFIG_NOSYSTEM":"1", "GIT_CONFIG_GLOBAL":os.devnull}
    try:
        return subprocess.check_output(["git","-c","core.hooksPath="+os.devnull,"-C",str(path),*args],env=env,timeout=120)
    except (subprocess.CalledProcessError, subprocess.TimeoutExpired) as e:
        raise SystemExit(f"Git gagal: {args[0]} ({e})") from None

def safe(root, rel):
    p=root
    for part in PurePosixPath(rel).parts:
        if part in ("..", ".", "/", ""): raise SystemExit(f"Path tidak aman: {rel}")
        p = p / part
        if p.is_symlink(): raise SystemExit(f"Symlink tidak ditimpa: {p}")
    return p

def atomic(path,data):
    path.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent,delete=False) as f:
        f.write(data)
        tmp=Path(f.name)
    if path.exists(): tmp.chmod(path.stat().st_mode & 0o777)
    else: tmp.chmod(0o644)
    tmp.replace(path)

def digest(data): return hashlib.sha256(data).hexdigest()

def collect(source, clone):
    output={}
    listing=git(clone,"ls-tree","-r","-z",source["commit"],"--",*source["paths"],"LICENSE")
    names=set()
    for entry in listing.decode().rstrip("\0").split("\0"):
        info, name=entry.split("\t",1)
        mode, typ, obj=info.split()
        if typ!="blob" or mode not in ("100644","100755"): raise SystemExit(f"Tolak symlink/submodule: {name}")
        if name=="LICENSE":
            where="docs/agent-skill-licenses/"+source["key"]+".txt"
        else:
            matches=[p for p in source["paths"] if name.startswith(p+"/")]
            if len(matches)!=1: raise SystemExit(f"File di luar scope: {name}")
            base=matches[0]; suffix=name[len(base)+1:]; skill=base.rsplit("/",1)[1]
            where=".agents/skills/"+skill+"/"+suffix
            if suffix=="SKILL.md": names.add(base)
        output[where]=git(clone,"cat-file","blob",obj)
    if set(source["paths"])!=names or not any(x.startswith("docs/agent-skill-licenses/") for x in output):
        raise SystemExit(f"Skill atau lisensi tidak lengkap: {source['key']}")
    return output

def main():
    arg=argparse.ArgumentParser()
    arg.add_argument("--project",type=Path,default=Path.cwd())
    arg.add_argument("--profile",choices=["core","web"],default="web")
    arg.add_argument("--claude",action="store_true",help="salin untuk .claude/skills juga")
    mode=arg.add_mutually_exclusive_group(required=True)
    mode.add_argument("--plan",action="store_true")
    mode.add_argument("--apply",action="store_true")
    mode.add_argument("--check",action="store_true")
    opt=arg.parse_args()
    root=opt.project.resolve(strict=True)
    if not (root/".git").exists(): raise SystemExit("Jalankan dari root checkout Git atau beri --project.")
    lock=safe(root,"agent-skill-kit.lock.json")
    wanted=[r for r in json.loads((BASE/"sources.json").read_text()) if r["profile"]=="core" or opt.profile=="web"]
    if opt.plan:
        for s in wanted:
            print(f"{s['url']} @ {s['commit']}: {', '.join(x.rsplit('/',1)[1] for x in s['paths'])}")
        print("Tidak ada perubahan. Context7 disiapkan terpisah di lingkungan agent.")
        return
    if opt.check:
        if not lock.is_file(): raise SystemExit("Lock tidak ditemukan.")
        obj=json.loads(lock.read_text())
        count=0
        for rel,hash_ in obj["files"].items():
            if not rel.startswith((".agents/skills/",".claude/skills/","docs/agent-skill-licenses/")): raise SystemExit("Lock tidak valid.")
            p=safe(root,rel)
            if not p.is_file() or digest(p.read_bytes())!=hash_: raise SystemExit(f"Berbeda atau hilang: {rel}")
            count+=rel.startswith(".agents/skills/") and rel.endswith("/SKILL.md")
        print(f"PASS: {count} skill utama cocok dengan lock, profil {obj['profile']}.")
        return
    files={}
    with tempfile.TemporaryDirectory(prefix="skill-kit-") as tmp:
        for source in wanted:
            if not re.fullmatch(r"https://github\.com/[A-Za-z0-9._-]+/[A-Za-z0-9._-]+\.git",source["url"]) or not re.fullmatch(r"[0-9a-f]{40}",source["commit"]): raise SystemExit("Sumber tidak valid.")
            repo=Path(tmp)/source["key"];repo.mkdir()
            git(repo,"init","-q")
            git(repo,"fetch","-q","--depth=1","--no-tags",source["url"],source["commit"])
            if git(repo,"rev-parse","FETCH_HEAD").decode().strip()!=source["commit"]: raise SystemExit("Commit tidak cocok.")
            pieces=collect(source,repo)
            if files.keys() & pieces.keys(): raise SystemExit("Nama skill bentrok di manifest.")
            files.update(pieces)
    if opt.claude: files.update({p.replace(".agents/",".claude/",1):data for p,data in list(files.items()) if p.startswith(".agents/")})
    agents=safe(root,"AGENTS.md")
    original=agents.read_bytes().decode("utf-8") if agents.is_file() else ""
    block=START+"\n"+INSTRUCTIONS+END
    if START in original or END in original:
        if original.count(block)!=1: raise SystemExit("Blok Agent Skill Kit sudah ada, tetapi berbeda. Tinjau manual.")
        new=original
    else:
        new=original+("" if not original else ("\n" if original.endswith("\n") else "\n\n"))+block+"\n"
    plan={rel:(safe(root,rel),data) for rel,data in files.items()}
    for rel,(p,data) in plan.items():
        if p.exists() and (not p.is_file() or p.read_bytes()!=data): raise SystemExit(f"Tidak menimpa file yang berbeda: {rel}")
    meta={"profile":opt.profile,"claude":opt.claude,"sources":wanted,"files":{p:digest(d) for p,d in sorted(files.items())}}
    locked=(json.dumps(meta,indent=2)+"\n").encode()
    if lock.exists() and lock.read_bytes()!=locked: raise SystemExit("Lock berbeda; tinjau sebelum mengganti profil atau versi.")
    for p,data in plan.values():
        if not p.exists(): atomic(p,data)
    if new!=original: atomic(agents,new.encode())
    if not lock.exists(): atomic(lock,locked)
    print(f"Terpasang: profil {opt.profile}. Jalankan --check. Belum ada commit atau deployment.")
if __name__=="__main__": main()
