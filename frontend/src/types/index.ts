export interface ScanResult {
  duplicate_files: DuplicateFile[];
  similar_folders: SimilarFolder[];
}

export interface DuplicateFile {
  hash: string;
  size: number;
  files: string[];
}

export interface SimilarFolder {
  folder_a: string;
  folder_b: string;
  similarity_percent: number;
  common_files_count: number;
  a_files_count: number;
  b_files_count: number;
}

export interface ProgressData {
  progress: number;
  status: string;
}
