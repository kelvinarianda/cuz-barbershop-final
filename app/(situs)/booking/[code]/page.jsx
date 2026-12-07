import StatusBooking from '@/components/jadwal/StatusBooking';

export const metadata = { title: 'Status Booking | Cuz', robots: { index: false } };

export default async function Page(props) {
    // Tangkap params dengan benar
    const params = await props.params;
    const code = params.code;
    
    return <StatusBooking key={code} code={decodeURIComponent(code)} />;
}