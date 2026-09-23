import os
import shutil
from PIL import Image

def optimize_images():
    img_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'public', 'images')
    backup_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'sources', 'original_images')
    
    os.makedirs(backup_dir, exist_ok=True)

    # Key image mapping: (source_filename, semantic_webp_name, max_dim, quality)
    mappings = [
        ('KakaoTalk_20260817_000403042_19.jpg', 'hero-bg.webp', 1600, 82),
        ('hh1.jpg.jpg', 'tour-signature.webp', 1200, 82),
        ('pp1.jpg.jpg', 'tour-univ.webp', 1200, 82),
        ('pp2.jpg.jpg', 'tour-medical.webp', 1200, 82),
        ('pp3.jpg.jpg', 'tour-kculture.webp', 1200, 82),
        ('pp4.jpg.jpg', 'tour-luxury.webp', 1200, 82),
        ('pp5.jpg.jpg', 'tour-wellness.webp', 1200, 82),
        ('founder_song.jpg', 'founder-song.webp', 900, 85),
        ('hh1.jpg.jpg', 'gallery-1.webp', 1200, 82),
        ('pp6.jpg.jpg', 'gallery-2.webp', 1200, 82),
        ('KakaoTalk_20250803_144145649_02.jpg', 'gallery-3.webp', 1200, 82),
        ('KakaoTalk_20250803_144145649_03.jpg', 'gallery-4.webp', 1200, 82),
        ('KakaoTalk_20250803_144553119.jpg', 'gallery-5.webp', 1200, 82),
        ('KakaoTalk_20260817_000403042_18.jpg', 'gallery-6.webp', 1200, 82),
    ]

    print("=== Backing up originals and converting to WebP ===")
    total_before = 0
    total_after = 0
    dimensions_dict = {}

    for src_name, target_webp, max_dim, quality in mappings:
        src_path = os.path.join(img_dir, src_name)
        if not os.path.exists(src_path):
            print(f"Warning: {src_name} not found!")
            continue

        backup_path = os.path.join(backup_dir, src_name)
        if not os.path.exists(backup_path):
            shutil.copy2(src_path, backup_path)

        orig_size = os.path.getsize(src_path)
        total_before += orig_size

        target_path = os.path.join(img_dir, target_webp)
        with Image.open(src_path) as im:
            # Handle orientation if needed
            im = im.convert('RGB')
            w, h = im.size
            if max(w, h) > max_dim:
                scale = max_dim / max(w, h)
                new_w = int(w * scale)
                new_h = int(h * scale)
                im = im.resize((new_w, new_h), Image.Resampling.LANCZOS)
            else:
                new_w, new_h = w, h
            
            im.save(target_path, 'WEBP', quality=quality, method=6)
            dimensions_dict[target_webp] = (new_w, new_h)

        new_size = os.path.getsize(target_path)
        total_after += new_size
        print(f"Converted {src_name} -> {target_webp} ({new_w}x{new_h}): {orig_size/1024/1024:.2f} MB -> {new_size/1024:.1f} KB")

    print(f"\nTotal Selected Images: {total_before/1024/1024:.2f} MB -> {total_after/1024/1024:.2f} MB ({100 - (total_after/total_before*100):.1f}% reduction)")
    print("\nDimensions dictionary for HTML width/height:")
    for k, v in dimensions_dict.items():
        print(f"'{k}': width={v[0]}, height={v[1]}")

if __name__ == '__main__':
    optimize_images()
