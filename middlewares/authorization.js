
const jwt = require("jsonwebtoken")

exports.checkAdmin = async (req,res,next)=>{

    try {


   
if(!req.headers.authorization){
    return res.status(400).json({message:"Login action required"})
}

        const token = req.headers.authorization.split(" ")[1]
      await jwt.verify(token,process.env.jwtSecret,(err,result)=>{
        if(err){
            return res.status(400).json({message:"Session expired,Kindly login again"})
        }else{
         req.user = {
        
            role:result.role,
                id:result.id,
         }
        }

        
      })

      if (req.user.role !== "admin") {
return res.status(401).json({message:"You are not allowed to access this resources"})
      }
  
        next()
    } catch (error) {
       res.status(500).json({message: error.message}) 
    }
 
}