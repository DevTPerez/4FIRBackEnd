const userModels = require('../models/models');
const  emailService = require( '../services/emailService');

const getDynamicContent = async (req, res) => {
    try {
        const { slug, language } = req.query;
        if(!slug || !language) {
            return res.status(400).send({ message: 'Slug and language are required' });
        }
        const data = await userModels.getDynamicContent(slug, language);
        res.status(200).json(data);

    } catch (error) {
            console.error("Erro no getDynamicContent:", error);
            res.status(500).send({ message: 'Erro interno no servidor' });
    }
}

const registerContact = async (req, res) => {
    try {
        const { name, company, email, message } = req.body;
        if(!name || !company || !email || !message) {
            return res.status(400).send({ message: 'Todos os campos são obrigatórios' });
        }
        emailService.sendEmail(name, company, email, message);
        const data = await userModels.registerContact(name, company, email, message);
        res.status(201).json({ message: "Contato registrado com sucesso" });

    } catch (error) {
            console.error("Erro no registerContact:", error);
            res.status(500).send({ message: 'Erro interno no servidor' });
    }
}

 module.exports = {
    getDynamicContent,
    registerContact
}