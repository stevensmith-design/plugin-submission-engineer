"""Build the portable skill archive and the listing from explicit inputs."""
import argparse
import io
import json
import re
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
SOURCE = ROOT / 'src' / 'plugin-directory-submission'
OUT = ROOT / 'plugin'
LISTING = HERE / 'listing'
SHARED = ['references/' + x + '.md' for x in ('field-notes', 'preflight-spec', 'rejection-investigation')]
DEV = ['references/preflight-script.md', 'scripts/preflight.mjs', 'scripts/preflight.test.mjs',
       'scripts/replay.mjs', 'scripts/package.json', 'scripts/package-lock.json']


def archive(files):
    buf = io.BytesIO()
    with ZipFile(buf, 'w') as z:
        for name, body in sorted(files.items()):
            info = ZipInfo(name, date_time=(2026, 12, 30, 0, 0, 0))
            info.external_attr = 0o100644 << 16
            z.writestr(info, body, compress_type=ZIP_DEFLATED)
    return buf.getvalue()


def build():
    files = {name: (SOURCE / name).read_bytes() for name in ['SKILL.md', *SHARED, *DEV]}
    source = files['SKILL.md'].decode()
    body, count = re.subn(r'<!-- developer-only -->\n.*?<!-- end-developer-only -->\n\n', '', source, flags=re.S)
    if count != 1 or 'developer-only' in body or 'preflight-script' in body:
        raise ValueError('Check the developer-only section in the skill')
    coverage = (LISTING / 'coverage-report.md').read_text(encoding='utf-8').strip()
    if not coverage.startswith('## Mandatory coverage report\n') or '## Mandatory coverage report' in body:
        raise ValueError('Expected one marketplace coverage report section')
    body = body.rstrip() + '\n\n' + coverage + '\n'
    public = {'README.md': (LISTING / 'README.md').read_bytes(),
              'LICENSE': (ROOT / 'LICENSE').read_bytes(),
              '.claude-plugin/plugin.json': (LISTING / 'plugin.json').read_bytes()}
    manifest = json.loads(public['.claude-plugin/plugin.json'])
    name = manifest['name']
    if manifest.get('icon'):
        if manifest['icon'] != './.claude-plugin/icon.png':
            raise ValueError('Check listing artwork path')
        public['.claude-plugin/icon.png'] = (LISTING / 'icon.png').read_bytes()
    prefix = 'skills/' + SOURCE.name + '/'
    public[prefix+'SKILL.md'] = body.encode()
    for key in SHARED:
        if key[:-3] not in body:
            raise ValueError('Unreachable reference '+key)
        public[prefix+key] = files[key]
    for key, data in public.items():
        if key.endswith('.png'):
            continue
        text = data.decode()
        if re.search(r'(?m)^\s*(?:\x60{3,}|~{3,})',text):
            raise ValueError('Review code fence in '+key)
        if 'developer-only' in text or 'preflight.mjs' in text:
            raise ValueError('Developer tooling reference in '+key)
        for ref in re.findall(r'\breferences/[a-z0-9-]+',text):
            if prefix+ref+'.md' not in public:
                raise ValueError('Missing reference '+ref)
    result = {OUT / k:v for k,v in public.items()}
    return result, name, files


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--check',action='store_true')
    parser.add_argument('--export',type=Path,help='Write a standalone plugin archive to a new path')
    parser.add_argument('--skill', type=Path, help='Write the full developer skill to a new archive outside plugin/')
    args = parser.parse_args()
    for dest in (args.skill, args.export):
        if dest and dest.resolve().is_relative_to(OUT.resolve()):
            raise SystemExit('Keep release archives outside plugin/')
    result, name, files = build()
    if OUT.is_symlink() or any(p.is_symlink() for p in OUT.rglob('*')):
        raise SystemExit('Refusing linked output')
    extra = [p for p in OUT.rglob('*') if p.is_file() and p not in result]
    if extra:
        raise SystemExit('Review unexpected files in the public folder: '+str(extra))
    for f,data in result.items():
        if f.is_symlink():
            raise SystemExit('Refusing linked output '+str(f))
        if args.check:
            if not f.is_file() or f.read_bytes()!=data:
                raise SystemExit('Missing or stale output '+str(f))
        else:
            f.parent.mkdir(parents=True,exist_ok=True)
            f.write_bytes(data)
    if args.skill:
        with args.skill.open('xb') as target:
            target.write(archive({SOURCE.name+'/'+k:v for k,v in files.items()}))
    if args.export:
        with args.export.open('xb') as target:
            target.write(archive({name+'/'+p.relative_to(OUT).as_posix():v for p,v in result.items() if p.is_relative_to(OUT)}))
    print('Verified' if args.check else 'Built', name, 'in plugin/')


if __name__ == '__main__':
    main()
