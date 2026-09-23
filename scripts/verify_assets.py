import os
import re

def verify():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    errors = 0
    checked = 0

    for fname in ['index.html', 'src/style.css', 'src/main.js']:
        fpath = os.path.join(root, fname)
        with open(fpath, 'r', encoding='utf-8') as f:
            content = f.read()

        for m in re.findall(r'/images/([^"\'\)\s>]+)', content):
            clean_m = m.split('?')[0].split('#')[0]
            expected = os.path.join(root, 'public', 'images', clean_m)
            checked += 1
            if not os.path.exists(expected):
                print(f"[FAIL] Missing image: {clean_m} in {fname}")
                errors += 1
            else:
                print(f"[OK] {clean_m} ({os.path.getsize(expected)/1024:.1f} KB)")

        for m in re.findall(r'/favicon\.svg', content):
            expected = os.path.join(root, 'public', 'favicon.svg')
            checked += 1
            if not os.path.exists(expected):
                print(f"[FAIL] Missing favicon.svg in {fname}")
                errors += 1
            else:
                print(f"[OK] /favicon.svg ({os.path.getsize(expected)} B)")

    print(f"\nVerification Complete: {checked} checks performed, {errors} errors found.")
    return errors == 0

if __name__ == '__main__':
    verify()
