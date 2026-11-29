const accountModel = require("../models/account.model")
const userModel = require("../models/user.model")

async function getAllUser(req,res){
    const adminId = req.user._id;

    const checkRole = await userModel.findOne({_id:adminId})

    if(checkRole.role !== "admin"){
        return res.status(401).json({
            message:"Unauthorized success"
        })
    }

    const Users = await userModel.find({role:{$ne:"admin"}})

    return res.status(200).json({
        message:"Users fetced successfully",
        Users
    })

}


module.exports = {getAllUser}