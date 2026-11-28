export interface AvailabilitySlot {
  start: Date;
  end: Date;
  available: boolean;
  bookingId?: string;
}

export function getAvailability(
  from: Date,
  to: Date,
  bookings: Array<{ id: string; startAt: Date; endAt: Date }>,
): { free: AvailabilitySlot[]; booked: AvailabilitySlot[] } {
  const free: AvailabilitySlot[] = [];
  const booked: AvailabilitySlot[] = [];

  for (const booking of bookings) {
    if (booking.endAt < from || booking.startAt > to) continue;
    booked.push({
      start: booking.startAt,
      end: booking.endAt,
      available: false,
      bookingId: booking.id,
    });
  }

  if (booked.length === 0) {
    free.push({ start: from, end: to, available: true });
  }

  return { free, booked };
}
