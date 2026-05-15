
export enum TicketStatus {
    PENDING = 'pending',
    CONFIRMED = 'confirmed',
    BOARDED = 'boarded',
    COMPLETED = 'completed',
    CANCELLED = 'cancelled',
    EXPIRED = 'expired'
}

export enum PaymentStatus {
    PENDING = 'pending',
    COMPLETED = 'completed',
    FAILED = 'failed',
    REFUNDED = 'refunded'
}

const TICKET_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
    [TicketStatus.PENDING]: [TicketStatus.CONFIRMED, TicketStatus.CANCELLED, TicketStatus.EXPIRED],
    [TicketStatus.CONFIRMED]: [TicketStatus.BOARDED, TicketStatus.CANCELLED],
    [TicketStatus.BOARDED]: [TicketStatus.COMPLETED, TicketStatus.CANCELLED],
    [TicketStatus.COMPLETED]: [],
    [TicketStatus.EXPIRED]: [],
    [TicketStatus.CANCELLED]: []
};

export function canTransitionTo(current: TicketStatus, next: TicketStatus): boolean {
    return TICKET_TRANSITIONS[current]?.includes(next) ?? false;
}
