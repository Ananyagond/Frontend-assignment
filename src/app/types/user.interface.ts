export interface User {
  id: string;
  name: string;
  email: string;
  role: 'member' | 'admin';
}

export interface ValidationErrors {
  name?: string;
  email?: string;
}

export interface TableState {
  allUsers: User[];
  filteredUsers: User[];
  pageUsers: User[];
  currentPage: number;
  totalPages: number;
  pageSize: number;
  searchQuery: string;
  selectedIds: Set<string>;
  editingId: string | null;
  editDraft: User | null;
  editErrors: ValidationErrors;
  loading: boolean;
  error: string | null;
}