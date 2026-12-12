"""Date-scoped exam authoring and publication. No answer PDF command."""
import argparse
import json
from pathlib import Path
import sys

from forecast_scope import initialize, read, target, normalize, source, dump
from forecast_build import BROWSER, build, canonical_run, check, publish, require


def execute(args):
    repo = args.repo.resolve()
    cmd = args.command
    if cmd == 'init':
        return initialize(repo, args.range)
    if cmd in ('browser','publish'):
        run = canonical_run(repo, args.run)
        index = read(run / 'run.json')
        cfg = target(repo, index['out'])
        if cmd == 'publish':
            return publish(cfg, run, index)
        from browser_check import run_check
        report = run_check(run/'stage'/cfg.html_name, run/'stage'/BROWSER, run/'shots')
        require(report['status'] == 'pass', str(report['errors']))
        return dict(shots=run/'shots', report=run/'stage'/BROWSER)
    cfg = target(repo, args.out)
    if cmd == 'add-source':
        require(not (cfg.private/'delivery.json').exists(), '발행된 출제표입니다.')
        bp = read(cfg.blueprint)
        require(args.id and args.id not in {s['id'] for s in bp['sources']}, '출처 ID 중복')
        item = source(repo, args.id, args.path, 'material')
        require(item['path'].split('/')[0] in ('과제','교과서','강의노트'), '과제·교과서·강의노트만 추가 가능')
        bp['sources'].append(item)
        dump(cfg.blueprint, bp)
        return item
    if cmd == 'check':
        return check(cfg)
    return build(cfg, explain=cmd == 'explain')


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest='command', required=True)
    for cmd in ('init','add-source','build','explain','browser','publish','check'):
        sub = commands.add_parser(cmd)
        sub.add_argument('--repo', type=Path, default=Path.cwd())
        if cmd == 'init':
            sub.add_argument('--range', required=True, type=normalize)
        elif cmd in ('browser','publish'):
            sub.add_argument('--run', required=True, type=Path)
        else:
            sub.add_argument('--out', required=True, type=Path)
        if cmd == 'add-source':
            sub.add_argument('--id', required=True)
            sub.add_argument('--path', required=True)
    args = parser.parse_args(argv)
    try:
        result = execute(args)
        print(json.dumps({'status':'awaiting_review' if args.command in ('build','explain') else 'ok',
                          **result}, default=str, ensure_ascii=False, indent=2))
        return 0
    except (OSError, ValueError, KeyError, TypeError, IndexError, RuntimeError) as exc:
        print(json.dumps(dict(status='fail', step=args.command, errors=[str(exc)]), ensure_ascii=False))
        return 1


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.exit(main())
