"""Yerel sunucu: python sunucu.py  ->  http://localhost:8765
Önbelleği kapatır, böylece tarayıcı eski app.js / model dosyalarını göstermez."""
import http.server

class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

print("http://localhost:8765  (durdurmak için Ctrl+C)")
http.server.ThreadingHTTPServer(("", 8765), H).serve_forever()
