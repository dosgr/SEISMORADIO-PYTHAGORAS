"""Standard library client for the Pythagoras v1.0.0 leaderboard."""
import json
from urllib.request import Request, urlopen
from urllib.parse import urlsplit, urlunsplit


class Client:
    def __init__(self, base, token=''):
        self.base = base.rstrip('/')
        self.token = token

    def request(self, path, method='GET', body=None):
        headers = {'Accept': 'application/json'}
        if self.token:
            headers['Authorization'] = 'Bearer ' + self.token
            headers['X-Pythagoras-Token'] = self.token
        if body is not None:
            headers['Content-Type'] = 'application/json'
        binary = None if body is None else json.dumps(body, ensure_ascii=False).encode()
        route = urlsplit(self.base + '/' + path.lstrip('/'))
        if route.path and not route.path.endswith('/') and '.' not in route.path.rsplit('/',1)[-1]:
            route = route._replace(path=route.path+'.php')
        with urlopen(Request(urlunsplit(route), binary,
                             headers=headers, method=method), timeout=12) as result:
            return result.read().decode('utf-8-sig')

    def json(self, path, method='GET', body=None):
        return json.loads(self.request(path, method, body))


def solve(puzzle):
    kind = puzzle['kind']
    if kind == 'complete':
        points = puzzle['points']
        edges = list(zip(points, points[1:]))
        if len(points) >= 3:
            edges.append((points[-1], points[0]))
        visible = {tuple(sorted(edge)) for edge in puzzle['visible']}
        return [v for edge in edges if tuple(sorted(edge)) not in visible for v in edge]
    if kind != 'infinity':
        return puzzle['points']
    modulus = puzzle['modulus']
    frontier = {(*puzzle['initial'], -1): []}
    for row in puzzle['rows']:
        available = {}
        for (a, b, last), path in frontier.items():
            for move in row:
                if move['gate'] is not None and move['gate'] != last:
                    continue
                op, k, x = move['op'], move['k'], move['x']
                if op == 0:
                    current = ((a + k) % modulus, b)
                elif op == 1:
                    current = (b, (a + k) % modulus)
                else:
                    current = ((a + b + k) % modulus, (b + x) % modulus)
                available[(*current, move['id'])] = path + [move['id']]
        frontier = available
    return next((path for state, path in frontier.items() if list(state[:2]) == puzzle['target']), None)
