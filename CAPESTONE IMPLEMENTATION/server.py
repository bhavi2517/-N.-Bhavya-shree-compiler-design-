"""
Secure Software Development Platform
Simple Python HTTP Server
Run: python server.py
Open: http://localhost:3000
"""

import http.server
import socketserver
import webbrowser
import os

PORT = 3000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def log_message(self, format, *args):
        print(f"  [SERVER] {self.address_string()} → {args[0]}")

print("=" * 55)
print("  🛡️  Secure Software Development Platform")
print("  🚀  Server starting on http://localhost:3000")
print("=" * 55)
print()

webbrowser.open(f"http://localhost:{PORT}/index.html")

with socketserver.TCPServer(("", PORT), Handler) as httpd:
    print(f"  ✅  Serving at http://localhost:{PORT}")
    print("  ⏹   Press Ctrl+C to stop\n")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n  🛑  Server stopped.")
