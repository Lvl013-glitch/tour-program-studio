#!/usr/bin/env python3
"""Gemini image generator for Tour Program Studio.
Claude writes the prompts (img/gen/prompts.json). This script only asks Gemini to
draw each missing picture, saves it as JPEG under img/gen/, and rebuilds
img/gen/manifest.json (slot -> file) that the web app reads.
Env: GEMINI_API_KEY (required), GEMINI_IMAGE_MODEL (optional), MAX_IMAGES (default 40)."""
import base64, io, json, os, sys, time, urllib.request, urllib.error
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GEN = os.path.join(ROOT, 'img', 'gen')
PROMPTS = os.path.join(GEN, 'prompts.json')
MANIFEST = os.path.join(GEN, 'manifest.json')
KEY = os.environ.get('GEMINI_API_KEY', '').strip()
MAX = int(os.environ.get('MAX_IMAGES', '40') or 40)
API = 'https://generativelanguage.googleapis.com/v1beta/models'
STYLE = ('Photorealistic professional travel photography, bright natural light, vivid but natural colors, '
         'high detail, wide 16:9 composition. No text, no captions, no logos, no watermark, '
         'no recognizable faces in close-up.')

def req(url, body=None):
    data = json.dumps(body).encode() if body is not None else None
    r = urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json', 'x-goog-api-key': KEY})
    with urllib.request.urlopen(r, timeout=180) as f:
        return json.load(f)

def pick_model():
    m = os.environ.get('GEMINI_IMAGE_MODEL', '').strip()
    if m:
        return m
    try:
        names = [x['name'].split('/')[-1] for x in req(API + '?pageSize=300').get('models', [])
                 if 'generateContent' in x.get('supportedGenerationMethods', [])]
    except Exception as e:
        print('list models failed:', e)
        names = []
    def ver(n):
        import re
        v = re.search(r'gemini-(\d+(?:\.\d+)?)', n)
        return float(v.group(1)) if v else 0
    c = sorted([n for n in names if 'image' in n and 'flash' in n and 'lite' not in n],
               key=lambda n: (-ver(n), 'preview' in n, len(n)))
    return c[0] if c else 'gemini-2.5-flash-image'

def draw(model, prompt):
    body = {'contents': [{'parts': [{'text': prompt + '\n' + STYLE}]}],
            'generationConfig': {'responseModalities': ['TEXT', 'IMAGE'], 'imageConfig': {'aspectRatio': '16:9'}}}
    try:
        j = req(f'{API}/{model}:generateContent', body)
    except urllib.error.HTTPError as e:
        if e.code == 400:  # older models without imageConfig
            body['generationConfig'].pop('imageConfig')
            j = req(f'{API}/{model}:generateContent', body)
        else:
            raise
    for c in j.get('candidates', []):
        for p in c.get('content', {}).get('parts', []):
            d = p.get('inlineData') or p.get('inline_data')
            if d:
                return base64.b64decode(d['data'])
    raise RuntimeError('no image in response: ' + json.dumps(j)[:300])

def save(raw, path):
    im = Image.open(io.BytesIO(raw)).convert('RGB')
    im.thumbnail((1400, 1400))
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, 'JPEG', quality=84)

def write_manifest(items):
    man = {it['slot']: it['file'] for it in items if os.path.exists(os.path.join(ROOT, it['file']))}
    with open(MANIFEST, 'w', encoding='utf-8') as f:
        json.dump(man, f, ensure_ascii=False, indent=0, sort_keys=True)
    return man

def main():
    items = json.load(open(PROMPTS, encoding='utf-8'))
    todo = [it for it in items if not os.path.exists(os.path.join(ROOT, it['file']))]
    todo.sort(key=lambda it: it.get('priority', 5))
    print(f'{len(items)} prompts, {len(todo)} missing, this run: up to {MAX}')
    if not KEY:
        print('GEMINI_API_KEY secret is not set - nothing generated.')
        write_manifest(items); return
    model = pick_model(); print('model:', model)
    done = 0
    for it in todo[:MAX]:
        for attempt in range(4):
            try:
                save(draw(model, it['prompt']), os.path.join(ROOT, it['file']))
                done += 1; print('ok  ', it['file']); break
            except urllib.error.HTTPError as e:
                msg = e.read().decode('utf-8', 'ignore')[:300]
                if e.code == 429 and attempt < 3:
                    time.sleep(20 * (attempt + 1)); continue
                print('fail', it['file'], e.code, msg)
                if e.code in (401, 403) or (e.code == 429 and 'quota' in msg.lower()):
                    write_manifest(items); print(f'stopped: {done} new images'); return
                break
            except Exception as e:
                print('fail', it['file'], e); break
        time.sleep(4)
    man = write_manifest(items)
    print(f'{done} new images, {len(man)}/{len(items)} available')

if __name__ == '__main__':
    main()
