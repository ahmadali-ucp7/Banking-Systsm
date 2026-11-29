const userModel = require("../models/user.model")
const jwt = require("jsonwebtoken")
const bcrypt = require("bcryptjs");
const mailService = require("../services/email.service");
const otpModel = require("../models/otp.model")

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 24 * 60 * 60 * 1000
};

const registerUser = async (req, res) => {
    try {
        const { fullname, email, password } = req.body;

        if (!fullname || !email || !password) {
            return res.status(400).json({
                message: "All fields are required!"
            });
        }

        const user = await userModel.findOne({ email });

        if (user) {
            return res.status(409).json({
                message: "Email is linked with another account!"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters long"
            });
        }

        const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ123456789";
    let result = "";

    for (let i = 0; i < 4; i++) {
        const randomIndex = Math.floor(Math.random() * chars.length);
        result += chars.charAt(randomIndex);
    }

    await otpModel.create({
        user:email,
        otp:result
    })

    mailService.sendOTPEmail(result, email, fullname);

        const hash = await bcrypt.hash(password, 10);

        const charss = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ123456789";
            let accountNumber = "";
        
            for (let i = 0; i < 7; i++) {
                const randomIndex = Math.floor(Math.random() * charss.length);
                accountNumber += charss.charAt(randomIndex);
            }

        const User = await userModel.create({
            fullname,
            email,
            password: hash,
            role: "customer",
            retries: 5,
            accountNumber,
            lockUntil: null
        });

        
        const token = jwt.sign(
            { id: User._id, role: User.role, email:User.email, accountNumber: User.accountNumber },
            process.env.jwt_secret,
            { expiresIn: "15m" }
        );

        res.cookie("token", token, cookieOptions);

        mailService.sendWelcomeEmail(User.email, User.fullname);

        return res.status(201).json({
            message: "Account created successfully",
            user: {
                id: User._id,
                fullname: User.fullname,
                email: User.email,
                role: User.role
            }
        });

    } catch (error) {
        console.error("Registration Error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

const verifyUser = async (req, res) => {
    try {
        const { otp } = req.body;
        const token = req.cookies.token;

        const decoded = jwt.verify(token, process.env.jwt_secret);
        const email = decoded.email;
        console.log(email)

        const User = await otpModel.findOne({ user:email });
        console.log(User)

        if (!User) {
            return res.status(404).json({
                message: "OTP not found"
            });
        }

        if (otp !== User.otp) {
            return res.status(400).json({
                message: "Invalid OTP"
            });
        }

        await otpModel.deleteOne({ user:User.user });

        await userModel.findOneAndUpdate(
            { email },
            { $set: { isActive: true } },
            { new: true }
        );

        return res.status(200).json({
            message: "Your account is now verified"
        });

    } catch (error) {
        console.error("OTP Verification Error:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

const loginUser = async (req,res) => {
    const {email, password} = req.body;

    const user = await userModel.findOne({email});

     if(!user){
        return res.status(401).json({
            message:"Invalid email or password"
        })
    }

    if (user.isActive == false) {
    return res.status(403).json({
        message: "Your account is not active or has been blocked"
    });
}


    if(user.retries <= 0 || user.lockUntil && user.lockUntil > new Date()){
        user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
        await userModel.findOneAndUpdate(
    { email: email },
    {
        $set: {
            lockUntil: user.lockUntil
        }
    },
    { new: true }
)
        return res.status(401).json({
            message:"You have consumed your login attempts, Please try again later"
        })
    }

    const pass = await bcrypt.compare(password, user.password)

    if(!pass){
        user.retries = user.retries - 1;

        await userModel.findOneAndUpdate(
    { email: email },
    { $set: { retries: user.retries } },
    { new: true }
);
        return res.status(409).json({
            message:`Invalid Credentials You have ${user.retries} attempts left`
        })


    }

    const token = jwt.sign({
        id:user._id,
        role:user.role
    }, process.env.jwt_secret,
    { expiresIn: "15m" }
    )

    res.cookie("token", token, cookieOptions);

    await userModel.findOneAndUpdate(
    { email: email },
    { $set: { retries: 5,
              lockUntil:null
     } },
    { new: true }
);

     mailService.sendLoginAlert(user.email);

    res.status(200).json({
        message:"Logged in successfully",
        user:{
            id: user._id,
            fullname: user.fullname,
            email: user.email,
            role: user.role
        }
    }
    )


}

const updateUserInfo = async (req, res) => {
    const userID = req.user._id;

    const { fullname, email, password } = req.body;

    const updatedData = {};

    if (fullname !== undefined) {
        updatedData.fullname = fullname;
    }

    if (email !== undefined) {
        updatedData.email = email;
    }

    if (password !== undefined) {
        const hash = await bcrypt.hash(password, 10);
        updatedData.password = hash;
    }

    const updatedUser = await userModel.findOneAndUpdate(
        { _id: userID },
        { $set: updatedData },
        { new: true, runValidators: true }
    );
    

    mailService.sendProfileUpdateEmail(updatedUser.email, updatedUser.fullname)
    res.status(200).json({
        message: "User information updated successfully"
    });
};

const logOut = async (req,res) => {
    res.clearCookie("token")

    res.status(200).json({
        message:"Logged out successfully"
    })
}

module.exports = {registerUser, loginUser, updateUserInfo, logOut, verifyUser};
