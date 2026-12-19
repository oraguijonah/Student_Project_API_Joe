
const jwt = require("jsonwebtoken")

exports.authenticatedUser = async (req,res,next)=>{

    try {


   
if(!req.headers.authorization){
    return res.status(400).json({message:"Login action required"})
}

        const token = req.headers.authorization.split(" ")[1]
      const userInfo =  await jwt.verify(token,process.env.jwtSecret,(err,result)=>{
        if(err){
            return res.status(400).json({message:"Session expired,Kindly login again"})
        }else{
         req.user = result.id
        }

      })
  
        next()
    } catch (error) {
       res.status(500).json({message: error.message}) 
    }
 
}