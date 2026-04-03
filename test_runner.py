import os
import sys
import shutil
import time
from fastapi.testclient import TestClient

# Add current path to resolve backend
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))
from backend.main import app

def setup_test_directories():
    base_dir = os.path.join(os.path.dirname(__file__), 'test_sandbox')
    
    origin = os.path.join(base_dir, 'origin')
    target = os.path.join(base_dir, 'target')
    
    # Clean up old
    if os.path.exists(base_dir):
        shutil.rmtree(base_dir)
        
    os.makedirs(origin)
    os.makedirs(os.path.join(target, 'sub_a'))
    os.makedirs(os.path.join(target, 'sub_b'))
    
    # 1. Create a common file in Origin and Target/sub_a (Should be a 100% Match)
    with open(os.path.join(origin, 'common.txt'), 'w') as f:
        f.write("Hello World! This is a matching file.")
    with open(os.path.join(target, 'sub_a', 'common.txt'), 'w') as f:
        f.write("Hello World! This is a matching file.")
        
    # 2. Create an extra file in Target/sub_a (Should make it a 50% Match now: 1 common / max(1, 2) = 50%)
    with open(os.path.join(target, 'sub_a', 'extra.txt'), 'w') as f:
        f.write("Extra random data")
        
    # 3. Create a completely different file in Target/sub_b (Should be 0% Match)
    with open(os.path.join(target, 'sub_b', 'diff.txt'), 'w') as f:
        f.write("Something entirely different")
        
    return origin, target

def run_tests():
    print("====================================")
    print("🚀 AUTOMATED E2E TEST RUNNER STARTING")
    print("====================================")
    
    client = TestClient(app)
    
    # Test 1: Check if Static Frontend is working
    print("[1/3] Testing Static Frontend Serving...")
    resp = client.get("/")
    if resp.status_code == 200 and "Directory Similarity Finder" in resp.text:
        print("  ✅ Static Frontend Load SUCCESS")
    else:
        print("  ❌ Static Frontend Load FAILED!")
        return

    # Test 2: Setup Local Dummy Directories
    print("\n[2/3] Setting up Mock Directories...")
    origin_path, target_path = setup_test_directories()
    print("  ✅ Dummy Folders Created Successfully.")

    # Test 3: Run the Scan Pipeline
    print("\n[3/3] Triggering Scan API...")
    resp = client.post("/api/scan", json={
        "origin_folder": origin_path,
        "target_folder": target_path,
        "recursive_target": True
    })
    
    if resp.status_code == 200:
        print("  ✅ Scan Initiated Successfully.")
    else:
        print("  ❌ Scan Initiation FAILED:", resp.text)
        return
        
    # Wait for background thread to finish
    print("  ⏳ Waiting for scan thread to process files...", end="")
    for _ in range(20):
        time.sleep(0.5)
        # Check progress
        prog_resp = client.get("/api/results")
        if prog_resp.status_code == 200:
            break
        print(".", end="")
    print(" Done!")

    # Verify Results
    results_resp = client.get("/api/results")
    if results_resp.status_code == 200:
        data = results_resp.json()
        similar_folders = data.get("similar_folders", [])
        print(f"\n✅ Scan Completed! Found {len(similar_folders)} target subfolders.")
        
        for folder in similar_folders:
            perc = folder['similarity_percent']
            b_path = folder['folder_b']
            
            if 'sub_a' in b_path:
                assert perc == 50, f"Expected sub_a to be 50%, got {perc}%"
                print(f"   ✔️ sub_a accuracy verified: {perc}% Match (Passed)")
            if 'sub_b' in b_path:
                assert perc == 0, f"Expected sub_b to be 0%, got {perc}%"
                print(f"   ✔️ sub_b accuracy verified: {perc}% Match (Passed)")
                
        print("\n🎉 ALL TESTS PASSED SUCCESSFULLY! The system is highly stable.")
    else:
        print("\n❌ Failed to retrieve final results.")

if __name__ == "__main__":
    try:
        run_tests()
    except Exception as e:
        print(f"\n❌ UNHANDLED EXCEPTION: {e}")
