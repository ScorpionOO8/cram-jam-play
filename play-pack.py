"""play-pack.py <game html> <site dir> <code file>: lock one build for the home-screen play page.
Writes channel.json and one game-<build>.bin into the site dir and removes older builds. The code file stays private."""
import json, os, pathlib, sys, time
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
game, site, codefile = map(pathlib.Path, sys.argv[1:4])
code = codefile.read_text().strip()
data = game.read_bytes()
assert len(code) >= 16 and b'var SRC=' in data and data.strip().endswith(b'</html>')
build = int(time.time())
key = PBKDF2HMAC(hashes.SHA256(), 32, b'cramjam-play-v1', 200000).derive(code.encode())
nonce = os.urandom(12); aad = f'cramjam-play:{build}'.encode()
sealed = nonce + AESGCM(key).encrypt(nonce, data, aad)
assert AESGCM(key).decrypt(sealed[:12], sealed[12:], aad) == data
for old in site.glob('game-*.bin'): old.unlink()
name = f'game-{build}.bin'
(site / name).write_bytes(sealed)
(site / 'channel.json').write_text(json.dumps(dict(build=build, file=name, size=len(sealed))) + '\n')
print(build, name, len(sealed))
