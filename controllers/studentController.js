const fs = require("fs");
const cloudinary = require("../helpers/cloudinary");
const Student = require("../models/student");
const { profile } = require("console");
const bcrypt = require("bcryptjs");
const { sendEmail } = require("../helpers/brevo");
const jwt = require("jsonwebtoken")
// const addFunction = ()=>2*3
// console.log(addFunction())

exports.createStudent = async (req, res) => {
    try {

        const uploadedPicture =await cloudinary.uploader.upload(req.file.path).then((result)=>{return result}).catch((err)=>console.log("Unable to upload image to cloudinary due to" + err))

     
        const checkStudent = await Student.findOne({ email:req.body.email });
        if (checkStudent) {
            return res.status(400).json({ message: `Student with the email ${req.body.email} already exists` });
        }
        const checkPhone = await Student.findOne({ phoneNumber:req.body.phoneNumber });
        if (checkPhone) {
            return res.status(400).json({ message: `Student with the phone number ${req.body.phoneNumber} already exists` });
        }
const saltRound = await bcrypt.genSalt(10);
const encryptpassword = await bcrypt.hash(req.body.password,saltRound)

                const data = { 
            firstName:req.body.firstName, 
            lastName:req.body.lastName, 
            email:req.body.email, 
            phoneNumber:req.body.phoneNumber,
            password:encryptpassword,
            profilePicture:uploadedPicture.secure_url,
            profilePictureId:uploadedPicture.public_id
        } 
        const student = await Student.create(data);


// await sendEmail({
//   email: data.email,
//   subject: "verify your email",
//   html: "<html><body><p>Hello,</p><p>This is my first transactional email.</p></body></html>",
// });       

const token = jwt.sign({id:student._id}, process.env.jwtSecret,{expiresIn:"30m"})

 const textContent = `Hello, ${student.firstName}, welcome to Student Portal,\n
 We are glad to have you on our platform.\n
 Kindly use this link below to activate your account \n
 ${req.protocol}://${req.get("host")}/student/activateAcount/${token}
 `
sendEmail({

    email:req.body.email,
    subject:"Welcome to my world",
   textContent:textContent
})
 res.status(201).json({ message: "Student successfully created", data: student });
        fs.unlink(req.file.path,(err)=>{if(err){console.log(err)}});
    } catch (err) {
        res.status(500).json({ message:"An error occured", error:err.message });
    }
};

exports.getStudent = async (req, res) => {
    try {
        const id = req.params.studentId
        const student = await Student.findById(id).populate("courses")
        if (!student) return res.status(404).json({ message: "Student not found" })
        res.status(200).json({ message:"Student succesfully retrieved", data: student })
    } catch (err) {
        res.status(500).json({ message:"An error occured", error: err.message })
    }
}

exports.getAllStudents = async (req, res) => {
    try {
        const students = await Student.find().populate("courses")
        res.status(200).json({ message:"All students retrieved successfully", data: students })
    } catch (err) {
        res.status(500).json({ message:"An error occured", error: err.message })
    }
}

exports.deleteStudent = async (req, res) => {
    try {
        const id = req.params.studentId
        const student = await Student.findByIdAndDelete(id)
        if (!student) return res.status(404).json({ message: "Student not found" })
            // Delete directly using the saved public_id
        if (student.profilePictureId) {
            const result = await cloudinary.uploader.destroy(student.profilePictureId);
            console.log("Cloudinary delete result:", result); // Should print { result: 'ok' }
        }
        res.status(200).json({ message:"Student deleted successfully"})
    } catch (err) {
         res.status(500).json({ message:"An error occured", err: err.message })
    }
}

exports.updateProfilePicture = async (req, res) => {
    try {
        const student = await Student.findById(req.params.studentId);
        if (!student) return res.status(404).json({ message: "Student not found" });

        await cloudinary.uploader.destroy(student.profilePictureId);
        const uploaded = await cloudinary.uploader.upload(req.file.path);

        const updated = await Student.findByIdAndUpdate(
            req.params.studentId,
            { profilePicture: uploaded.secure_url, profilePictureId: uploaded.public_id },
            { new: true }
        );

        fs.unlink(req.file.path, () => {});
        res.status(200).json({ message: "Profile picture updated", data: updated });
    } catch (err) {
        res.status(500).json({ message: "An error occured", error: err.message });
    }
}; 


exports.login = async(req,res)=>{
    try {


        const {email,password} = req.body
 

        const checkEmail =  await Student.findOne({email})
 

        if(!checkEmail){
            return res.status(404).json({message:"Invalid credentials"})
        }

        const checkpassword = await bcrypt.compare(password,checkEmail.password)
      
  
        if(!checkpassword ){
                return res.status(400).json({message:"Invalid credentials"})
            } 

if(!checkEmail.isVerified ){

    const token = jwt.sign({id:checkEmail._id}, process.env.jwtSecret,{expiresIn:"30m"})

 const textContent = `Hello, ${checkEmail.firstName}, welcome to Student Portal,\n
 We are glad to have you on our platform.\n
 Kindly use this link below to activate your account \n
 ${req.protocol}://${req.get("host")}/student/activateAcount/${token}
 `
sendEmail({

    email:req.body.email,
    subject:"Welcome to my world",
   textContent:textContent
})

    return res.status(401).json ({
        message:"Account not yet verified"  
    })
}

const token = jwt.sign({id:checkEmail._id}, process.env.jwtSecret,{expiresIn:"30m"})


res.status(200).json({
    message:"Login succesfull",
    data:{
        token,
        id:checkEmail._id,
        email:checkEmail.email
    }

})
    } catch (error) {
              res.status(500).json({ message: "An error occured", error: error.message });
  
    }
}

exports.activateaccount = async(req,res)=>{
    try {
const token = req.params.token

const verify = jwt.verify(token, process.env.jwtSecret)

const findUser  = await Student.findOne({_id:verify.id})

if(!findUser){
    return res.status(404).json({message:"Student not found"})
}

findUser.isVerified = true
await findUser.save()

res.status(200).json({message:"Account succesfully verified",data:findUser})
        
    } catch (error) {
             res.status(500).json({ message: "An error occured", error: err.message });
   
    }
}