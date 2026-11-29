const transporter = require("../config/mailer");

const sendOTPEmail = async (otp, email, fullname) => {
    return await transporter.sendMail({
        from: `"My Bank" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Verify Your Email - My Bank",
        html: `
            <h2>Welcome to My Bank, ${fullname}!</h2>

            <p>Thank you for registering with us.</p>

            <p>Please use the following OTP to verify your email address:</p>

            <h1 style="letter-spacing: 5px;">${otp}</h1>

            <p>This OTP will expire in 10 minutes.</p>

            <p>If you did not create this account, please ignore this email.</p>

            <br>
            <p>Regards,</p>
            <strong>My Bank Team</strong>
        `
    });
};

const sendWelcomeEmail = async (email, fullname) => {
    await transporter.sendMail({
        from: `"My Bank" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Welcome to My Bank!",
        html: `
            <h2>Welcome to My Bank, ${fullname}!</h2>

            <p>Your banking account has been successfully created.</p>
            <p>We are happy to have you with us.</p>
            <p>You can now log in and start using our banking services.</p>

            <br>
            <p>Regards,</p>
            <strong>My Bank Team</strong>
        `
    });
};

const sendLoginAlert = async (email) => {
    await transporter.sendMail({
        from: `"My Bank" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "New Login Alert - My Bank",
        html: `
            <h2>Login Alert</h2>

            <p>A login to your My Bank account was detected.</p>
            <p>If this was you, no action is required.</p>
            <p>If you did not log in, please secure your account and contact our support team immediately.</p>

            <br>
            <p>Regards,</p>
            <strong>My Bank Team</strong>
        `
    });
};

const sendProfileUpdateEmail = async (email, fullname) => {
    await transporter.sendMail({
        from: `"My Bank" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Account Information Updated - My Bank",
        html: `
            <h2>Hello ${fullname}!</h2>

            <p>Your My Bank account information has been successfully updated.</p>
            <p>If you did not make this change, please contact our support team immediately.</p>

            <br>
            <p>Regards,</p>
            <strong>My Bank Team</strong>
        `
    });
};

const sendDepositEmail = async (email, amount, accountNumber) => {
    await transporter.sendMail({
        from: `"My Bank" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Deposit Successful - My Bank",
        html: `
            <h2>Deposit Successful!</h2>

            <p>Your deposit has been successfully processed.</p>

            <h3>Transaction Details:</h3>
            <p><strong>Amount:</strong> PKR ${amount}</p>
            <p><strong>Account Number:</strong> ${accountNumber}</p>
            <p><strong>Status:</strong> Successful</p>

            <br>
            <p>Regards,</p>
            <strong>My Bank Team</strong>
        `
    });
};

const sendWithdrawalEmail = async (email, amount, accountNumber) => {
    await transporter.sendMail({
        from: `"My Bank" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Withdrawal Successful - My Bank",
        html: `
            <h2>Withdrawal Successful!</h2>

            <p>Your withdrawal has been successfully processed.</p>

            <h3>Transaction Details:</h3>
            <p><strong>Amount:</strong> PKR ${amount}</p>
            <p><strong>Account Number:</strong> ${accountNumber}</p>
            <p><strong>Status:</strong> Successful</p>

            <br>
            <p>Regards,</p>
            <strong>My Bank Team</strong>
        `
    });
};

const sendTransferEmail = async (email, amount, fromAccount, toAccount) => {
    await transporter.sendMail({
        from: `"My Bank" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: "Money Transfer Successful - My Bank",
        html: `
            <h2>Money Transfer Successful!</h2>

            <p>Your money transfer has been successfully processed.</p>

            <h3>Transaction Details:</h3>
            <p><strong>From Account:</strong> ${fromAccount}</p>
            <p><strong>To Account:</strong> ${toAccount}</p>
            <p><strong>Amount:</strong> PKR ${amount}</p>
            <p><strong>Status:</strong> Successful</p>

            <br>
            <p>Regards,</p>
            <strong>My Bank Team</strong>
        `
    });
};

const sendTransferReceivedEmail = async (receiverEmail, amount, fromAccount, toAccount) => {
    await transporter.sendMail({
        from: `"My Bank" <${process.env.EMAIL_USER}>`,
        to: receiverEmail,
        subject: "Money Received - My Bank",
        html: `
            <h2>Money Received Successfully!</h2>

            <p>You have received money in your My Bank account.</p>

            <h3>Transaction Details:</h3>
            <p><strong>From Account:</strong> ${fromAccount}</p>
            <p><strong>To Account:</strong> ${toAccount}</p>
            <p><strong>Amount Received:</strong> PKR ${amount}</p>
            <p><strong>Status:</strong> Successful</p>

            <br>
            <p>Regards,</p>
            <strong>My Bank Team</strong>
        `
    });
};

module.exports = {
    sendOTPEmail,
    sendWelcomeEmail,
    sendLoginAlert,
    sendProfileUpdateEmail,
    sendDepositEmail,
    sendWithdrawalEmail,
    sendTransferEmail,
    sendTransferReceivedEmail
};
