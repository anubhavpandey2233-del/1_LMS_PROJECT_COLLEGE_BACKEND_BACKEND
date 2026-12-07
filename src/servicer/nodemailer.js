
const nodemailer = require('nodemailer');

const sendMail = async (email, subject, message) => {
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: {
            user: process.env.NODEMALIER_USER,
            pass: process.env.NODEMALIER_PASS
        }
    });

    const mailOptions = {
        from: process.env.NODEMALIER_USER,
        to: email,
        subject: subject,
        text: message
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent:', info.response);
        return info;
    } catch (error) {
        console.error('Email sending failed:', error);
        throw error;
    }
};

module.exports = sendMail;




// let nodemailer = require('nodemailer');

// const sendMail = async (email, subject, message) => {


//     let transporter = nodemailer.createTransport({
//         service: 'gmail',
//         host: "smtp.gmail.com",
//         port: 587,
//         secure: true,
//         auth: {
//             user: process.env.NODEMALIER_USER,
//             pass: process.env.NODEMALIER_PASS
//         }
//     });

//     let mailOptions = {
//         from: process.env.NODEMALIER_USER,
//         to: email , 
//         subject: subject,
//         text: message
//     };

//     transporter.sendMail(mailOptions, function (error, info) {
//         if (error) {
//             console.log(error);
//         } else {
//             console.log('Email sent: ' + info.response);
//         }
//     });
// }

// module.exports = sendMail;