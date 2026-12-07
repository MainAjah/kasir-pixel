import { Head, usePage } from '@inertiajs/react';
import { useCallback, useState } from 'react';
import DashboardController from '@/actions/App/Http/Controllers/Api/DashboardController';
import {
    hasChanges,
    mergeLiveSales,
} from '@/components/hd2d/beranda/feed-logic';
import type {
    BerandaData,
    FeedPayload,
    LiveSale,
    TodayNumbers,
} from '@/components/hd2d/beranda/feed-logic';
import LowStockPanel from '@/components/hd2d/beranda/low-stock-panel';
import PostCard from '@/components/hd2d/beranda/post-card';
import PostDialogView from '@/components/hd2d/beranda/post-dialog';
import { POST_ORDER, POSTS } from '@/components/hd2d/beranda/posts';
import RecentSalesPanel from '@/components/hd2d/beranda/recent-sales-panel';
import BerandaScene from '@/components/hd2d/beranda/scene';
import TodayPanel from '@/components/hd2d/beranda/today-panel';
import { useBerandaFeed } from '@/components/hd2d/beranda/use-beranda-feed';
import { usePostDialog } from '@/components/hd2d/beranda/use-post-dialog';
import { HdApiError, HdApiLoading } from '@/components/hd2d/halaman/api-status';
import { useApi } from '@/hooks/use-api';
import { hdPageLayout } from '@/layouts/hd2d/page-layout';
import { dashboard } from '@/routes';
import '../../css/hd2d-beranda.css';

const sameToday = (a: TodayNumbers, b: TodayNumbers) =>
    a.sales_total === b.sales_total &&
    a.sales_count === b.sales_count &&
    a.low_stock === b.low_stock;

/**
 * Beranda (Tahap B6): adegan HD-2D di belakang, panel HD-2D di depan. Data
 * dan hak tetap: kartu "Hari Ini" dari `GET /api/v1/beranda`, polling tiap
 * 5 detik ke `/beranda/peristiwa`, dan pos dibuka lewat `/beranda/pos/{pos}`
 * (Gate `open-post`). Halaman ini hanya membaca, kecuali tombol "Simulasi
 * pesanan" khusus admin (pindahan dari diorama lab).
 */
export default function Dashboard() {
    const { data, error, reload } = useApi<{ data: BerandaData }>(
        DashboardController.index.url(),
    );

    return (
        <>
            <Head title="Beranda" />
            <BerandaScene />

            {data ? (
                <BerandaPanels {...data.data} />
            ) : (
                <div className="hd-beranda__status">
                    {error ? (
                        <HdApiError error={error} onRetry={reload} />
                    ) : (
                        <HdApiLoading label="Membuka toko" />
                    )}
                </div>
            )}
        </>
    );
}

function BerandaPanels({ today: initialToday, cursor }: BerandaData) {
    const roles = usePage().props.auth.roles;
    const isAdmin = roles.includes('admin');
    // Kasir dan admin: hak sama dengan Riwayat transaksi dan Daftar Barang.
    const canSell = isAdmin || roles.includes('kasir');

    const [today, setToday] = useState(initialToday);
    const [live, setLive] = useState<LiveSale[]>([]);
    const [changes, setChanges] = useState(0);
    const posts = usePostDialog();

    const onData = useCallback((payload: FeedPayload) => {
        setToday((t) => (sameToday(t, payload.today) ? t : payload.today));

        if (hasChanges(payload)) {
            setLive((l) => mergeLiveSales(l, payload));
            setChanges((c) => c + 1);
        }
    }, []);

    useBerandaFeed(cursor, onData);

    return (
        <div className="hd-beranda">
            <TodayPanel today={today} />

            <div className="hd-beranda__pos">
                {POST_ORDER.map((key) => (
                    <PostCard
                        key={key}
                        post={POSTS[key]}
                        busy={posts.busy === key}
                        notice={
                            posts.notice?.key === key
                                ? posts.notice.message
                                : null
                        }
                        onOpen={() => void posts.open(key)}
                    />
                ))}
            </div>

            <RecentSalesPanel
                canSell={canSell}
                isAdmin={isAdmin}
                live={live}
                changes={changes}
            />

            {canSell && <LowStockPanel lowCount={today.low_stock} />}

            <PostDialogView dialog={posts.dialog} onClose={posts.close} />
        </div>
    );
}

Dashboard.layout = hdPageLayout(
    [{ title: 'Beranda', href: dashboard() }],
    'adegan',
);
