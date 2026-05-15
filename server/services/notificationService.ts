
export class NotificationService {
  static async sendTicketConfirmation(ticket: any) {
    console.log(`[NOTIFICATION] Confirmation envoyée à ${ticket.passengerPhone} pour le ticket ${ticket.ticketCode}`);
    return true;
  }

  static async sendBoardingAlert(ticket: any) {
    console.log(`[NOTIFICATION] Alerte embarquement envoyée à ${ticket.passengerPhone}`);
    return true;
  }
}
