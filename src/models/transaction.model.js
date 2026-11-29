
const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema({
    TransactionId: {
        type: "String",
        unique:true
    },

    idempotencyKey:{
        type: String,
        required: true
    },

    senderAccount: {
        type: String,
        required: true
    },

    receiverAccount: {
        type: String,
        required: true
    },

    amount: {
        type: Number,
        required: true,
        min: 1
    },

    status: {
        type: String,
        enum: ["Success", "Failed"],
        required: true
    },

    type: {
        type: String,
        enum: ["deposit", "withdraw", "transfer"],
        required: true
    }

}, { timestamps: true });


transactionSchema.index({ senderAccount: 1, createdAt: -1 });

transactionSchema.index({ receiverAccount: 1, createdAt: -1 });

transactionSchema.index(
    { idempotencyKey: 1 },
    { unique: true }
);

const transactionModel = mongoose.model("transaction", transactionSchema);

module.exports = transactionModel;
