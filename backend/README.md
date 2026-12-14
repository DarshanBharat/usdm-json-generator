# USDM 4.0 Studio — Python CDISC CORE & `usdm4` Validator Backend

This lightweight Python backend lets you validate USDM v4.0.0 JSON files locally (or connect directly to the live **USDM 4.0 Studio** GitHub Pages website) using:

1. **Official CDISC `usdm4` Pydantic validator** (`cdisc-org/usdm`)
2. **Official CDISC CORE CLI (`core`)** for full 259-rule CDISC Open Rules Engine validation (automatically detected if `core` is on your `PATH`)

## Quick Start (3 Steps)

### 1. Install `usdm4`
```bash
pip install -r requirements.txt
```

*(Optional)* To also enable the full 259-rule **CDISC CORE CLI**, download the official `core` binary for Windows/macOS/Linux from:
https://github.com/cdisc-org/cdisc-rules-engine/releases
and add it to your `PATH` (then run `core update-cache` once).

### 2. Start the Local Validator Backend
```bash
python3 server.py
```
The server starts on `http://127.0.0.1:8000` with CORS enabled.

### 3. Connect from USDM 4.0 Studio
1. Open **USDM 4.0 Studio** in your browser.
2. Go to the **Import & Inspector** tab -> **Python CDISC CORE Backend** section.
3. Click **Test Connection** and **Run Official Python CORE Check** on the active study (or any imported JSON).

## Standalone CLI Usage
You can also validate files directly from the terminal without running the HTTP server:
```bash
python3 cli_validate.py path/to/study_usdm_v4.json
python3 cli_validate.py path/to/batch_folder/
```

## Docker Usage
```bash
docker build -t usdm-core-backend .
docker run -p 8000:8000 usdm-core-backend
```
