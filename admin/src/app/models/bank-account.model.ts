export interface BankAccount {
  id: string;
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  active: boolean;
  createdAt: string;
}

export interface CreateBankAccountDto {
  bankName: string;
  accountHolder: string;
  accountNumber: string;
}

export interface UpdateBankAccountDto {
  bankName?: string;
  accountHolder?: string;
  accountNumber?: string;
  active?: boolean;
}
