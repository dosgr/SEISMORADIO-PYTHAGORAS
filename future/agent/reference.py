"""Standard-library Pythagoras reference client and solver."""
import json
import os
import sys
import urllib.request


def solve(challenge):
    p = challenge['puzzle']
    mode = p['mode']
    if mode == 'harmony':
        return sorted(p['pitches'])
    if mode == 'memory':
        return p['sequence']
    if mode == 'rhythm':
        return p['beats']
    if mode == 'quiz':
        return [(p['root'] + p['shift']) % 12]
    if mode != 'infinity':
        raise ValueError(mode)
    state = p['start'][:]
    answer = []
    for move in p['steps']:
        op, k, v = move['op'], move['k'], move['voice']
        if op == 'S':
            state.reverse()
        elif op == 'T':
            state[v] = (state[v] + k) % 12
        elif op == 'I':
            state[v] = (k - state[v]) % 12
        elif op == 'M':
            state[v] = (state[v] + state[1-v] + k) % 12
        if move['checkpoint']:
            answer.extend(state)
    return answer + state


def request(method, path, value=None):
    base = os.environ.get('PYTHAGORAS_API', 'http://127.0.0.1:8765')
    token = os.environ['PYTHAGORAS_TOKEN']
    req = urllib.request.Request(base + path, method=method,
        headers={'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json'},
        data=None if value is None else json.dumps(value).encode())
    with urllib.request.urlopen(req, timeout=10) as response:
        return json.load(response)


if __name__ == '__main__':
    mode = sys.argv[1] if len(sys.argv) > 1 else 'infinity'
    level = sys.argv[2] if len(sys.argv) > 2 else '1000001'
    session = request('POST', '/sessions', {'mode': mode, 'level': level, 'channel': 'traditional'})
    path = '/sessions/' + session['id']
    try:
        challenge = request('GET', path + '/next')
        print(request('POST', path + '/submit', {'id': challenge['id'], 'answer': solve(challenge)}))
    finally:
        request('DELETE', path)
