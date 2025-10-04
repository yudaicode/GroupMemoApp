export interface Member {
  id: string;
  name: string;
}

export interface Payment {
  id: string;
  category: string;
  memberId: string;
  amount: number;
  isPaid: boolean;
}

export interface Event {
  id: string;
  name: string;
  members: Member[];
  payments: Payment[];
  createdAt: number;
}
