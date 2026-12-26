const prisma = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const {
    assertEmailConfigured,
    sendVerificationEmail,
    sendPasswordResetEmail,
} = require('../services/emailservice');
const {
    scheduleUnverifiedUserDeletion,
    cancelUnverifiedUserDeletion,
} = require('../services/verificationCleanupService');

const EMAIL_TOKEN_EXPIRY_MS = 60 * 60 * 1000;
const PASSWORD_TOKEN_EXPIRY_MS = 60 * 60 * 1000;

const createEmailToken = () => crypto.randomBytes(32).toString('hex');
const hashEmailToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const authCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
};

const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
        const normalizedUsername = typeof username === 'string' ? username.trim() : '';

        if (!normalizedUsername || !normalizedEmail || typeof password !== 'string') {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters long",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [
                    { email: { equals: normalizedEmail, mode: 'insensitive' } },
                    { username: normalizedUsername }
                ]
            }
        })

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User Already Exists",
            });
        }

        try {
            assertEmailConfigured();
        } catch (error) {
            return res.status(503).json({
                success: false,
                message: error.message,
            });
        }

        const verificationToken = createEmailToken();
        const verificationExpiresAt = new Date(Date.now() + EMAIL_TOKEN_EXPIRY_MS);
        const user = await prisma.user.create({
            data: {
                username: normalizedUsername,
                email: normalizedEmail,
                password: hashedPassword,
                emailVerified: false,
                emailVerificationTokenHash: hashEmailToken(verificationToken),
                emailVerificationExpiresAt: verificationExpiresAt,
            }
        })
        scheduleUnverifiedUserDeletion(user.id, verificationExpiresAt);

        try {
            await sendVerificationEmail(user.email, verificationToken);
        } catch (error) {
            console.error('Failed to send signup verification email:', error);
            return res.status(503).json({
                success: false,
                message: "Your account was created, but the verification email could not be sent. Try resending it from the verification page.",
            });
        }

        return res.status(201).json({
            success: true,
            message: "Account created. Check your email for the verification link.",
            email: user.email,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
}

const loginUser = async (req, res) => {

    try {
        const { email, password } = req.body;
        const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

        if (!normalizedEmail || typeof password !== 'string' || !password) {
            return res.status(400).json({
                success: false,
                message: "All Fields are required"
            })
        }

        // Checking user is there in database or not
        const user = await prisma.user.findFirst({
            where: {
                email: { equals: normalizedEmail, mode: 'insensitive' }
            }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            })
        }
        //Comapre Password
        const isMatch = await bcrypt.compare(
            password, user.password
        )

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            })
        }

        if (!user.emailVerified) {
            const expiresAt = user.emailVerificationExpiresAt?.getTime() || 0;
            const minutesRemaining = Math.ceil((expiresAt - Date.now()) / 60000);
            const message = minutesRemaining > 0
                ? `Your email verification link expires in ${minutesRemaining} minute${minutesRemaining === 1 ? '' : 's'}. Verify your email before then or your account will be deleted.`
                : "Your email verification link has expired. Please sign up again.";

            return res.status(403).json({
                success: false,
                message,
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                username: user.username
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '7d'
            }
        )
        res.cookie("token", token, {
            ...authCookieOptions,
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        return res.status(200).json({
            success: true,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }

};

const verifyEmail = async (req, res) => {
    try {
        const { token } = req.body;
        if (typeof token !== 'string' || !token) {
            return res.status(400).json({
                success: false,
                message: "Verification token is required",
            });
        }

        const user = await prisma.user.findFirst({
            where: {
                emailVerificationTokenHash: hashEmailToken(token),
                emailVerificationExpiresAt: { gt: new Date() },
                emailVerified: false,
            },
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Verification link is invalid or expired. Request a new one and try again.",
            });
        }

        const verification = await prisma.user.updateMany({
            where: {
                id: user.id,
                emailVerified: false,
                emailVerificationExpiresAt: { gt: new Date() },
            },
            data: {
                emailVerified: true,
                emailVerificationTokenHash: null,
                emailVerificationExpiresAt: null,
            },
        });

        if (verification.count === 0) {
            return res.status(400).json({
                success: false,
                message: "Verification link is invalid or expired. Sign up again to continue.",
            });
        }

        cancelUnverifiedUserDeletion(user.id);

        return res.status(200).json({
            success: true,
            message: "Email verified. You can now log in.",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const resendVerificationEmail = async (req, res) => {
    try {
        const { email } = req.body;
        const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

        if (!normalizedEmail) {
            return res.status(400).json({
                success: false,
                message: "Email is required",
            });
        }

        assertEmailConfigured();

        const user = await prisma.user.findFirst({
            where: {
                email: { equals: normalizedEmail, mode: 'insensitive' },
                emailVerified: false,
                emailVerificationExpiresAt: { gt: new Date() },
            },
        });

        if (user) {
            const verificationToken = createEmailToken();
            const verificationExpiresAt = new Date(Date.now() + EMAIL_TOKEN_EXPIRY_MS);
            await prisma.user.update({
                where: { id: user.id },
                data: {
                    emailVerificationTokenHash: hashEmailToken(verificationToken),
                    emailVerificationExpiresAt: verificationExpiresAt,
                },
            });
            scheduleUnverifiedUserDeletion(user.id, verificationExpiresAt);

            try {
                await sendVerificationEmail(user.email, verificationToken);
            } catch (error) {
                console.error('Failed to resend signup verification email:', error);
                return res.status(503).json({
                    success: false,
                    message: "The verification email could not be sent. Please try again later.",
                });
            }
        }

        return res.status(200).json({
            success: true,
            message: "If the pending sign-up exists and its verification link is still valid, a new link has been sent. Expired sign-ups must register again.",
        });
    } catch (error) {
        return res.status(503).json({
            success: false,
            message: error.message,
        });
    }
};

const requestPasswordReset = async (req, res) => {
    try {
        const { email } = req.body;
        const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

        if (!normalizedEmail) {
            return res.status(400).json({
                success: false,
                message: "Email is required",
            });
        }

        assertEmailConfigured();

        const user = await prisma.user.findFirst({
            where: { email: { equals: normalizedEmail, mode: 'insensitive' } },
        });

        if (user) {
            const resetToken = createEmailToken();
            await prisma.user.update({
                where: { id: user.id },
                data: {
                    passwordResetTokenHash: hashEmailToken(resetToken),
                    passwordResetExpiresAt: new Date(Date.now() + PASSWORD_TOKEN_EXPIRY_MS),
                },
            });

            try {
                await sendPasswordResetEmail(user.email, resetToken);
            } catch (error) {
                console.error('Failed to send password reset email:', error);
                return res.status(503).json({
                    success: false,
                    message: "The password reset email could not be sent. Please try again later.",
                });
            }
        }

        return res.status(200).json({
            success: true,
            message: "If an account exists for that email, a password reset link has been sent.",
        });
    } catch (error) {
        return res.status(503).json({
            success: false,
            message: error.message,
        });
    }
};

const resetPassword = async (req, res) => {
    try {
        const { token, password } = req.body;
        if (typeof token !== 'string' || !token || typeof password !== 'string') {
            return res.status(400).json({
                success: false,
                message: "Reset token and new password are required",
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters long",
            });
        }

        const user = await prisma.user.findFirst({
            where: {
                passwordResetTokenHash: hashEmailToken(token),
                passwordResetExpiresAt: { gt: new Date() },
            },
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Password reset link is invalid or expired. Request a new one.",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        await prisma.user.update({
            where: { id: user.id },
            data: {
                password: hashedPassword,
                passwordResetTokenHash: null,
                passwordResetExpiresAt: null,
            },
        });

        return res.status(200).json({
            success: true,
            message: "Password reset successfully. You can now log in.",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const getCurrentUser = async (req, res) => {
    try {

        // Find Current User
        const user = await prisma.user.findUnique({
            where: {
                id: req.user.id
            },
            select: {
                id: true,
                username: true,
                email: true,
                createdAt: true
            }
        })

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}

const logoutUser = async (req, res) => {
    res.clearCookie("token", {
        ...authCookieOptions,
    });

    return res.status(200).json({
        success: true,
        message: "Logged Out Succesfully"
    })

}

module.exports = {
    registerUser,
    loginUser,
    verifyEmail,
    resendVerificationEmail,
    requestPasswordReset,
    resetPassword,
    getCurrentUser,
    logoutUser
};