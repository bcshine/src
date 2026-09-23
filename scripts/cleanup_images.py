import os
import re
import shutil

def cleanup():
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    public_img = os.path.join(root, 'public', 'images')
    backup_dir = os.path.join(root, 'sources', 'original_images')
    os.makedirs(backup_dir, exist_ok=True)

    # Collect referenced images from source files
    referenced = set()
    for fname in ['index.html', 'src/style.css', 'src/main.js', 'src/i18n/translations.js']:
        fpath = os.path.join(root, fname)
        if os.path.exists(fpath):
            with open(fpath, 'r', encoding='utf-8') as f:
                content = f.read()
                matches = re.findall(r'/images/([^"\'\)\s>]+)', content)
                for m in matches:
                    # Clean trailing chars if any
                    clean_m = m.split('?')[0].split('#')[0]
                    referenced.add(clean_m)

    print("=== Referenced Images in Codebase ===")
    for r in sorted(referenced):
        print(f"  [ACTIVE] {r}")

    all_files = os.listdir(public_img)
    moved_count = 0
    moved_bytes = 0

    for f in all_files:
        src = os.path.join(public_img, f)
        if not os.path.isfile(src):
            continue
        
        # If not referenced, move to backup
        if f not in referenced:
            dest = os.path.join(backup_dir, f)
            sz = os.path.getsize(src)
            moved_bytes += sz
            shutil.move(src, dest)
            print(f"Moved unreferenced: {f} ({sz/1024/1024:.2f} MB) -> sources/original_images/")
            moved_count += 1

    remaining_files = os.listdir(public_img)
    remaining_bytes = sum(os.path.getsize(os.path.join(public_img, f)) for f in remaining_files if os.path.isfile(os.path.join(public_img, f)))
    print(f"\nCleanup Complete: Moved {moved_count} unreferenced files ({moved_bytes/1024/1024:.2f} MB).")
    print(f"Active public/images payload: {len(remaining_files)} files, {remaining_bytes/1024/1024:.2f} MB.")

if __name__ == '__main__':
    cleanup()
