import crypto from "crypto";

import nodemailer from "nodemailer";

import "dotenv/config";

export function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000);
}
export function getOTPExpiry(minutes: number = 5) {
    return new Date(Date.now() + minutes * 60 * 1000);
}

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

export async function sendEmail(to: string, subject: string, text: string) {
    await transporter.sendMail({
        from: `AutoFix <${process.env.SMTP_USER}>`,
        to,
        subject,
        text,
    })
}