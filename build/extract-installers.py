"""Prepare only the archives enumerated in the verified installer manifest."""
import json
from pathlib import Path
import sys
from zipfile import ZipFile

source, target = map(Path, sys.argv[1:])
manifest = json.loads((source / 'release-manifest.json').read_text(encoding='utf-8'))
target.mkdir()
for skill in manifest['skills']:
    with ZipFile(source / skill['file']) as archive:
        archive.extractall(target)
if manifest.get('profile') == 'lite':
    # The browser smoke exercises the optional Studio from an isolated OctoAgent install.
    with ZipFile(source / manifest['studio']['file']) as archive:
        archive.extractall(target / 'partner-ui-vue3-octoagent' / 'assets')
