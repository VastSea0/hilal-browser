"""Talks to the browser over Marionette, Firefox's remote protocol for tests."""

import json
import socket
import time


class MarionetteError(Exception):
    pass


def connect(port):
    try:
        return socket.create_connection(("127.0.0.1", port), timeout=10)
    except OSError:
        return None


class Marionette:
    def __init__(self, port, timeout=90):
        deadline = time.monotonic() + timeout
        while not (connection := connect(port)):
            if time.monotonic() > deadline:
                raise MarionetteError("The browser does not answer")
            time.sleep(0.1)
        self.socket = connection
        self.socket.settimeout(120)
        self.stream = self.socket.makefile("rb")
        self.last_id = 0
        self._read()  # The server says hello first.

    def close(self):
        self.stream.close()
        self.socket.close()

    def _read(self):
        length = b""
        while not length.endswith(b":"):
            byte = self.stream.read(1)
            if not byte:
                raise MarionetteError("The browser closed the connection")
            length += byte
        return json.loads(self.stream.read(int(length[:-1])))

    def send(self, command, **parameters):
        self.last_id += 1
        message = json.dumps([0, self.last_id, command, parameters]).encode()
        self.socket.sendall(b"%d:%s" % (len(message), message))
        while True:
            kind, message_id, error, result = self._read()
            if kind == 1 and message_id == self.last_id:
                break
        if error:
            raise MarionetteError(f"{command}: {error['message']}\n{error['stacktrace']}")
        return result.get("value") if isinstance(result, dict) and "value" in result else result
