const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const { google } = require("googleapis");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// GOOGLE SHEETS SETUP

const credentials = JSON.parse(Buffer.from(process.env.GOOGLE_CREDENTIALS, 'base64').toString('utf8'));

const auth = new google.auth.GoogleAuth({
  credentials: credentials,
  scopes: ["https://www.googleapis.com/auth/spreadsheets"],
});

//  Replace with your actual Google Sheet ID

const SHEET_ID = "1eN6rJxyNw96lBI96uQTYKBeRELImfOtdsHHXRXUXf18";
const SHEET_NAME = "Sheet1"; // Change if your sheet tab name is different

// NODEMAILER / GMAIL SETUP
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "salmn0226@gmail.com",
    pass: process.env.GMAIL_PASS,
  },
});

// CONTACT FORM API ROUTE
app.post("/api/contact", async (req, res) => {
  const { name, email, phone, reason, message } = req.body;

  // Basic Validation
  if (!name || !email || !reason || !message) {
    return res.status(400).json({ error: "Please fill all required fields." });
  }

  try {

    // ── 1. Save to Google Sheets ─────────────────
    const client = await auth.getClient();
    const sheets = google.sheets({ version: "v4", auth: client });

    await sheets.spreadsheets.values.append({
      spreadsheetId: SHEET_ID,
      range: `${SHEET_NAME}!A:F`,
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [
          [
            new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
            name,
            email,
            phone,
            reason,
            message,
          ],
        ],
      },
    });

    console.log(` Data saved to Google Sheet for: ${name}`);

    // ── 2. Send Acknowledgment Email to User ─────
    await transporter.sendMail({
      from: '"GenLab Team" <salmn0226@gmail.com>',
      to: email,
      subject: "Thank You for Contacting GenLab! ",
      html: `
        <div style="
          font-family: Arial, sans-serif;
          max-width: 600px;
          margin: auto;
          padding: 30px;
          border: 1px solid #e0e0e0;
          border-radius: 10px;
          background-color: #ffffff;
        ">
          <h2 style="color: #333333;">Hello, ${name}! </h2>

          <p style="font-size: 16px; color: #555555; line-height: 1.6;">
            Thank you for reaching out to <strong>GenLab</strong>. 
            We have successfully received your message and our team 
            will get back to you shortly.
          </p>

          <hr style="border: none; border-top: 1px solid #eeeeee; margin: 20px 0;" />

          <h3 style="color: #444444;">📋 Your Submission Details:</h3>

          <table style="width: 100%; font-size: 15px; color: #555555; border-collapse: collapse;">
            <tr style="border-bottom: 1px solid #f0f0f0;">
              <td style="padding: 8px 0; font-weight: bold; width: 30%;">Name</td>
              <td style="padding: 8px 0;">${name}</td>
            </tr>
            <tr style="border-bottom: 1px solid #f0f0f0;">
              <td style="padding: 8px 0; font-weight: bold;">Email</td>
              <td style="padding: 8px 0;">${email}</td>
            </tr>
            <tr style="border-bottom: 1px solid #f0f0f0;">
              <td style="padding: 8px 0; font-weight: bold;">Phone</td>
              <td style="padding: 8px 0;">${phone}</td>
            </tr>
            <tr style="border-bottom: 1px solid #f0f0f0;">
              <td style="padding: 8px 0; font-weight: bold;">Reason</td>
              <td style="padding: 8px 0;">${reason}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold;">Message</td>
              <td style="padding: 8px 0;">${message}</td>
            </tr>
          </table>

          <hr style="border: none; border-top: 1px solid #eeeeee; margin: 20px 0;" />

          <p style="font-size: 14px; color: #999999;">
            We typically respond within <strong>1–2 business days</strong>. 
            If your matter is urgent, please reply directly to this email.
          </p>

          <p style="font-size: 14px; color: #999999; margin-top: 10px;">
            Warm regards, <br />
            <strong>The GenLab Team</strong>
          </p>
        </div>
      `,
    });

    console.log(` Acknowledgment email sent to: ${email}`);

    // ── 3. Send Notification Email to Yourself ───
    await transporter.sendMail({
      from: '"GenLab Contact Form" <salmn0226@gmail.com>',
      to: "salmn0226@gmail.com",
      subject: ` New Contact Form Submission from ${name}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px;">
          <h2 style="color: #333;"> New Contact Form Submission</h2>
          <p><strong>Time:</strong> ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</p>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Phone:</strong> ${phone}</p>
          <p><strong>Reason:</strong> ${reason}</p>
          <p><strong>Message:</strong> ${message}</p>
        </div>
      `,
    });

    console.log(` Notification email sent to admin`);

    return res.status(200).json({ message: "Form submitted successfully!" });

  } catch (error) {
    console.error(" Server Error:", error.message);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
});

// ─────────────────────────────────────────────────
// START SERVER
// ─────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(` Server is running on http://localhost:${PORT}`);
});