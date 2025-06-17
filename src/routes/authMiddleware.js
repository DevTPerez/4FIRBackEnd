const jwt = require('jsonwebtoken');
const SECRET_KEY = process.env.SECRET_KEY ; 

const verifyJWT = (req, res, next) => {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ message: "Acesso negado! Token ausente." });
    }


    jwt.verify(token, SECRET_KEY, (err, decoded) => {
        if (err) {
            console.error("Erro ao verificar token:", err); 
            return res.status(401).json({ message: "Token inválido ou expirado!" });
        }

        req.user = decoded; 
        next(); 
    });
};

module.exports = { verifyJWT };
