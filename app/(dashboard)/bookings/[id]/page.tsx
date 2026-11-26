'use client';

import { useParams } from 'next/navigation';
import { BookingDetail } from '@/features/bookings/components/booking-detail';

export default function BookingDetailPage() {
  const params = useParams<{ id: string }>();

  return (
    <div className="mx-auto max-w-2xl p-8">
      <BookingDetail bookingId={params.id} />
    </div>
  );
}
