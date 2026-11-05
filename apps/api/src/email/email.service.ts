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

  async sendVerificationEmail(to: string, name: string, token: string) {
    const websiteUrl = process.env.WEBSITE_URL ?? 'http://localhost:3001';
    const verifyUrl = `${websiteUrl}/verify-email?token=${token}`;

    await this.mg.messages.create(process.env.MAILGUN_DOMAIN!, {
      from: `6ixxy <no-reply@${process.env.MAILGUN_DOMAIN}>`,
      to: [to],
      subject: 'Verify your email for 6ixxy',
      text: `Hi ${name},\n\nThanks for signing up for 6ixxy! Please verify your email by clicking the link below:\n\n${verifyUrl}\n\nThis link expires in 24 hours. If you didn't create this account, you can ignore this email.\n\n- 6ixxy`,
    });
  }
}