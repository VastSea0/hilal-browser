"""A small web site for the tests, on this computer."""

import http.server
import threading
import time

PAGES = {
    "/": "<title>Home</title><h1>Home</h1><a id=link href=/two>Two</a> <a id=blank href=/two target=_blank>New tab</a>",
    "/two": "<title>Two</title><h1>Two</h1>",
    "/slow": "<title>Slow</title><h1>Slow</h1>",
    "/long": "<title>Long</title>" + "<p>One of many lines</p>" * 300,
}


class Site(http.server.ThreadingHTTPServer):
    def __init__(self):
        super().__init__(("127.0.0.1", 0), Handler)
        self.pages = dict(PAGES)
        self.requests = []
        threading.Thread(target=self.serve_forever, daemon=True).start()

    def url(self, path="/", host="127.0.0.1"):
        return f"http://{host}:{self.server_port}{path}"


class Handler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        page = self.server.pages.get(self.path)
        if self.path == "/slow":
            time.sleep(3)
        if self.path != "/favicon.ico":
            self.server.requests.append(self.path)
        body = f"<!doctype html><meta charset=utf-8>{page or 'Not found'}".encode()
        self.send_response(200 if page else 404)
        self.send_header("Content-Type", "text/html")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass
