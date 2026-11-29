const mongoose = require("mongoose")

const accountSchema = new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user",
        required:true
    },
    balance:{
        type:Number,
        min:0,
        default:0
    },
    accountNumber:{
        type:String,
        required:true,
        unique:true
    },
    Currency:{
        type:String,
        required:true,
        default:"PKR"
    },
    status:{
        type:String,
        enum:["active", "closed", "frozen"],
        default:"active"
    }
}, {timestamps: true})

const accountModel = mongoose.model("account", accountSchema)


module.exports = accountModel;