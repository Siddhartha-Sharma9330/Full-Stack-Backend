const { verify } = require('jsonwebtoken');

function validateTokenMiddleware(req, res, next) {
    const rawAccessToken = req.headers.authorization;
    if (!rawAccessToken) {
        return res.status(401).json({ message: "User is not Authenticated" });
    }

    const accessToken = rawAccessToken.split(" ")[1];
    if (!accessToken) {
        return res.status(401).json({ message: "User is not Authenticated" });
    }

    try {
        const decoded = verify(accessToken, process.env.AUTH_SECRET_KEY);
        req.user = decoded;
        return next();
    } catch (err) {
        return res.status(401).json({ message: "User is not Authenticated" });
    }
}

module.exports = { validateTokenMiddleware };