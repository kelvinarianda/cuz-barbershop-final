'use client';

import { bukaBooking } from '@/lib/booking';

export default function TombolBooking({ children = 'Booking Sekarang', className = 'btn', detail }) {
    return <button type="button" aria-haspopup="dialog" onClick={() => bukaBooking(detail)} className={className}>{children}</button>;
}
