import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { BankAccount, CreateBankAccountDto, UpdateBankAccountDto } from '../models';

@Service()
export class BankAccountsService {
  readonly #http = inject(HttpClient);
  readonly #baseUrl = 'http://localhost:5000/v1/admin/bank-accounts';

  async findAll(): Promise<BankAccount[]> {
    return firstValueFrom(this.#http.get<BankAccount[]>(this.#baseUrl));
  }

  async create(dto: CreateBankAccountDto): Promise<BankAccount> {
    return firstValueFrom(this.#http.post<BankAccount>(this.#baseUrl, dto));
  }

  async update(id: string, dto: UpdateBankAccountDto): Promise<BankAccount> {
    return firstValueFrom(this.#http.patch<BankAccount>(`${this.#baseUrl}/${id}`, dto));
  }

  async remove(id: string): Promise<void> {
    await firstValueFrom(this.#http.delete(`${this.#baseUrl}/${id}`));
  }
}
