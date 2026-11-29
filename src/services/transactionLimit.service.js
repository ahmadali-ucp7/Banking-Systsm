const transactionModel = require("../models/transaction.model");

const getTodayRange = () => {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    return { startOfDay, endOfDay };
};

const getDailyDeposit = async (accountNumber) => {
    const { startOfDay, endOfDay } = getTodayRange();

    const result = await transactionModel.aggregate([
        {
            $match: {
                receiverAccount: accountNumber,
                type: "deposit",
                createdAt: { $gte: startOfDay, $lte: endOfDay }
            }
        },
        {
            $group: {
                _id: null,
                total: { $sum: "$amount" }
            }
        }
    ]);

    return result[0]?.total || 0;
};

const getDailyWithdraw = async (accountNumber) => {
    const { startOfDay, endOfDay } = getTodayRange();

    const result = await transactionModel.aggregate([
        {
            $match: {
                senderAccount: accountNumber,
                type: "withdraw",
                createdAt: { $gte: startOfDay, $lte: endOfDay }
            }
        },
        {
            $group: {
                _id: null,
                total: { $sum: "$amount" }
            }
        }
    ]);

    return result[0]?.total || 0;
};

const getDailyTransfer = async (accountNumber) => {
    const { startOfDay, endOfDay } = getTodayRange();

    const result = await transactionModel.aggregate([
        {
            $match: {
                senderAccount: accountNumber,
                type: "transfer",
                createdAt: { $gte: startOfDay, $lte: endOfDay }
            }
        },
        {
            $group: {
                _id: null,
                total: { $sum: "$amount" }
            }
        }
    ]);

    return result[0]?.total || 0;
};

module.exports = {
    getDailyDeposit,
    getDailyWithdraw,
    getDailyTransfer
};