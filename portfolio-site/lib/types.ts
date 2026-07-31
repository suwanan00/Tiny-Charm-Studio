export type Profile = {
  id: string;
  first_name: string;
  last_name: string;
  role: "admin" | "user";
  can_shop: boolean;
  can_notes: boolean;
  can_finance: boolean;
  can_reviews: boolean;
  created_at: string;
};

export type GuestbookEntry = {
  id: number;
  created_at: string;
  name: string;
  message: string;
};

export type Project = {
  id: string;
  user_id: string;
  title: string;
  icon: string;
  deadline: string | null;
  created_at: string;
  updated_at: string;
};

export type Subtask = {
  id: string;
  project_id: string;
  title: string;
  is_done: boolean;
  sort_order: number;
  created_at: string;
};

export type DailyNote = {
  id: string;
  user_id: string;
  note_date: string;
  content: string;
  created_at: string;
  updated_at: string;
};

export type Transaction = {
  id: string;
  user_id: string;
  month: string; // YYYY-MM-DD, always day 01
  type: "income" | "expense";
  title: string;
  amount: number;
  is_paid: boolean;
  created_at: string;
};

export type Debt = {
  id: string;
  user_id: string;
  title: string;
  total_amount: number;
  created_at: string;
};

export type DebtPayment = {
  id: string;
  debt_id: string;
  month: string; // YYYY-MM-DD, always day 01
  amount: number;
  created_at: string;
};
