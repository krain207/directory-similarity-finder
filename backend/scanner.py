import os
import hashlib
from collections import defaultdict
from typing import Dict, List, Set, Tuple

EXCLUDE_DIRS = {'.git', 'node_modules', '.venv', 'venv', '.idea', '__pycache__', '.DS_Store'}

def get_file_hash(filepath: str, chunk_size: int = 65536) -> str:
    hasher = hashlib.sha256()
    try:
        with open(filepath, 'rb') as f:
            while chunk := f.read(chunk_size):
                hasher.update(chunk)
        return hasher.hexdigest()
    except Exception:
        return ""

def scan_files(directory: str, recursive: bool = True, progress_cb=None) -> Tuple[Set[str], Dict[str, Set[str]], Dict[str, List[str]]]:
    """
    Returns:
    - total_hashes: Set of all file hashes in this request
    - folder_hashes: Dict wrapping folder path to its file hashes
    - hash_to_paths: Map of hash to file paths
    """
    total_hashes = set()
    folder_hashes = defaultdict(set)
    hash_to_paths = defaultdict(list)
    
    file_count = 0
    
    for root, dirs, files in os.walk(directory):
        if not recursive and root != directory:
            dirs.clear() # Stop walking
            continue
            
        dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS]
        for file in files:
            filepath = os.path.join(root, file)
            if not os.path.exists(filepath) or os.path.islink(filepath):
                continue
            
            fhash = get_file_hash(filepath)
            if fhash:
                total_hashes.add(fhash)
                folder_hashes[root].add(fhash)
                hash_to_paths[fhash].append(filepath)
                
            file_count += 1
            if file_count % 10 == 0 and progress_cb:
                progress_cb(f"Scanning files... ({file_count} processed)")
                
    return total_hashes, folder_hashes, hash_to_paths

def compare_folders(origin: str, target: str, target_recursive: bool, progress_cb=None) -> Tuple[Dict[str, List[str]], List[Dict]]:
    # 1. Scan Origin (only files directly in the origin folder, no subdirectories)
    if progress_cb: progress_cb("Scanning Base Folder...")
    origin_hashes, _, origin_map = scan_files(origin, recursive=False, progress_cb=progress_cb)
    
    # 2. Scan Target 
    if progress_cb: progress_cb("Scanning Target Folder...")
    _, target_folders, target_map = scan_files(target, recursive=target_recursive, progress_cb=progress_cb)
    
    # 3. Build Duplicates Map
    combined_hash_map = defaultdict(list)
    for h, paths in origin_map.items():
        combined_hash_map[h].extend(paths)
    for h, paths in target_map.items():
        for p in paths:
            if p not in combined_hash_map[h]:
                combined_hash_map[h].append(p)
                
    duplicate_files = {k: v for k, v in combined_hash_map.items() if len(v) > 1}
    
    # 4. Calculate similarities
    results = []
    
    for subfolder_b, set_b in target_folders.items():
        if len(set_b) == 0:
            continue
            
        # OS-Agnostic check: uses filesystem inodes/IDs to check if they are the exact same folder
        try:
            if os.path.samefile(origin, subfolder_b):
                continue
        except OSError:
            # Fallback path string comparison if samefile fails
            if os.path.abspath(subfolder_b).lower() == os.path.abspath(origin).lower():
                continue
            
        intersection = len(origin_hashes.intersection(set_b))
        max_size = max(len(origin_hashes), len(set_b))
        
        if max_size == 0:
            continue
            
        containment_percent = (intersection / max_size) * 100
        
        results.append({
            "folder_a": origin,
            "folder_b": subfolder_b,
            "similarity_percent": round(containment_percent, 2),
            "common_files_count": intersection,
            "a_files_count": len(origin_hashes),
            "b_files_count": len(set_b)
        })
            
    results.sort(key=lambda x: x['similarity_percent'], reverse=True)
    return duplicate_files, results
