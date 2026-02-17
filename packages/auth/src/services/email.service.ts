import { Resend } from 'resend';
import { EmailTemplates } from '@veraldlabs/common';

/**
 * Email service for transactional emails
 *
 * Uses Resend for reliable email delivery
 */
export class EmailService {
  private resend: Resend | null = null;
  private fromEmail: string;
  private fromName: string;
  private enabled: boolean;

  constructor() {
    const apiKey = process.env.RESEND_API_KEY || process.env.SMTP_PASSWORD;

    if (apiKey && apiKey !== 'your_smtp_api_key') {
      this.resend = new Resend(apiKey);
      this.enabled = true;
    } else {
      console.warn('⚠️  Email service disabled. Set RESEND_API_KEY to enable.');
      this.enabled = false;
    }

    this.fromEmail = process.env.SMTP_FROM || 'noreply@veraldlabs.co.uk';
    this.fromName = process.env.EMAIL_FROM_NAME || 'VeraldLabs';
  }

  /**
   * Send email
   */
  async send(
    to: string | string[],
    subject: string,
    html: string,
    text?: string
  ): Promise<boolean> {
    if (!this.enabled || !this.resend) {
      console.log('[Email Service] Email disabled:', { to, subject });
      return false;
    }

    try {
      const { data, error } = await this.resend.emails.send({
        from: `${this.fromName} <${this.fromEmail}>`,
        to: Array.isArray(to) ? to : [to],
        subject,
        html,
        text: text || this.stripHtml(html),
      });

      if (error) {
        console.error('[Email Service] Failed to send email:', error);
        return false;
      }

      console.log('[Email Service] Email sent successfully:', data);
      return true;
    } catch (error) {
      console.error('[Email Service] Error sending email:', error);
      return false;
    }
  }

  /**
   * Send verification email
   */
  async sendVerificationEmail(
    email: string,
    name: string | null,
    verificationToken: string
  ): Promise<boolean> {
    const verificationUrl = `${process.env.FRONTEND_URL}/auth/verify?token=${verificationToken}`;

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .button { display: inline-block; padding: 12px 24px; background: #4F46E5; color: white; text-decoration: none; border-radius: 6px; }
            .footer { margin-top: 40px; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="container">
            <h2>Welcome to VeraldLabs!</h2>
            <p>Hi ${name || 'there'},</p>
            <p>Thanks for signing up. Please verify your email address to complete your registration.</p>
            <p><a href="${verificationUrl}" class="button">Verify Email</a></p>
            <p>Or copy and paste this link into your browser:</p>
            <p>${verificationUrl}</p>
            <p>This link will expire in 24 hours.</p>
            <div class="footer">
              <p>If you didn't create an account, you can safely ignore this email.</p>
              <p>© ${new Date().getFullYear()} VeraldLabs. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    return this.send(email, 'Verify your email address', html);
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(
    email: string,
    name: string | null,
    resetToken: string
  ): Promise<boolean> {
    const resetUrl = `${process.env.FRONTEND_URL}/auth/reset-password?token=${resetToken}`;

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .button { display: inline-block; padding: 12px 24px; background: #4F46E5; color: white; text-decoration: none; border-radius: 6px; }
            .warning { color: #DC2626; font-weight: bold; }
            .footer { margin-top: 40px; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="container">
            <h2>Password Reset Request</h2>
            <p>Hi ${name || 'there'},</p>
            <p>We received a request to reset your password. Click the button below to create a new password:</p>
            <p><a href="${resetUrl}" class="button">Reset Password</a></p>
            <p>Or copy and paste this link into your browser:</p>
            <p>${resetUrl}</p>
            <p class="warning">This link will expire in 1 hour.</p>
            <p>If you didn't request this password reset, you can safely ignore this email.</p>
            <div class="footer">
              <p>© ${new Date().getFullYear()} VeraldLabs. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    return this.send(email, 'Reset your password', html);
  }

  /**
   * Send welcome email
   */
  async sendWelcomeEmail(
    email: string,
    name: string | null
  ): Promise<boolean> {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .button { display: inline-block; padding: 12px 24px; background: #4F46E5; color: white; text-decoration: none; border-radius: 6px; }
            .footer { margin-top: 40px; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>Welcome to VeraldLabs! 🎉</h1>
            <p>Hi ${name || 'there'},</p>
            <p>You're all set! Your account has been verified and you can start using the platform.</p>
            <p><a href="${process.env.FRONTEND_URL}/dashboard" class="button">Go to Dashboard</a></p>
            <p>Here are some things you can do:</p>
            <ul>
              <li>Create your first organization</li>
              <li>Explore our AI tools and services</li>
              <li>Check out the documentation</li>
            </ul>
            <div class="footer">
              <p>If you have any questions, reply to this email. We're here to help!</p>
              <p>© ${new Date().getFullYear()} VeraldLabs. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    return this.send(email, 'Welcome to VeraldLabs!', html);
  }

  /**
   * Send member invitation email
   */
  async sendMemberInvitationEmail(
    email: string,
    organizationName: string,
    inviterName: string,
    inviteUrl: string
  ): Promise<boolean> {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .button { display: inline-block; padding: 12px 24px; background: #4F46E5; color: white; text-decoration: none; border-radius: 6px; }
            .footer { margin-top: 40px; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="container">
            <h2>You're Invited! 🎉</h2>
            <p>${inviterName} has invited you to join <strong>${organizationName}</strong> on VeraldLabs.</p>
            <p><a href="${inviteUrl}" class="button">Accept Invitation</a></p>
            <p>Or copy and paste this link into your browser:</p>
            <p>${inviteUrl}</p>
            <div class="footer">
              <p>If you don't have an account yet, you'll be able to create one when you accept the invitation.</p>
              <p>© ${new Date().getFullYear()} VeraldLabs. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    return this.send(email, `Join ${organizationName} on VeraldLabs`, html);
  }

  /**
   * Strip HTML tags (for plain text fallback)
   */
  private stripHtml(html: string): string {
    return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  }
}

export const emailService = new EmailService();
