import base64, datetime, hashlib, json, re, subprocess, sys, zipfile
from pathlib import Path
archive = Path(sys.argv[1] if len(sys.argv)>1 else 'Rogilipi_Cloud_History_Final.zip').resolve()
root = Path(subprocess.check_output(['git','rev-parse','--show-toplevel'],text=True).strip())
def git(*args):
    return subprocess.run(['git',*args],cwd=root,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
branch = git('branch','--show-current').stdout.decode().strip()
if branch != 'update-v6': raise SystemExit('STOP: switch to update-v6 branch before applying.')
sha = lambda b: hashlib.sha256(b).hexdigest()
def valid_webp(b):
    return len(b)>=20 and b[:4]==b'RIFF' and b[8:12]==b'WEBP' and int.from_bytes(b[4:8],'little')+8==len(b)
def blob(rev,n):
    r=git('show',f'{rev}:{n}')
    return r.stdout if r.returncode==0 and valid_webp(r.stdout) else None
with zipfile.ZipFile(archive) as z:
    if z.testzip(): raise SystemExit('STOP: corrupted ZIP')
    meta=json.loads(z.read('patch-manifest.json')); pending=[]
    for n,info in meta.items():
        dest=root/n; new=z.read('files/'+n)
        if sha(new)!=info['after']: raise SystemExit('STOP: corrupted patch '+n)
        if dest.exists() and sha(dest.read_bytes())==info['after']: continue
        if info['before'] is not None and (not dest.is_file() or sha(dest.read_bytes()) not in [info['before'],info.get('previous')]): raise SystemExit('STOP: source differs from reviewed ZIP: '+n)
        if dest.exists() and info['before'] is None and sha(dest.read_bytes())!=info.get('previous'):
            if n not in ['site/pwa/icon-192.png','site/pwa/icon-512.png','site/pwa/icon-maskable-512.png']: raise SystemExit('STOP: unexpected existing file '+n)
            if git('status','--porcelain','--',n).stdout.strip(): raise SystemExit('STOP: icon has uncommitted changes '+n)
        pending.append((n,dest,new))
    # Preserve every existing graphic. Recover only missing, authentic graphics.
    recovery=json.loads(z.read('recovery/assets.json'))
    hero=z.read('recovery/case-hero.webp')
    if not valid_webp(hero) or sha(hero)!=recovery['hero_sha256']: raise SystemExit('STOP: invalid bundled hero')
    match=re.search(r'src="data:image/webp;base64,([^"]+)"',(root/'site/case/index.html').read_text())
    if not match or base64.b64decode(match.group(1),validate=True)!=hero: raise SystemExit('STOP: embedded case hero differs from reviewed version')
    n='site/assets/case-hero.webp'; dest=root/n
    if not dest.exists(): pending.append((n,dest,hero)); print('RECOVER: exact embedded case hero')
    elif dest.read_bytes()!=hero: raise SystemExit('STOP: existing case hero differs; not overwritten.')
    names=recovery['category_names']
    if len(names)!=22 or len(set(names))!=22 or any(not re.fullmatch(r'[a-z-]+\.webp',x) for x in names): raise SystemExit('STOP: invalid category manifest')
    paths=[f'site/case/{folder}/{name}' for folder in ('category-images','category-pro') for name in names]
    resolved={}; missing=[]
    for n in paths:
        dest=root/n
        if dest.is_file():
            b=dest.read_bytes()
            if not valid_webp(b): raise SystemExit('STOP: existing asset is not valid WebP: '+n)
            resolved[n]=b
        elif dest.exists(): raise SystemExit('STOP: invalid asset path '+n)
        else:
            b=blob('HEAD',n)
            if b is None: missing.append(n)
            else: resolved[n]=b; pending.append((n,dest,b)); print('RECOVER from current Git commit:',n)
    if missing:
        # Find one historical commit containing all originals. Existing images must match it.
        # Never synthesize assets or borrow from an unrelated repository.
        revs=git('log','--all','--format=%H','--','site/case/category-images','site/case/category-pro').stdout.decode().splitlines()
        found=None
        for rev in revs:
            candidate={n:blob(rev,n) for n in paths}
            if all(candidate.values()) and all(candidate[n]==b for n,b in resolved.items()) and all(candidate[f'site/case/category-images/{x}']!=candidate[f'site/case/category-pro/{x}'] for x in names):
                found=(rev,candidate); break
        if not found: raise SystemExit('STOP: authentic category graphics not found in local Git history. No changes applied. Missing: '+', '.join(missing))
        rev,candidate=found
        for n in missing:
            b=candidate[n]; resolved[n]=b; pending.append((n,root/n,b)); print('RECOVER from Git history',rev[:12],n)
    for x in names:
        if resolved[f'site/case/category-images/{x}']==resolved[f'site/case/category-pro/{x}']: raise SystemExit('STOP: original and premium graphics identical: '+x)
    for folder in ('category-images','category-pro'):
        existing=root/'site/case'/folder
        if existing.exists() and any(q.name not in names for q in existing.iterdir()): raise SystemExit('STOP: unexpected files in '+str(existing)+'; not deleting anything.')
    print('ASSET PREFLIGHT PASS: exact case hero and 22 original + 22 premium WebP files.')
    backup=Path.home()/('rogilipi-patch-backup-'+datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
    backup.mkdir()
    for n,dest,new in pending:
        if dest.exists():
            dst=backup/n; dst.parent.mkdir(parents=True,exist_ok=True); dst.write_bytes(dest.read_bytes())
    try:
        for n,dest,new in pending:
            dest.parent.mkdir(parents=True,exist_ok=True); dest.write_bytes(new)
    except Exception:
        for n,dest,new in pending:
            dst=backup/n
            if dst.exists(): dest.write_bytes(dst.read_bytes())
            elif dest.exists(): dest.unlink()
        raise
    print('PATCH APPLIED:',len(pending),'files. Backup:',backup)
    print('No commit, push, deploy or database changes made.')
    print('Next: npm run verify')
