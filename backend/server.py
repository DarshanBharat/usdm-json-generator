#!/usr/bin/env python3
"""
USDM 4.0 Studio — Local Python CDISC CORE & Official USDM v4.0.0 Validator Backend

Run locally:
    python3 server.py
    python3 server.py --port 8765

Then open USDM 4.0 Studio (even on GitHub Pages) and click "Run Python CORE Check"
using the URL printed below (e.g. http://127.0.0.1:8000).
"""

import argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
import shutil
import subprocess
import tempfile
import traceback

DEFAULT_HOST = os.environ.get("USDM_BACKEND_HOST", "127.0.0.1")
DEFAULT_PORT = int(os.environ.get("USDM_BACKEND_PORT", "8000"))
FALLBACK_PORTS = [8000, 8001, 8080, 8765, 8888, 9000, 0]


class ReusableThreadingHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True


def detect_engines():
    usdm4_available = False
    usdm4_version = None
    try:
        import usdm_model.wrapper  # noqa: F401
        usdm4_available = True
        try:
            import importlib.metadata
            usdm4_version = importlib.metadata.version("usdm4")
        except Exception:
            usdm4_version = "installed"
    except ImportError:
        pass

    core_bin = shutil.which("core")
    return {
        "usdm4": {"available": usdm4_available, "version": usdm4_version},
        "cdisc_core_cli": {"available": bool(core_bin), "path": core_bin},
    }


def run_usdm4_validation(payload):
    try:
        from usdm_model.wrapper import Wrapper
    except ImportError:
        return {
            "ran": False,
            "valid": None,
            "message": "Python package 'usdm4' is not installed. Run: pip install usdm4",
            "errors": [],
        }

    try:
        w = Wrapper.model_validate(payload)
        return {
            "ran": True,
            "valid": True,
            "usdmVersion": getattr(w, "usdmVersion", None),
            "message": "Passed official CDISC usdm4 (Pydantic) model validation.",
            "errors": [],
        }
    except Exception as exc:
        errs = []
        if hasattr(exc, "errors") and callable(exc.errors):
            for e in exc.errors():
                errs.append({
                    "loc": ".".join(str(x) for x in e.get("loc", [])),
                    "type": e.get("type", ""),
                    "msg": e.get("msg", str(e)),
                })
        else:
            errs.append({"loc": "$", "type": type(exc).__name__, "msg": str(exc)})
        return {
            "ran": True,
            "valid": False,
            "message": f"usdm4 validation failed with {len(errs)} error(s).",
            "errors": errs,
        }


def run_cdisc_core_cli(payload):
    core_bin = shutil.which("core")
    if not core_bin:
        return {
            "ran": False,
            "valid": None,
            "message": (
                "Official CDISC CORE CLI ('core') not found on PATH. "
                "Download it from https://github.com/cdisc-org/cdisc-rules-engine/releases "
                "or install cdisc-rules-engine to enable full 259-rule CORE validation."
            ),
            "issues": [],
        }

    with tempfile.TemporaryDirectory(prefix="usdm_core_") as tmpdir:
        in_path = os.path.join(tmpdir, "study_usdm.json")
        out_base = os.path.join(tmpdir, "core_report")
        with open(in_path, "w", encoding="utf-8") as f:
            json.dump(payload, f, indent=2)

        cmd = [
            core_bin,
            "validate",
            "-s", "usdm",
            "-v", "4-0",
            "-dp", in_path,
            "-o", out_base,
            "-of", "JSON",
        ]
        try:
            proc = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
            report_path = out_base + ".json"
            if os.path.exists(report_path):
                with open(report_path, "r", encoding="utf-8") as rf:
                    report = json.load(rf)
                issues = report.get("Issue_Details", [])
                return {
                    "ran": True,
                    "valid": len(issues) == 0,
                    "issueCount": len(issues),
                    "issues": issues[:200],
                    "summary": report.get("Issue_Summary", []),
                    "message": (
                        "Passed official CDISC CORE CLI validation (0 issues)."
                        if len(issues) == 0
                        else f"CDISC CORE CLI reported {len(issues)} issue(s)."
                    ),
                }
            return {
                "ran": True,
                "valid": proc.returncode == 0,
                "message": (proc.stdout or proc.stderr or "CORE CLI finished without JSON output.").strip()[:600],
                "issues": [],
            }
        except Exception as exc:
            return {
                "ran": False,
                "valid": None,
                "message": f"Failed running CDISC CORE CLI: {exc}",
                "issues": [],
            }


class ValidatorHandler(BaseHTTPRequestHandler):
    def _send_cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def _send_json(self, code, data):
        body = json.dumps(data, indent=2).encode("utf-8")
        try:
            self.send_response(code)
            self._send_cors()
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError, OSError):
            pass

    def do_OPTIONS(self):
        try:
            self.send_response(204)
            self._send_cors()
            self.end_headers()
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError, OSError):
            pass

    def do_GET(self):
        if self.path in ("/", "/health"):
            self._send_json(200, {
                "status": "ok",
                "service": "USDM 4.0 Studio Python Validator Backend",
                "engines": detect_engines(),
            })
            return
        self._send_json(404, {"error": "Not found. Use GET /health or POST /validate."})

    def do_POST(self):
        if self.path != "/validate":
            self._send_json(404, {"error": "Not found. Use POST /validate."})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length).decode("utf-8")
            payload = json.loads(raw)
        except Exception as exc:
            self._send_json(400, {"error": f"Invalid JSON body: {exc}"})
            return

        try:
            usdm4_res = run_usdm4_validation(payload)
            core_res = run_cdisc_core_cli(payload)
            overall_valid = (
                (usdm4_res["valid"] is not False)
                and (core_res["valid"] is not False)
                and (usdm4_res["ran"] or core_res["ran"])
            )
            self._send_json(200, {
                "valid": overall_valid,
                "engines": detect_engines(),
                "usdm4": usdm4_res,
                "cdisc_core": core_res,
            })
        except Exception:
            self._send_json(500, {"error": traceback.format_exc()})


def bind_server(host, preferred_port):
    candidates = [preferred_port] + [p for p in FALLBACK_PORTS if p != preferred_port]
    last_err = None
    for port in candidates:
        try:
            srv = ReusableThreadingHTTPServer((host, port), ValidatorHandler)
            return srv, srv.server_address[1]
        except OSError as exc:
            last_err = exc
            if port == preferred_port:
                print(f"[Notice] Port {port} unavailable ({exc}); trying next free port...")
    raise OSError(f"Could not bind any local port on {host}: {last_err}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="USDM 4.0 Studio Python Validator Backend")
    parser.add_argument("--host", default=DEFAULT_HOST, help="Bind host (default: 127.0.0.1)")
    parser.add_argument("--port", type=int, default=DEFAULT_PORT, help="Preferred port (default: 8000)")
    args = parser.parse_args()

    server, actual_port = bind_server(args.host, args.port)
    engines = detect_engines()
    print(f"USDM 4.0 Studio Python Validator Backend listening on http://{args.host}:{actual_port}")
    if actual_port != args.port:
        print(f"  -> Update 'Local Python Backend URL' in USDM 4.0 Studio to: http://{args.host}:{actual_port}")
    print(f"  - usdm4 Pydantic engine:  {'READY' if engines['usdm4']['available'] else 'NOT INSTALLED (pip install usdm4)'}")
    print(f"  - CDISC CORE CLI ('core'): {'READY (' + engines['cdisc_core_cli']['path'] + ')' if engines['cdisc_core_cli']['available'] else 'NOT FOUND ON PATH'}")
    print("Press Ctrl+C to stop.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down.")
        server.server_close()
