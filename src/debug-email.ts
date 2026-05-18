import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();
 
const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, EMAIL_FROM } = process.env;
 
console.log('\n═══ ENV VALUES ════════════════════════════════');
console.log('SMTP_HOST :', SMTP_HOST);
console.log('SMTP_PORT :', SMTP_PORT);
console.log('SMTP_USER :', SMTP_USER);
console.log('SMTP_PASS :', SMTP_PASS
  ? `✓ SET — ${SMTP_PASS.length} chars — "${SMTP_PASS.slice(0,4)}..."`
  : '✗ NOT SET or empty');
console.log('EMAIL_FROM:', EMAIL_FROM);
console.log('═══════════════════════════════════════════════\n');
 
async function main() {
  const port = Number(SMTP_PORT) || 587;
 
  const t = nodemailer.createTransport({
    host:   SMTP_HOST,
    port,
    secure: port === 465,
    auth:   { user: SMTP_USER, pass: SMTP_PASS },
    logger: true,   // prints SMTP conversation to console
    debug:  true,   // extra debug output
  });
 
  console.log('Step 1 — Verifying SMTP connection...');
  try {
    await t.verify();
    console.log('✓ SMTP connection verified\n');
  } catch (err: any) {
    console.error('✗ SMTP verify failed:', err.message, '\n');
    console.error('Most likely causes:');
    console.error('  1. SMTP_PASS is wrong — for Gmail you need a 16-char App Password');
    console.error('     Get one at: https://myaccount.google.com/apppasswords');
    console.error('     (2-Step Verification must be ON first)');
    console.error('  2. SMTP_USER does not match the account you generated the App Password for');
    console.error('  3. You pasted the App Password WITH spaces — remove them\n');
    process.exit(1);
  }
 
  console.log(`Step 2 — Sending test email to ${SMTP_USER}...`);
  try {
    const info = await t.sendMail({
      from:    EMAIL_FROM ?? SMTP_USER,
      to:      SMTP_USER!,
      subject: 'HyveFaculty SMTP Test ✓',
      html:    '<h2 style="color:#4f46e5">It works!</h2><p>Your email setup is correct.</p>',
    });
    console.log('✓ Email sent! messageId:', info.messageId);
    console.log('✓ Check your inbox at', SMTP_USER);
  } catch (err: any) {
    console.error('✗ Send failed:', err.message);
    process.exit(1);
  }
}
 
main();