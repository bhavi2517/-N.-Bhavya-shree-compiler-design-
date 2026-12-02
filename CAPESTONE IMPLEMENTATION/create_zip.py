"""
Run this file to create SecurePlatform.zip on your Desktop.
Usage:  python create_zip.py
"""
import shutil, os, sys

this_dir = os.path.dirname(os.path.abspath(__file__))
desktop  = os.path.join(os.path.expanduser("~"), "Desktop")
zip_path = os.path.join(desktop, "SecurePlatform")

print("=" * 50)
print("  Creating SecurePlatform.zip ...")
print("=" * 50)

try:
    shutil.make_archive(zip_path, "zip", os.path.dirname(this_dir), "SecurePlatform")
    print(f"\n  Done!  SecurePlatform.zip saved to:\n  {zip_path}.zip")
except Exception as e:
    print(f"\n  Error: {e}")

input("\n  Press Enter to close...")
