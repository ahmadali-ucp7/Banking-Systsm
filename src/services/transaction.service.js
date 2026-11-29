const transactionModel = require("../models/transaction.model");

const saveHistory = async (data, session) => {
    const history = await transactionModel.create(
        [data],
        { session }
    );

    return history[0];
};

module.exports = saveHistory;
