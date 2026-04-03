from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.responses import StreamingResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import asyncio
import os
import json
from models import ScanRequest, ScanResult
from scanner import compare_folders

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SCAN_STATUS = {
    "is_running": False,
    "progress": 0,
    "status": "idle",
    "result": None
}

@app.get("/api/browse")
def browse_folder():
    """Invokes the OS native folder picker using PyWebView (or Tkinter as fallback)"""
    try:
        import webview
        if len(webview.windows) > 0:
            result = webview.windows[0].create_file_dialog(webview.FOLDER_DIALOG)
            return {"path": result[0] if result else ""}
    except Exception:
        pass
        
    try:
        import tkinter as tk
        from tkinter import filedialog
        root = tk.Tk()
        root.withdraw()
        root.attributes('-topmost', True)
        folder_path = filedialog.askdirectory(title="Select Folder to Scan")
        root.destroy()
        return {"path": folder_path}
    except Exception as e:
        return {"path": "", "error": str(e)}

async def run_scan_task(origin_folder: str, target_folder: str, recursive_target: bool):
    SCAN_STATUS["is_running"] = True
    SCAN_STATUS["progress"] = 10
    SCAN_STATUS["status"] = "scanning_origin_and_target"
    
    await asyncio.sleep(0.5)
    
    def update_progress(msg: str):
        SCAN_STATUS["status"] = msg
    
    try:
        # Run synchronous heavy IO in a threadpool so SSE stream doesn't get blocked
        result = await asyncio.to_thread(
            compare_folders, 
            origin_folder, 
            target_folder, 
            recursive_target, 
            update_progress
        )
        dup_files, similar_folders = result
        
        SCAN_STATUS["progress"] = 70
        SCAN_STATUS["status"] = "calculating_similarities"
        await asyncio.sleep(0.5)
        
        SCAN_STATUS["progress"] = 100
        SCAN_STATUS["status"] = "done"
        
        # Format results
        fmt_dups = [
            {"hash": k, "size": os.path.getsize(v[0]) if os.path.exists(v[0]) else 0, "files": v}
            for k, v in dup_files.items()
        ]
        
        SCAN_STATUS["result"] = {
            "duplicate_files": fmt_dups,
            "similar_folders": similar_folders
        }
        
    except Exception as e:
        SCAN_STATUS["status"] = f"error: {str(e)}"
    finally:
        SCAN_STATUS["is_running"] = False

@app.post("/api/scan")
async def start_scan(request: ScanRequest, background_tasks: BackgroundTasks):
    if not os.path.isdir(request.origin_folder) or not os.path.isdir(request.target_folder):
        raise HTTPException(status_code=400, detail="Invalid directory path(s)")
        
    if SCAN_STATUS["is_running"]:
        return {"message": "Scan already in progress"}
        
    SCAN_STATUS["result"] = None
    background_tasks.add_task(run_scan_task, request.origin_folder, request.target_folder, request.recursive_target)
    return {"message": "Scan started"}

@app.get("/api/progress")
async def get_progress():
    async def event_generator():
        while True:
            data = {
                "progress": SCAN_STATUS["progress"],
                "status": SCAN_STATUS["status"]
            }
            yield f"data: {json.dumps(data)}\n\n"
            if not SCAN_STATUS["is_running"]:
                break
            await asyncio.sleep(0.5)
    
    return StreamingResponse(event_generator(), media_type="text/event-stream")

@app.get("/api/results")
def get_results():
    if SCAN_STATUS["is_running"]:
        raise HTTPException(status_code=400, detail="Scan is still running")
    return SCAN_STATUS["result"]

# Mount static frontend build at root
dist_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "../frontend/dist"))
if os.path.isdir(dist_path):
    app.mount("/", StaticFiles(directory=dist_path, html=True), name="static")
else:
    print(f"Warning: Build directory {dist_path} not found. Ensure 'npm run build' is completed.")
