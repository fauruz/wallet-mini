const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

export type Wallet = { id: number; balance: number };
export type TransferResponse = {
    id: number;
    amount: number;
    balanceAfter: number;
    replayed: boolean;
};
export type HistoryItem = {
    id: number;
    direction: 'IN' | 'OUT';
    amount: number;
    counterpartyEmail: string;
    createdAt: string;
};
export type PageResponse<T> = {
    items: T[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
};

export class ApiError extends Error {
    status: number;
    constructor(status: number, message: string) {
        super(message);
        this.status = status;
    }
}

let token: string | null = localStorage.getItem('token');

export const getToken = () => token;

export function setToken(value: string | null) {
    token = value;
    if (value) localStorage.setItem('token', value);
    else localStorage.removeItem('token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const headers = new Headers(options.headers);
    headers.set('Content-Type', 'application/json');
    if (token) headers.set('Authorization', `Bearer ${token}`);

    const res = await fetch(`${API_URL}${path}`, { ...options, headers });

    if (!res.ok) {
        if (res.status === 401 && token) {
            setToken(null);
            window.dispatchEvent(new Event('auth:expired'));
        }
        let message = `Lỗi ${res.status}`;
        try {
            const data = await res.json();
            if (data.message) message = data.message;
        } catch {
        }
        throw new ApiError(res.status, message);
    }
    return res.json() as Promise<T>;
}

export const api = {
    register: (email: string, password: string) =>
        request<{ id: number; email: string }>('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        }),
    login: (email: string, password: string) =>
        request<{ accessToken: string }>('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        }),
    me: () => request<{ id: number; email: string }>('/api/me'),
    wallet: () => request<Wallet>('/api/wallet'),
    topUp: (amount: number) =>
        request<Wallet>('/api/wallet/top-up', {
            method: 'POST',
            body: JSON.stringify({ amount }),
        }),
    transfer: (toEmail: string, amount: number, idempotencyKey: string) =>
        request<TransferResponse>('/api/transfers', {
            method: 'POST',
            headers: { 'Idempotency-Key': idempotencyKey },
            body: JSON.stringify({ toEmail, amount }),
        }),
    history: (page: number, size: number) =>
        request<PageResponse<HistoryItem>>(`/api/transfers?page=${page}&size=${size}`),
};