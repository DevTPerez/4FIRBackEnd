
const sgMail = require('@sendgrid/mail')
const postmark = require("postmark")

sgMail.setApiKey(process.env.SENDGRID_API_KEY)
const sendEmailSG = async (name, company, email, message) => {
    const msgText = `Nome: ${name}\n
                Empresa: ${company}\n
                Email: ${email}\n
                Mensagem: ${message}`
    
    
    const msg = {
        to: 'tcperez@firtech.pt', 
        from: 'firdeploy@gmail.com', 
        subject: 'Formulário de contacto FIRTECH',
        text: msgText,
        html: msgText,
    }
    sgMail
    .send(msg)
    .then(() => {
        console.log('Email sent')
        })
    .catch((error) => {
    console.error(error.response.body)
    })
}

const client = new postmark.ServerClient(process.env.POSTMARK_API_KEY);

async function sendEmail(name, company, email, message) {
  try {
    const response = await client.sendEmail({
        From: "sysadmin@dcmretail.com", 
        To: "marketing@firtech.pt",  
        Subject: "Formulário de contacto FIRTECH",
        HtmlBody: ` <p><strong>Nome:</strong> ${name}</p>
                    <p><strong>Empresa:</strong> ${company}</p>
                    <p><strong>Email:</strong> ${email}</p>
                    <p><strong>Mensagem:</strong><br>${message.replace(/\n/g, '<br>')}</p>
                        `,
        MessageStream: "outbound"
    });
    console.log('Email enviado com sucesso:', response);
  } catch (err) {
    console.error('Erro ao enviar email:', err);
  }
}


module.exports = {
    sendEmail
}