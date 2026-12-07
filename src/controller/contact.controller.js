
const Contact = require("../model/contact.model");
const users = require("../model/user.model");
const sendMail = require("../servicer/nodemailer");

const submitContact = async (req, res) => {
    try {
        const { name, email, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({
                success: false,
                message: "Please fill all fields."
            });
        }

        const contact = await Contact.create({
            name,
            email,
            message
        });

        const admins = await users.find({
            role: { $regex: /^admin$/i }
        }).select("email");

        let emailSent = false;

        if (admins.length > 0) {
            try {
                await Promise.all(
                    admins
                        .filter(admin => admin.email)
                        .map(admin =>
                            sendMail(
                                admin.email,
                                "New Contact Us Query - LMS",
                                `A new query has been submitted.

Name: ${name}
Email: ${email}

Message:
${message}

Please login to your LMS Admin Panel to view and resolve this query.`
                            )
                        )
                );
                emailSent = true;
            } catch (mailError) {
                console.error("Contact Email Error:", mailError.message);
            }
        }

        return res.status(201).json({
            success: true,
            message: "Your query has been submitted successfully.",
            emailSent,
            data: contact
        });

    } catch (error) {
        console.error("Contact Submit Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to submit your query."
        });
    }
};

// Get All Contact Queries - Admin
const getAllContacts = async (req, res) => {
    try {
        const contacts = await Contact.find()
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            data: contacts
        });

    } catch (error) {
        console.error("Get Contacts Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch contact queries."
        });
    }
};

// Admin Reply to Student
const replyToContact = async (req, res) => {
    try {
        const { message } = req.body;

        if (!message || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please enter a reply message."
            });
        }

        const contact = await Contact.findById(req.params.id);

        if (!contact) {
            return res.status(404).json({
                success: false,
                message: "Contact query not found."
            });
        }

        const admin = req.user || {};

        const adminId = admin._id || admin.id || undefined;
        const adminName = admin.name || admin.username || "Admin";

        const replyData = {
            adminName,
            message: message.trim(),
            repliedAt: new Date()
        };

        if (adminId) {
            replyData.adminId = adminId;
        }

        contact.replies.push(replyData);
        contact.status = "Resolved";
        contact.isRead = true;

        await contact.save();

        let emailSent = false;

        try {
            await sendMail(
                contact.email,
                "Reply to Your Contact Query - LMS",
                `Hello ${contact.name},

Thank you for contacting us.

Your original query:
${contact.message}

Admin Reply:
${message.trim()}

Regards,
${adminName}
LMS Admin Team`
            );

            emailSent = true;
        } catch (mailError) {
            console.error("Reply Email Error:", mailError.message);
        }

        return res.status(200).json({
            success: true,
            message: emailSent
                ? "Reply sent and saved successfully."
                : "Reply saved successfully, but email could not be sent.",
            emailSent,
            data: contact
        });

    } catch (error) {
        console.error("Reply Contact Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to send reply."
        });
    }
};

// Update Contact Query Status - Admin
const updateContactStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Pending", "Resolved"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid contact status."
            });
        }

        const contact = await Contact.findByIdAndUpdate(
            req.params.id,
            { status, isRead: true },
            { new: true, runValidators: true }
        );

        if (!contact) {
            return res.status(404).json({
                success: false,
                message: "Contact query not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Contact status updated successfully.",
            data: contact
        });

    } catch (error) {
        console.error("Update Contact Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update contact status."
        });
    }
};

module.exports = {
    submitContact,
    getAllContacts,
    replyToContact,
    updateContactStatus
};
