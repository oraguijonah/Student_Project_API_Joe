
const router = require("express").Router()

const { createStudent, getStudent, getAllStudents, deleteStudent, updateProfilePicture, login,activateaccount} = require("../controllers/studentController")
const upload = require("../middlewares/multer")

router.post("/student",upload.single("profilePicture"),createStudent)
router.get("/student/:studentId",getStudent)
router.get("/students",getAllStudents)
router.delete("/student/:studentId",deleteStudent)
router.patch("/student/:studentId/profilePicture",upload.single("profilePicture"),updateProfilePicture)
router.post("/student/login",upload.single("profilePicture"),login)

router.patch("/student/activateAcount/:token",activateaccount)
module.exports = router