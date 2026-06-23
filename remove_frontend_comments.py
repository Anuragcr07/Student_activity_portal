from pathlib import Path

root = Path('frontend')
files = list(root.rglob('*.ts')) + list(root.rglob('*.tsx'))

# Simple stateful scanner that keeps strings intact while removing comments.
def strip_comments(source: str) -> str:
    out = []
    i = 0
    n = len(source)
    state = 'normal'
    quote = None
    while i < n:
        c = source[i]
        if state == 'normal':
            if source.startswith('//', i):
                while i < n and source[i] != '\n':
                    i += 1
                continue
            if source.startswith('/*', i):
                i += 2
                while i < n and not source.startswith('*/', i):
                    i += 1
                i += 2 if i < n else 0
                continue
            if c in '"\'`':
                state = 'string'
                quote = c
                out.append(c)
                i += 1
                continue
            out.append(c)
            i += 1
            continue
        if state == 'string':
            out.append(c)
            if c == '\\':
                if i + 1 < n:
                    out.append(source[i+1])
                    i += 2
                    continue
            elif c == quote:
                state = 'normal'
                quote = None
            i += 1
    return ''.join(out)

changed = []
for path in files:
    text = path.read_text(encoding='utf-8')
    new = strip_comments(text)
    if new != text:
        path.write_text(new, encoding='utf-8')
        changed.append(path)

print(f'Removed comments from {len(changed)} files')
for path in changed:
    print(path)
