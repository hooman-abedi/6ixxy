import { Injectable } from '@nestjs/common';
import * as FormData from 'form-data';
import Mailgun from 'mailgun.js';

@Injectable()
export class EmailService {
  private mg = new Mailgun(FormData).client({
    username: 'api',
    key: process.env.MAILGUN_API_KEY!,
  });

  async sendInviteEmail(to: string, name: string, tempPassword: string) {
    await this.mg.messages.create(process.env.MAILGUN_DOMAIN!, {
      from: `6ixxy <no-reply@${process.env.MAILGUN_DOMAIN}>`,
      to: [to],
      subject: 'Welcome to 6ixxy - your account is ready',
      text: `Hi ${name},\n\nYour 6ixxy account has been created. Log in with:\n\nEmail: ${to}\nTemporary password: ${tempPassword}\n\nPlease change your password after logging in.\n\n- 6ixxy`,
    });
  }
}