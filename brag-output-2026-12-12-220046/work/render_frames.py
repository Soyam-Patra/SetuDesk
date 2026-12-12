import base64
import json
import os
import shutil
import socket
import struct
import subprocess
import sys
import tempfile
import time
import urllib.request

CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
HTML_URL = "file:///d:/agenticx/brag-output-2026-12-12-220046/work/scene.html"
FRAMES_DIR = r"d:\agenticx\brag-output-2026-12-12-220046\work\frames"
PREVIEW_DIR = r"d:\agenticx\brag-output-2026-12-12-220046\work\preview"


class SimpleCDP:
    def __init__(self, ws_url):
        rest = ws_url[5:]
        host_port, path = rest.split("/", 1)
        host, port = host_port.split(":")
        self.sock = socket.create_connection((host, int(port)), timeout=15)
        key = base64.b64encode(os.urandom(16)).decode()
        req = (
            f"GET /{path} HTTP/1.1\r\n"
            f"Host: {host}:{port}\r\n"
            f"Upgrade: websocket\r\n"
            f"Connection: Upgrade\r\n"
            f"Sec-WebSocket-Key: {key}\r\n"
            f"Sec-WebSocket-Version: 13\r\n\r\n"
        )
        self.sock.sendall(req.encode())
        buf = b""
        while b"\r\n\r\n" not in buf:
            buf += self.sock.recv(4096)
        self.msg_id = 0

    def _send_frame(self, text):
        data = text.encode("utf-8")
        header = bytearray([0x81])
        length = len(data)
        if length < 126:
            header.append(0x80 | length)
        elif length < 65536:
            header.append(0x80 | 126)
            header.extend(struct.pack("!H", length))
        else:
            header.append(0x80 | 127)
            header.extend(struct.pack("!Q", length))
        mask = os.urandom(4)
        header.extend(mask)
        masked = bytes(b ^ mask[i % 4] for i, b in enumerate(data))
        self.sock.sendall(bytes(header) + masked)

    def _recv_exact(self, n):
        chunks = []
        rem = n
        while rem > 0:
            c = self.sock.recv(rem)
            if not c:
                raise RuntimeError("WebSocket closed")
            chunks.append(c)
            rem -= len(c)
        return b"".join(chunks)

    def _recv_frame(self):
        while True:
            b1, b2 = self._recv_exact(2)
            opcode = b1 & 0x0F
            length = b2 & 0x7F
            if length == 126:
                length = struct.unpack("!H", self._recv_exact(2))[0]
            elif length == 127:
                length = struct.unpack("!Q", self._recv_exact(8))[0]
            if b2 & 0x80:
                mask = self._recv_exact(4)
                payload = bytes(b ^ mask[i % 4] for i, b in enumerate(self._recv_exact(length)))
            else:
                payload = self._recv_exact(length)
            if opcode == 0x8:
                raise RuntimeError("WebSocket closed")
            if opcode == 0x9:
                continue
            return payload.decode("utf-8")

    def call(self, method, params=None):
        self.msg_id += 1
        cid = self.msg_id
        self._send_frame(json.dumps({"id": cid, "method": method, "params": params or {}}))
        while True:
            msg = json.loads(self._recv_frame())
            if msg.get("id") == cid:
                if "error" in msg:
                    raise RuntimeError(f"CDP error: {msg['error']}")
                return msg.get("result", {})

    def close(self):
        self.sock.close()


def find_free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def main():
    preview_mode = "--preview" in sys.argv
    port = find_free_port()
    user_dir = tempfile.mkdtemp(prefix="brag20-chrome-")
    proc = subprocess.Popen(
        [
            CHROME,
            "--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
            f"--remote-debugging-port={port}",
            f"--user-data-dir={user_dir}",
            "--window-size=1920,1080",
            HTML_URL,
        ],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    try:
        ws_url = None
        for _ in range(40):
            time.sleep(0.25)
            try:
                with urllib.request.urlopen(f"http://127.0.0.1:{port}/json/list", timeout=2) as r:
                    targets = json.loads(r.read().decode())
                    page = next((t for t in targets if t.get("type") == "page"), None)
                    if page:
                        ws_url = page["webSocketDebuggerUrl"]
                        break
            except Exception:
                pass
        if not ws_url:
            raise RuntimeError("Could not connect to Chrome DevTools")

        cdp = SimpleCDP(ws_url)
        cdp.call("Page.enable")
        cdp.call("Runtime.enable")
        cdp.call("Emulation.setDeviceMetricsOverride", {
            "width": 1920, "height": 1080, "deviceScaleFactor": 1, "mobile": False
        })
        cdp.call("Runtime.evaluate", {
            "expression": "document.fonts.ready.then(() => 'OK')",
            "awaitPromise": True,
        })

        if preview_mode:
            samples = [
                ("s1_1.5s", 1.5),
                ("cut_2.5s", 2.5),
                ("s2_4.5s", 4.5),
                ("s3_10.8s", 10.8),
                ("s4_15.0s", 15.0),
                ("s5_17.2s", 17.2),
                ("s6_19.0s", 19.0),
            ]
            for name, t in samples:
                cdp.call("Runtime.evaluate", {"expression": f"window.__setTime({t})"})
                shot = cdp.call("Page.captureScreenshot", {"format": "png"})
                with open(os.path.join(PREVIEW_DIR, f"{name}.png"), "wb") as f:
                    f.write(base64.b64decode(shot["data"]))
            print(f"Saved {len(samples)} previews")
        else:
            total_frames = 20 * 30  # 600 frames
            t0 = time.time()
            for frame in range(total_frames):
                t = frame / 30.0
                cdp.call("Runtime.evaluate", {"expression": f"window.__setTime({t:.4f})"})
                shot = cdp.call("Page.captureScreenshot", {"format": "png"})
                with open(os.path.join(FRAMES_DIR, f"frame_{frame:04d}.png"), "wb") as f:
                    f.write(base64.b64decode(shot["data"]))
                if frame % 150 == 0:
                    print(f"Rendered {frame}/{total_frames} ({time.time() - t0:.1f}s)", flush=True)
            print(f"Rendered all {total_frames} frames in {time.time() - t0:.1f}s", flush=True)
        cdp.close()
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=3)
        except Exception:
            proc.kill()
        shutil.rmtree(user_dir, ignore_errors=True)


if __name__ == "__main__":
    main()
