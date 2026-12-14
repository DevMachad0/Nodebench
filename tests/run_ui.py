"""Run the interactive browser regressions against the Node server."""
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
for test in sorted((ROOT / 'tests').glob('*_ui.py')):
    if test.name == 'run_ui.py':
        continue
    print(f'Running {test.name}', flush=True)
    result = subprocess.run([sys.executable, str(test)], cwd=ROOT)
    if result.returncode:
        sys.exit(result.returncode)
