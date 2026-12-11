export interface CurrentUser {
  id: string;
  email: string;
  name: string;
  role: string;
  phone: string | null;
  address: string | null;
}
