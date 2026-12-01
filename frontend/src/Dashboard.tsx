import { type FormEvent, useEffect, useState } from 'react';
import { api, ApiError, type HistoryItem, type PageResponse } from './api';

const money = new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
});
const PAGE_SIZE = 5;

const errorText = (e: unknown) =>
    e instanceof ApiError ? e.message : 'Lỗi mạng. Bạn có thể bấm gửi lại.';

function TopUpForm({ onDone }: { onDone: () => void }) {
    const [amount, setAmount] = useState('');
    const formatted = amount.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function submit(e: FormEvent) {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await api.topUp(Number(amount));
            setAmount('');
            onDone();
        } catch (err) {
            setError(errorText(err));
        } finally {
            setLoading(false);
        }
    }

    return (
        <form className="card" onSubmit={submit}>
            <h3>Nạp tiền (giả lập)</h3>
            <div className="row">
                <div className="money-field">
                    <input type="text" inputMode="numeric" placeholder="Số tiền" value={formatted}
                           onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))} required />
                    <span className="unit">VND</span>
                </div>
                <button disabled={loading}>Nạp</button>
            </div>
            {error && <p className="error">{error}</p>}
        </form>
    );
}

function TransferForm({ onDone }: { onDone: () => void }) {
    const [toEmail, setToEmail] = useState('');
    const [amount, setAmount] = useState('');
    const formatted = amount.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
    const [key, setKey] = useState(() => crypto.randomUUID());
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

    async function submit(e: FormEvent) {
        e.preventDefault();
        setMessage(null);
        setLoading(true);
        try {
            const res = await api.transfer(toEmail, Number(amount), key);
            setMessage({
                ok: true,
                text: res.replayed ? 'Giao dịch này đã được xử lý trước đó.' : 'Chuyển tiền thành công.',
            });
            setKey(crypto.randomUUID());
            setAmount('');
            onDone();
        } catch (err) {
            setMessage({ ok: false, text: errorText(err) });
        } finally {
            setLoading(false);
        }
    }

    return (
        <form className="card" onSubmit={submit}>
            <h3>Chuyển tiền</h3>
            <div className="row">
                <input type="email" placeholder="Email người nhận" value={toEmail}
                       onChange={(e) => setToEmail(e.target.value)} required />
                <div className="money-field">
                    <input type="text" inputMode="numeric" placeholder="Số tiền" value={formatted}
                           onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))} required />
                    <span className="unit">VND</span>
                </div>
                <button disabled={loading}>Chuyển</button>
            </div>
            {message && <p className={message.ok ? 'ok' : 'error'}>{message.text}</p>}
        </form>
    );
}

function History({
                     data, page, onPage,
                 }: {
    data: PageResponse<HistoryItem> | null;
    page: number;
    onPage: (p: number) => void;
}) {
    if (!data) return <div className="card">Đang tải lịch sử...</div>;
    return (
        <div className="card">
            <h3>Lịch sử giao dịch ({data.totalElements})</h3>
            {data.items.length === 0 ? (
                <p>Chưa có giao dịch.</p>
            ) : (
                <table>
                    <thead>
                    <tr><th>Thời gian</th><th>Đối tác</th><th>Số tiền</th></tr>
                    </thead>
                    <tbody>
                    {data.items.map((t) => (
                        <tr key={t.id}>
                            <td>{new Date(t.createdAt).toLocaleString('vi-VN')}</td>
                            <td>{t.direction === 'OUT' ? 'Gửi tới' : 'Nhận từ'} {t.counterpartyEmail}</td>
                            <td className={t.direction === 'IN' ? 'in' : 'out'}>
                                {t.direction === 'IN' ? '+' : '-'}{money.format(t.amount)}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            )}
            <div className="row" style={{ marginTop: 12 }}>
                <button disabled={page === 0} onClick={() => onPage(page - 1)}>Trước</button>
                <span>Trang {data.totalPages === 0 ? 0 : page + 1} / {data.totalPages}</span>
                <button disabled={page + 1 >= data.totalPages} onClick={() => onPage(page + 1)}>Sau</button>
            </div>
        </div>
    );
}

export default function Dashboard({ onLogout }: { onLogout: () => void }) {
    const [email, setEmail] = useState('');
    const [balance, setBalance] = useState<number | null>(null);
    const [history, setHistory] = useState<PageResponse<HistoryItem> | null>(null);
    const [page, setPage] = useState(0);
    const [version, setVersion] = useState(0);
    const [error, setError] = useState('');

    useEffect(() => {
        api.me().then((m) => setEmail(m.email)).catch(() => {});
    }, []);

    useEffect(() => {
        api.wallet().then((w) => setBalance(w.balance)).catch((e) => setError(errorText(e)));
    }, [version]);

    useEffect(() => {
        api.history(page, PAGE_SIZE).then(setHistory).catch((e) => setError(errorText(e)));
    }, [page, version]);

    function refresh() {
        setPage(0);
        setVersion((v) => v + 1);
    }

    return (
        <>
            <div className="card row" style={{ justifyContent: 'space-between' }}>
                <span>{email}</span>
                <button onClick={onLogout}>Đăng xuất</button>
            </div>
            <div className="card">
                <div>Số dư</div>
                <div className="balance">{balance === null ? '...' : money.format(balance)}</div>
                {error && <p className="error">{error}</p>}
            </div>
            <TopUpForm onDone={refresh} />
            <TransferForm onDone={refresh} />
            <History data={history} page={page} onPage={setPage} />
        </>
    );
}