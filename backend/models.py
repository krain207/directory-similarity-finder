from pydantic import BaseModel
from typing import List, Dict

class ScanRequest(BaseModel):
    origin_folder: str
    target_folder: str
    recursive_target: bool

class DuplicateFileGroup(BaseModel):
    hash: str
    size: int
    files: List[str]

class SimilarFolderPair(BaseModel):
    folder_a: str
    folder_b: str
    similarity_percent: float
    common_files_count: int
    a_files_count: int
    b_files_count: int

class ScanResult(BaseModel):
    duplicate_files: List[DuplicateFileGroup]
    similar_folders: List[SimilarFolderPair]
