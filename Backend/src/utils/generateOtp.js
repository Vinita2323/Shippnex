import crypto from 'crypto';
import { isMockSmsMode, getMockOtp } from '../services/smsIndiaHubService.js';

/**
 * Generates a 6-digit numeric OTP with 10-minute expiry.
 * Random (cryptographically secure) normally; fixed mock OTP while SMS is in mock mode.
 * @returns {{ otp: string, otpExpiry: Date }}
 */
export const generateOtp = () => {
  // Generate cryptographically secure 6-digit numeric string (100000 - 999999)
  const otp = isMockSmsMode() ? getMockOtp() : crypto.randomInt(100000, 1000000).toString();
  // Valid for 10 minutes
  const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
  return { otp, otpExpiry };
};

export default generateOtp;
