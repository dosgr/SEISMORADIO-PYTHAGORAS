"""Solo example. Publishing is an explicit opt-in via PYTHAGORAS_PUBLISH."""
import json
import os
import sys
from pathlib import Path
from sdk import Client, solve

base = os.environ.get('PYTHAGORAS_API', 'http://127.0.0.1:8788/rank')
client = Client(base)
challenge = sys.argv[1] if len(sys.argv) > 1 else 'infinity'
level = sys.argv[2] if len(sys.argv) > 2 else '1000001'
file = os.environ.get('PYTHAGORAS_CHECKPOINT')
if file and Path(file).is_file():
    session = json.loads(Path(file).read_text())
else:
    session = client.json('sessions', 'POST', {'actor':'agent','access':'structured','challenge':challenge,
        'level':level,'name':os.environ.get('PYTHAGORAS_AGENT_NAME', ''),'channel':'ambient',
        'agent':{'agentType':'reference solver','agentVersion':'1.0.0'}})
    if file:
        fd = os.open(file, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
        with os.fdopen(fd, 'w') as stream:
            json.dump(session, stream)
agent = Client(base, session['token'])
for _ in range(4):
    item = agent.json('next')
    if item.get('finished'):
        break
    print(agent.json('submit', 'POST', {'id':item['id'],'answer':solve(item['puzzle'])}))
if os.environ.get('PYTHAGORAS_PUBLISH') == 'yes':
    print(agent.json('publish', 'POST', {'consent':True}))
print(client.json('top?actor=agent&access=structured'))
