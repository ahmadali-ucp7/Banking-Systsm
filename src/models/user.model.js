const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
    fullname:{
        type:String,
        required:true,
    },
    email:{
        type:String,
        required:true,
        unique:true
    },

    password:{
        type:String,
        required:true
    },

    role: {
    type: String,
    enum: ["customer", "teller", "admin"],
    default: "customer"
    },

    isActive:{
        type:Boolean,
        default:false
    },

    retries:{
        type:Number,
        default:5
    },

    accountNumber:{
        type:"String"
    },

    lockUntil: {
    type: Date,
    default: null
}

}, {timestamps: true}
);

userSchema.index({ email: 1 }, { unique: true });

const userModel = mongoose.model("user", userSchema)

module.exports = userModel;