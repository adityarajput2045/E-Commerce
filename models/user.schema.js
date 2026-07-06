import mongoose from "mongoose";
import AuthRoles from "../utils/authRoles"
import bcrypt, { compare } from "bcryptjs";
import JWT from "jsonwebtoken";
import crypto from "crypto";
import config from "../config/index"

const userSchema = mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            maxLength: [50, "Name must be less then 50"],
            trim: true,
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,   
        },
        password: {
            type: String,
            required: [true, "Password is required"],
            minLength: [8, "Password must be atless 8 character"],  
            select: false,          
        },
        roles: {
            type: String,
            enum: Object.values(AuthRoles),
            default: AuthRoles.USER,
        },
        forgotPasswordToken: String,
        forgotPasswordExpiry: Date,


    },
    {
        timestamps: true,
    }
)
// encrypt the password with the help the creating the model
userSchema.pre("save", async function(next){
    if(!this.modified("password")) return next();
    this.password = await bcrypt.hash(this.password, 10)
    next()
})
//Using more functionality to schema
userSchema.method = {
    //Compare Password
    comparePassword: async function(enteredPassword) {
        return await bcrypt.comparePassword(enteredPassword, this.password)
    },
    //Generate jwt token 
    getJwtToken: function(){
        return JWT.sign(
            {
                _id: this._id,
                role: this.role,
            },
            config.JWT_SECRET,
            {
                expiresIn:config.JWTEXPIRY
            }
        )

    }

}

export default mongoose.model("User",userSchema)