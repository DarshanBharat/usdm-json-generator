// On-demand PyScript (Pyodide) loader for running official CDISC `usdm4` in the browser
// Injects PyScript 2026.7.2 + inline Python script (zero .py HTTP fetch) when requested.

const PYSCRIPT_CSS = 'https://pyscript.net/releases/2026.7.2/core.css';
const PYSCRIPT_JS = 'https://pyscript.net/releases/2026.7.2/core.js';

const PYSCRIPT_CONFIG = JSON.stringify({
  packages: [
    'micropip',
    'pydantic',
    'pyyaml',
    'python-dateutil',
    'jsonschema',
    'lxml',
    'beautifulsoup4',
    'requests',
    'typing-extensions'
  ]
});

const PYTHON_VALIDATOR_CODE = `
import json
import sys
import time
import traceback
from js import window
from pyodide.ffi import create_proxy

_state = {
    "ready": False,
    "usdm4_loaded": False,
    "usdm4_version": None,
    "init_error": None,
    "wrapper_cls": None,
}

async def _ensure_usdm4():
    if _state["ready"]:
        return
    try:
        import micropip
        await micropip.install(["platformdirs", "simple_error_log"], deps=False)
        await micropip.install("usdm4", deps=False)
        from usdm4.api.wrapper import Wrapper
        import importlib.metadata
        try:
            ver = importlib.metadata.version("usdm4")
        except Exception:
            ver = "installed"
        _state["wrapper_cls"] = Wrapper
        _state["usdm4_loaded"] = True
        _state["usdm4_version"] = ver
        _state["ready"] = True
    except Exception as exc:
        _state["init_error"] = f"{type(exc).__name__}: {exc}"
        _state["ready"] = True

async def validate_usdm_in_browser(json_text: str) -> str:
    t0 = time.perf_counter()
    await _ensure_usdm4()
    try:
        payload = json.loads(json_text)
    except Exception as exc:
        return json.dumps({
            "valid": False,
            "pythonVersion": sys.version.split()[0],
            "usdm4Version": _state["usdm4_version"],
            "elapsedMs": round((time.perf_counter() - t0) * 1000, 1),
            "message": f"Invalid JSON syntax: {exc}",
            "errors": [{"loc": "$", "type": "json_decode", "msg": str(exc)}],
        })

    if not _state["usdm4_loaded"] or _state["wrapper_cls"] is None:
        return json.dumps({
            "valid": False,
            "pythonVersion": sys.version.split()[0],
            "usdm4Version": None,
            "elapsedMs": round((time.perf_counter() - t0) * 1000, 1),
            "message": f"Failed to load usdm4 in PyScript: {_state['init_error']}",
            "errors": [{"loc": "pyscript", "type": "import_error", "msg": str(_state["init_error"])}],
        })

    Wrapper = _state["wrapper_cls"]
    try:
        w = Wrapper.model_validate(payload)
        study_name = w.study.name if w.study else ""
        ver_count = len(w.study.versions) if (w.study and w.study.versions) else 0
        design_count = len(w.study.versions[0].studyDesigns) if ver_count else 0
        return json.dumps({
            "valid": True,
            "pythonVersion": sys.version.split()[0],
            "usdm4Version": _state["usdm4_version"],
            "usdmVersion": w.usdmVersion,
            "studyName": study_name,
            "designCount": design_count,
            "elapsedMs": round((time.perf_counter() - t0) * 1000, 1),
            "message": f"Passed official CDISC usdm4 ({_state['usdm4_version']}) Pydantic v2 validation in Python {sys.version.split()[0]} via PyScript.",
            "errors": [],
        })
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
            errs.append({"loc": "$", "type": type(exc).__name__, "msg": traceback.format_exc()[-400:]})
        return json.dumps({
            "valid": False,
            "pythonVersion": sys.version.split()[0],
            "usdm4Version": _state["usdm4_version"],
            "elapsedMs": round((time.perf_counter() - t0) * 1000, 1),
            "message": f"Official CDISC usdm4 reported {len(errs)} validation error(s).",
            "errors": errs[:100],
        })

window.__pyscriptValidateUsdm = create_proxy(validate_usdm_in_browser)
if hasattr(window, "__onPyScriptReady"):
    window.__onPyScriptReady(sys.version.split()[0])
`;

let bootPromise = null;

export function bootPyScript(onStatus) {
  if (typeof window.__pyscriptValidateUsdm === 'function') {
    return Promise.resolve({ ready: true });
  }
  if (bootPromise) return bootPromise;

  bootPromise = new Promise((resolve, reject) => {
    onStatus?.('Loading PyScript 2026.7.2 & Pyodide WebAssembly runtime (~10–20s first time)...');

    const timeout = setTimeout(() => {
      bootPromise = null;
      reject(new Error('PyScript timed out while loading. Check your internet connection or try again.'));
    }, 90000);

    window.__onPyScriptReady = (pyVer) => {
      clearTimeout(timeout);
      onStatus?.(`PyScript ready (Python ${pyVer}). Installing official CDISC usdm4...`);
      resolve({ ready: true, pythonVersion: pyVer });
    };

    if (!document.querySelector(`link[href="${PYSCRIPT_CSS}"]`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = PYSCRIPT_CSS;
      document.head.appendChild(link);
    }

    if (!document.querySelector(`script[src="${PYSCRIPT_JS}"]`)) {
      const coreScript = document.createElement('script');
      coreScript.type = 'module';
      coreScript.src = PYSCRIPT_JS;
      coreScript.onerror = () => {
        clearTimeout(timeout);
        bootPromise = null;
        reject(new Error('Failed to load PyScript CDN (pyscript.net).'));
      };
      document.head.appendChild(coreScript);
    }

    const pyScriptEl = document.createElement('script');
    pyScriptEl.type = 'py';
    pyScriptEl.setAttribute('config', PYSCRIPT_CONFIG);
    pyScriptEl.textContent = PYTHON_VALIDATOR_CODE;
    document.body.appendChild(pyScriptEl);
  });

  return bootPromise;
}

export async function runPyScriptValidation(payloadObj, onStatus) {
  await bootPyScript(onStatus);
  onStatus?.('Running official CDISC usdm4 Pydantic validation in Python...');
  const rawResult = await window.__pyscriptValidateUsdm(JSON.stringify(payloadObj));
  return JSON.parse(String(rawResult));
}
