function verifyUserController(req, res) {
    const user = req.user;

    if (!user) {
        return res.status(401).json({
            message: "User is not Authenticated",
        });
    }else{
        return res.status(200).json({
         message: "User is Authenticated",
         user: user
     });
    }
}

module.exports = {
    verifyUserController
};