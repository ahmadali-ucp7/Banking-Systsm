const accountModel = require("../models/account.model");
const userModel = require("../models/user.model")
const mongoose = require("mongoose");
const History = require("../services/transaction.service");
const transactionModel = require("../models/transaction.model");
const mailService = require("../services/email.service");
const jwt = require("jsonwebtoken")
const transactionLimit = require("../services/transactionLimit.service")

const createAccount = async (req, res) => {
    const User = req.user;

    const accountNumber = req.user.accountNumber;

    const account = await accountModel.create({
        user: User._id,
        balance: 0,
        accountNumber,
        Currency: "PKR",
        status: "active"
    });

    res.status(201).json({
        message: "Account created successfully",
        account
    });
};

const depositMoney = async (req, res) => {
    const { amount } = req.body;
    const accountNumber = req.user.accountNumber;
   const idempotencyKey = req.headers["idempotency-key"];

   if (!idempotencyKey) {
    return res.status(400).json({
        message: "Idempotency key is required"
    });
}

const existingTransaction = await transactionModel.findOne({
    idempotencyKey,
    amount,
    status:"Success",
    type:"deposit"
});


if (existingTransaction) {
    return res.status(200).json({
        message: "Transaction already processed",
        transaction: existingTransaction
    });
}


    if (
        typeof amount !== "number" ||
        !Number.isSafeInteger(amount) ||
        amount <= 0
    ) {
        return res.status(400).json({
            message: "Please enter a valid positive amount in paisa"
        });
    }

    const depositLimit = await transactionLimit.getDailyDeposit(accountNumber)

              if(Number(depositLimit) >= 150){
               return res.status(400).json({
        message:"Your daily deposit transaction limit is reached"
    })
   }

    const session = await mongoose.startSession();

    let updatedAccount;
    let getHistory;

    try {
        await session.withTransaction(async () => {

            updatedAccount = await accountModel.findOneAndUpdate(
                {
                    accountNumber,
                    status: "active"
                },
                {
                    $inc: { balance: amount }
                },
                {
                    new: true,
                    runValidators: true,
                    session
                }
            );

            if (!updatedAccount) {
                throw new Error("Account not found or inactive");
            }

            const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ123456789";
    let result = "";

    for (let i = 0; i < 10; i++) {
        const randomIndex = Math.floor(Math.random() * chars.length);
        result += chars.charAt(randomIndex);
    }

            getHistory = await History({
                TransactionId: result,
                idempotencyKey:idempotencyKey,
                senderAccount: "Bank's Cash Account",
                receiverAccount: accountNumber,
                amount,
                status: "Success",
                type: "deposit"
            }, session);
        });

        const email = req.user.email;

        
        mailService.sendDepositEmail(email, amount, accountNumber)

        return res.status(200).json({
            message: "Deposit successful"
        });

    } catch (error) {
        return res.status(400).json({
            message: error.message
        });

    } finally {
        await session.endSession();
    }
};

const withdrawMoney = async (req, res) => {
    const { amount } = req.body;
    const accountNumber = req.user.accountNumber;
    const idempotencyKey = req.headers["idempotency-key"];

    if (!idempotencyKey) {
        return res.status(400).json({
            message: "Idempotency key is required"
        });
    }

    const existingTransaction = await transactionModel.findOne({
        idempotencyKey,
        amount,
        status: "Success",
        type: "withdraw"
    });

    if (existingTransaction) {
        return res.status(200).json({
            message: "Transaction already processed",
            transaction: existingTransaction
        });
    }

    if (
        typeof amount !== "number" ||
        !Number.isSafeInteger(amount) ||
        amount <= 0
    ) {
        return res.status(400).json({
            message: "Please enter a valid positive amount in paisa"
        });
    }

    const withdrawLimit = await transactionLimit.getDailyWithdraw(accountNumber);

    if (Number(withdrawLimit) >= 150) {
        return res.status(400).json({
            message: "Your daily Withdrawal transaction limit is reached"
        });
    }

    const session = await mongoose.startSession();

    let updatedAccount;
    let getHistory;

    try {
        await session.withTransaction(async () => {

            updatedAccount = await accountModel.findOneAndUpdate(
                {
                    accountNumber,
                    status: "active",
                    balance: { $gte: amount }
                },
                {
                    $inc: { balance: -amount }
                },
                {
                    new: true,
                    runValidators: true,
                    session
                }
            );

            if (!updatedAccount) {
                throw new Error("Insufficient funds or account is not active");
            }

            const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ123456789";
            let result = "";

            for (let i = 0; i < 10; i++) {
                const randomIndex = Math.floor(Math.random() * chars.length);
                result += chars.charAt(randomIndex);
            }

            getHistory = await History({
                TransactionId: result,
                idempotencyKey: idempotencyKey,
                senderAccount: accountNumber,
                receiverAccount: "Bank's Cash Account",
                amount,
                status: "Success",
                type: "withdraw"
            }, session);
        });

        const email = req.user.email;

        mailService.sendWithdrawalEmail(email, amount, accountNumber);

        return res.status(200).json({
            message: "Withdrawal successful"
        });

    } catch (error) {
        return res.status(400).json({
            message: error.message
        });

    } finally {
        await session.endSession();
    }
};

