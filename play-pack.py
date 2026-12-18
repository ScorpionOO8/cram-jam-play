"""play-pack.py <game html> <site dir> <code file>: lock one build for the home-screen play page.
Writes channel.json and one game-<build>.bin into the site dir and removes older builds. The code file stays private."""
import json, os, pathlib, re, sys, time
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
game, site, codefile = map(pathlib.Path, sys.argv[1:4])
code = codefile.read_text().strip()
data = game.read_bytes()
assert len(code) >= 16 and b'var SRC=' in data and data.strip().endswith(b'</html>')
# This page's copy of the game shares Daily links to the Daily page that lives beside it (the daily folder).
# The game file itself keeps its own link, so it can go back to the main channel unchanged.
OWN, HERE = b'https://cj-delivery-k8q7vd.humble-koi-4850.chatgpt.site/daily/?', b'https://scorpionoo8.github.io/cram-jam-play/daily/?'
assert data.count(OWN) == 1
data = data.replace(OWN, HERE)
build = int(time.time())
key = PBKDF2HMAC(hashes.SHA256(), 32, b'cramjam-play-v1', 200000).derive(code.encode())
nonce = os.urandom(12); aad = f'cramjam-play:{build}'.encode()
sealed = nonce + AESGCM(key).encrypt(nonce, data, aad)
assert AESGCM(key).decrypt(sealed[:12], sealed[12:], aad) == data
# The version comes from the game's own release notes; a repeat build of the same version counts up as 217.2, 217.3 and so on.
version = max(int(n) for n in re.findall(rb'Version (\d{2,4}) \xc2\xb7', data))
try: last = json.loads((site / 'channel.json').read_text())
except (OSError, ValueError): last = {}
count = last.get('round', 1) + 1 if last.get('version') == version else 1
for old in site.glob('game-*.bin'): old.unlink()
name = f'game-{build}.bin'
(site / name).write_bytes(sealed)
(site / 'channel.json').write_text(json.dumps(dict(build=build, file=name, size=len(sealed), version=version, round=count)) + '\n')
print(build, name, len(sealed), version, count)
