// On-demand PyScript (Pyodide) loader for running official CDISC `usdm4` + 260 DDF Rules in the browser
// Injects PyScript 2026.7.2 + inline Python code (zero .py HTTP fetch) when requested.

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
import os
import sys
import tempfile
import time
import traceback
from js import window
from pyodide.ffi import create_proxy

_state = {
    "ready": False,
    "usdm4_loaded": False,
    "usdm4_version": None,
    "usdm4_root": None,
    "init_error": None,
    "wrapper_cls": None,
    "rules_engine": None,
}

async def _ensure_usdm4():
    if _state["ready"]:
        return
    try:
        import micropip
        await micropip.install(["platformdirs", "simple_error_log"], deps=False)
        await micropip.install("usdm4", deps=False)
        import usdm4
        from usdm4.api.wrapper import Wrapper
        from usdm4.rules.rules_validation import RulesValidation4
        import importlib.metadata
        try:
            ver = importlib.metadata.version("usdm4")
        except Exception:
            ver = "installed"
        root_path = os.path.dirname(usdm4.__file__)
        _state["wrapper_cls"] = Wrapper
        _state["usdm4_root"] = root_path
        _state["rules_engine"] = RulesValidation4(root_path)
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
            "ruleFindings": [],
            "ruleStats": None,
        })

    if not _state["usdm4_loaded"] or _state["wrapper_cls"] is None:
        return json.dumps({
            "valid": False,
            "pythonVersion": sys.version.split()[0],
            "usdm4Version": None,
            "elapsedMs": round((time.perf_counter() - t0) * 1000, 1),
            "message": f"Failed to load usdm4 in PyScript: {_state['init_error']}",
            "errors": [{"loc": "pyscript", "type": "import_error", "msg": str(_state["init_error"])}],
            "ruleFindings": [],
            "ruleStats": None,
        })

    # 1. Official CDISC usdm4 Pydantic v2 Wrapper validation
    Wrapper = _state["wrapper_cls"]
    pydantic_ok = False
    pydantic_errors = []
    try:
        Wrapper.model_validate(payload)
        pydantic_ok = True
    except Exception as exc:
        if hasattr(exc, "errors") and callable(exc.errors):
            for e in exc.errors():
                pydantic_errors.append({
                    "loc": ".".join(str(x) for x in e.get("loc", [])),
                    "type": e.get("type", ""),
                    "msg": e.get("msg", str(e)),
                })
        else:
            pydantic_errors.append({"loc": "$", "type": type(exc).__name__, "msg": traceback.format_exc()[-400:]})

    # 2. Official CDISC usdm4 260-Rule Python Conformance Engine (RulesValidation4)
    rule_findings = []
    rule_stats = {"total": 0, "passed": 0, "failed": 0, "notImplemented": 0, "exceptions": 0}
    rules_ok = True
    try:
        engine = _state["rules_engine"]
        with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as tf:
            tf.write(json_text)
            tmp_path = tf.name
        try:
            res = engine.validate(tmp_path)
            rules_ok = bool(res.passed_or_not_implemented())
            rows = res.to_dict() if hasattr(res, "to_dict") else []
            for r in rows:
                st = str(r.get("status", ""))
                rule_stats["total"] += 1
                if st == "Success":
                    rule_stats["passed"] += 1
                elif st == "Not Implemented":
                    rule_stats["notImplemented"] += 1
                elif st == "Exception":
                    rule_stats["exceptions"] += 1
                    rule_findings.append(r)
                else:
                    rule_stats["failed"] += 1
                    rule_findings.append(r)
        finally:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)
    except Exception as exc:
        rules_ok = False
        rule_findings.append({
            "rule_id": "ENGINE",
            "status": "Exception",
            "level": "Error",
            "klass": "RulesValidation4",
            "path": "$",
            "message": f"Rule engine error: {exc}",
        })

    overall_valid = pydantic_ok and (rule_stats["failed"] == 0)
    return json.dumps({
        "valid": overall_valid,
        "pydanticValid": pydantic_ok,
        "rulesValid": rules_ok,
        "pythonVersion": sys.version.split()[0],
        "usdm4Version": _state["usdm4_version"],
        "elapsedMs": round((time.perf_counter() - t0) * 1000, 1),
        "message": (
            f"Passed official CDISC usdm4 ({_state['usdm4_version']}) Pydantic v2 + {rule_stats['passed']} DDF rules in Python {sys.version.split()[0]} (PyScript)."
            if overall_valid
            else f"Pydantic errors: {len(pydantic_errors)} · DDF rule findings: {len(rule_findings)} (out of {rule_stats['total']} evaluated)."
        ),
        "errors": pydantic_errors[:100],
        "ruleFindings": rule_findings[:150],
        "ruleStats": rule_stats,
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
      onStatus?.(`PyScript ready (Python ${pyVer}). Installing official CDISC usdm4 + 260 DDF rules...`);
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
  onStatus?.('Running official CDISC usdm4 Pydantic v2 + 260 DDF rules in Python...');
  const rawResult = await window.__pyscriptValidateUsdm(JSON.stringify(payloadObj));
  return JSON.parse(String(rawResult));
}
