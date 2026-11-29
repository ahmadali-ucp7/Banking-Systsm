const mongoose = require("mongoose")

const otpSchema = new mongoose.Schema({
    user:{
        type:"String"
    },
    otp:{
        type:"String"
    }
})

const otpModel = mongoose.model("otp", otpSchema)

module.exports = otpModel;