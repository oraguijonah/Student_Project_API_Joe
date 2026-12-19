
const mongoose = require("mongoose")

const studentSchema = new mongoose.Schema({
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phoneNumber: { type: String, required: true, unique:true, minlength: 11 },
    password: { type: String, required: true, minlength: 6 },
    profilePicture: { type: String, required: true },
    profilePictureId: { type: String },
    otp: { type: String },
    passwordOtp :{type:String},
    role:{type:String,default:"user"},
    isVerified:{type:Boolean,default:false},
    courses: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }],
}, { timestamps: true })

module.exports = mongoose.model("Student", studentSchema)