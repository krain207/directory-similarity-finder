import threading
import time
import sys
import os
import uvicorn
import webview

# Fix import path resolution so 'import models' works correctly inside backend
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))
from backend.main import app

def run_server():
    """Run the FastAPI server in the background."""
    # We suppress access logs to keep the console clean for the user
    uvicorn.run(app, host="127.0.0.1", port=8000, log_level="warning", access_log=False)

def on_closed():
    """Fired when the user closes the desktop window."""
    print("Application closed. Shutting down system...")
    # Because uvicorn is running as a daemon thread, 
    # exiting the main process kills the server instantly.
    sys.exit(0)

if __name__ == '__main__':
    print("Starting Background Server...")
    # 1. Start backend in a daemon thread so it dies when main thread dies
    t = threading.Thread(target=run_server, daemon=True)
    t.start()
    
    # 2. Give the server a moment to bind to the port
    time.sleep(1)
    
    print("Launching Desktop Window...")
    # 3. Create the PyWebView Window pointing to the local server
    window = webview.create_window(
        title='Directory Similarity Finder', 
        url='http://127.0.0.1:8000', 
        width=1200, 
        height=850,
        min_size=(900, 600)
    )
    
    # Hook the close event for graceful shutdown
    window.events.closed += on_closed
    
    # 4. Start the native window event loop (Blocks main thread)
    webview.start(private_mode=False)
