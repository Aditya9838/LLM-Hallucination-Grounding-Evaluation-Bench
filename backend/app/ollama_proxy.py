
import os
import hmac
import json
import urllib.request
import urllib.error
from http.server import BaseHTTPRequestHandler, HTTPServer

TOKEN = os.environ.get("OLLAMA_PROXY_TOKEN")
OLLAMA_URL = "http://127.0.0.1:11434"

if not TOKEN:
    raise RuntimeError("OLLAMA_PROXY_TOKEN is not configured")

class OllamaProxy(BaseHTTPRequestHandler):

    def send_json(self, status, data):
        body = json.dumps(data).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def authorized(self):
        supplied = self.headers.get("Authorization", "")
        expected = "Bearer " + TOKEN
        return hmac.compare_digest(supplied, expected)

    def forward(self, method, path):
        if not self.authorized():
            self.send_json(401, {"error": "Unauthorized"})
            return

        if path not in ("/api/tags", "/api/generate"):
            self.send_json(404, {"error": "Endpoint not allowed"})
            return

        body = None

        if method == "POST":
            length = int(self.headers.get("Content-Length", 0))

            if length <= 0 or length > 5 * 1024 * 1024:
                self.send_json(413, {"error": "Invalid request size"})
                return

            body = self.rfile.read(length)

        request = urllib.request.Request(
            OLLAMA_URL + path,
            data=body,
            method=method,
            headers={"Content-Type": "application/json"}
        )

        try:
            with urllib.request.urlopen(request, timeout=120) as response:
                result = response.read()
                self.send_response(response.status)
                self.send_header(
                    "Content-Type",
                    response.headers.get("Content-Type", "application/json")
                )
                self.send_header("Content-Length", str(len(result)))
                self.end_headers()
                self.wfile.write(result)

        except urllib.error.HTTPError as e:
            self.send_json(e.code, {"error": e.read().decode(errors="replace")})
        except Exception:
            self.send_json(502, {"error": "Local Ollama unavailable"})

    def do_GET(self):
        self.forward("GET", self.path)

    def do_POST(self):
        self.forward("POST", self.path)

    def log_message(self, format, *args):
        print("Proxy:", format % args)


server = HTTPServer(("127.0.0.1", 8765), OllamaProxy)
print("Authenticated Ollama proxy running on 127.0.0.1:8765")
server.serve_forever()