const viewBalance = async (req, res) => {
    const userID = req.user._id;

    const account = await accountModel.findOne({
        user: userID
    });

    if (!account) {
        return res.status(404).json({
            message: "Account not found"
        });
    }

    return res.status(200).json({
        message: "Account information fetched successfully",
        account
    });
};

const transferMoney = async (req, res) => {
    const { receiverAccount, amount } = req.body;
    const senderAccount = req.user.accountNumber;
    const idempotencyKey = req.headers["idempotency-key"];

    if (!idempotencyKey) {
        return res.status(400).json({
            message: "Idempotency key is required"
        });
    }

    const existingTransaction = await transactionModel.findOne({
        idempotencyKey,
        amount,
        senderAccount,
        receiverAccount,
        status: "Success",
        type: "transfer"
    });

    if (existingTransaction) {
        return res.status(200).json({
            message: "Transaction already processed",
            transaction: existingTransaction
        });
    }

    if (
        typeof amount !== "number" ||
        !Number.isSafeInteger(amount) ||
        amount <= 0
    ) {
        return res.status(400).json({
            message: "Please enter a valid positive amount in paisa"
        });
    }

    if (senderAccount === receiverAccount) {
        return res.status(400).json({
            message: "Sender and receiver accounts must not be the same"
        });
    }

    const transferLimit = await transactionLimit.getDailyTransfer(senderAccount)

   if(Number(transferLimit) >= 150){
    return res.status(400).json({
        message:"Your daily Transfer transaction limit is reached"
    })
   }

    const session = await mongoose.startSession();

    try {
        let senderUpdateAccount;
        let updateReceiverAccount;

        await session.withTransaction(async () => {

            const isSender = await accountModel.findOne({
                accountNumber: senderAccount
            }).session(session);

            if (!isSender) {
                throw new Error("Sender account not found");
            }

            if (isSender.status !== "active") {
                throw new Error("Sender account is not active");
            }

            const isReceiver = await accountModel.findOne({
                accountNumber: receiverAccount
            }).session(session);

            if (!isReceiver) {
                throw new Error("Receiver account not found");
            }

            if (isReceiver.status !== "active") {
                throw new Error("Receiver account is not active");
            }

            senderUpdateAccount = await accountModel.findOneAndUpdate(
                {
                    _id: isSender._id,
                    status: "active",
                    balance: { $gte: amount }
                },
                {
                    $inc: { balance: -amount }
                },
                {
                    new: true,
                    runValidators: true,
                    session
                }
            );

            if (!senderUpdateAccount) {
                throw new Error("Insufficient funds");
            }

            updateReceiverAccount = await accountModel.findOneAndUpdate(
                {
                    _id: isReceiver._id,
                    status: "active"
                },
                {
                    $inc: { balance: amount }
                },
                {
                    new: true,
                    runValidators: true,
                    session
                }
            );

            if (!updateReceiverAccount) {
                throw new Error("Receiver account could not be updated");
            }

             const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ123456789";
    let result = "";

    for (let i = 0; i < 10; i++) {
        const randomIndex = Math.floor(Math.random() * chars.length);
        result += chars.charAt(randomIndex);
    }

            await History({
                TransactionId: result,
                idempotencyKey,
                senderAccount: senderAccount,
                receiverAccount: receiverAccount,
                amount,
                status: "Success",
                type: "transfer"
            }, session);
        });

        const email = req.user.email;

       const receiverInfo =  await userModel.findOne({_id: updateReceiverAccount.user})
       const receiverEmail = receiverInfo.email;
       console.log(receiverEmail)


        mailService.sendTransferEmail(email, amount, senderAccount, receiverAccount)
        mailService.sendTransferReceivedEmail(receiverEmail, amount, senderAccount, receiverAccount)

        return res.status(200).json({
            message: "Amount transferred successfully"
        });

    } catch (error) {
        return res.status(400).json({
            message: error.message
        });

    } finally {
        await session.endSession();
    }
};

const getAllRecords = async (req, res) => {
    const accountNumber = req.user.accountNumber;

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const skip = (page - 1) * limit;

    const userRecords = await transactionModel.find({
        $or: [
            { senderAccount: accountNumber },
            { receiverAccount: accountNumber }
        ]
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

    const totalRecords = await transactionModel.countDocuments({
        $or: [
            { senderAccount: accountNumber },
            { receiverAccount: accountNumber }
        ]
    });

    if (totalRecords === 0) {
        return res.status(404).json({
            message: "No history found"
        });
    }

    return res.status(200).json({
        message: "History fetched successfully",
        currentPage: page,
        totalPages: Math.ceil(totalRecords / limit),
        totalRecords,
        limit,
        userRecords
    });
};


module.exports = {
    createAccount,
    depositMoney,
    viewBalance,
    withdrawMoney,
    transferMoney,
    getAllRecords
};
