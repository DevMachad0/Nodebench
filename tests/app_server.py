"""Run the Node application on an isolated port for browser tests."""
from contextlib import contextmanager
from pathlib import Path
import os
import socket
import subprocess
import time
from urllib.request import urlopen
from urllib.error import URLError

ROOT = Path(__file__).resolve().parents[1]

@contextmanager
def running_app():
    with socket.socket() as probe:
        probe.bind(('127.0.0.1', 0))
        port = probe.getsockname()[1]
    # Testes de interface usam o modo local (sem banco nem login).
    env = {**os.environ, 'HOST': '127.0.0.1', 'PORT': str(port), 'DATA_BASE': ''}
    process = subprocess.Popen(['node', 'server.js'], cwd=ROOT, env=env,
                               stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    base_url = f'http://127.0.0.1:{port}'
    try:
        deadline = time.monotonic() + 10
        while True:
            if process.poll() is not None:
                raise RuntimeError(process.stderr.read().decode('utf-8', errors='replace'))
            try:
                with urlopen(base_url, timeout=.5) as response:
                    if response.status == 200:
                        break
            except (URLError, TimeoutError):
                if time.monotonic() >= deadline:
                    raise RuntimeError('O servidor Node não iniciou em 10 segundos')
                time.sleep(.05)
        yield base_url
    finally:
        if process.poll() is None:
            process.terminate()
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait()
        process.stderr.close()
