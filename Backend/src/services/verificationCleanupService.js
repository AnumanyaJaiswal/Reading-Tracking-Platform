const prisma = require('../config/db');

const RETRY_DELAY_MS = 60 * 1000;
const deletionTimers = new Map();

const deleteExpiredUnverifiedUser = async (userId) => {
    try {
        const { count } = await prisma.user.deleteMany({
            where: {
                id: userId,
                emailVerified: false,
                emailVerificationExpiresAt: { lte: new Date() },
            },
        });

        if (count > 0) {
            console.log(`Deleted expired unverified account ${userId}`);
        }
    } catch (error) {
        console.error(`Failed to delete expired unverified account ${userId}:`, error);
        if (!deletionTimers.has(userId)) {
            scheduleUnverifiedUserDeletion(userId, new Date(Date.now() + RETRY_DELAY_MS));
        }
    }
};

const scheduleUnverifiedUserDeletion = (userId, expiresAt) => {
    const existingTimer = deletionTimers.get(userId);
    if (existingTimer) {
        clearTimeout(existingTimer);
    }

    const timer = setTimeout(() => {
        if (deletionTimers.get(userId) !== timer) {
            return;
        }

        deletionTimers.delete(userId);
        deleteExpiredUnverifiedUser(userId);
    }, Math.max(0, expiresAt.getTime() - Date.now()));

    deletionTimers.set(userId, timer);
};

const cancelUnverifiedUserDeletion = (userId) => {
    const timer = deletionTimers.get(userId);
    if (timer) {
        clearTimeout(timer);
        deletionTimers.delete(userId);
    }
};

const restoreUnverifiedUserDeletions = async () => {
    const now = new Date();
    const { count } = await prisma.user.deleteMany({
        where: {
            emailVerified: false,
            OR: [
                { emailVerificationExpiresAt: { lte: now } },
                { emailVerificationExpiresAt: null },
            ],
        },
    });

    if (count > 0) {
        console.log(`Deleted ${count} expired unverified account(s) during startup`);
    }

    const pendingUsers = await prisma.user.findMany({
        where: {
            emailVerified: false,
            emailVerificationExpiresAt: { gt: now },
        },
        select: {
            id: true,
            emailVerificationExpiresAt: true,
        },
    });

    for (const user of pendingUsers) {
        scheduleUnverifiedUserDeletion(user.id, user.emailVerificationExpiresAt);
    }
};

module.exports = {
    scheduleUnverifiedUserDeletion,
    cancelUnverifiedUserDeletion,
    restoreUnverifiedUserDeletions,
};
