import prisma from '../config/database.js';

export async function getUserConversations(userId) {
  // Aggregate recent messages by conversationId with bounded limit to prevent memory exhaustion
  const messages = await prisma.message.findMany({
    where: {
      OR: [{ senderId: userId }, { recipientId: userId }],
    },
    orderBy: { createdAt: 'desc' },
    take: 200,
    include: {
      sender: { select: { id: true, role: true, profile: true } },
    },
  });

  const conversationMap = new Map();
  messages.forEach(msg => {
    if (!conversationMap.has(msg.conversationId.toString())) {
      conversationMap.set(msg.conversationId.toString(), msg);
    }
  });

  const convList = Array.from(conversationMap.values());
  const otherUserIds = convList
    .map(c => (c.senderId === userId ? c.recipientId : c.senderId))
    .filter(Boolean);

  if (otherUserIds.length > 0) {
    const otherUsers = await prisma.user.findMany({
      where: { id: { in: otherUserIds } },
      select: { id: true, role: true, profile: true },
    });
    const userMap = new Map(otherUsers.map(u => [u.id, u]));
    convList.forEach(c => {
      const otherId = c.senderId === userId ? c.recipientId : c.senderId;
      const otherUser = userMap.get(otherId);
      if (otherUser) {
        c.otherParticipant = otherUser;
      }
    });
  }

  return convList;
}

export async function getConversationMessages(userId, conversationId, limit = 100) {
  const safeLimit = Math.max(1, Math.min(parseInt(limit, 10) || 100, 200));
  const messages = await prisma.message.findMany({
    where: {
      conversationId,
      OR: [{ senderId: userId }, { recipientId: userId }],
    },
    orderBy: { createdAt: 'desc' },
    take: safeLimit,
    include: {
      sender: { select: { id: true, profile: true } },
    },
  });
  return messages.reverse();
}

export async function sendMessage(senderId, conversationId, recipientId, content) {
  if (senderId === recipientId) {
    const err = new Error('CANNOT_MESSAGE_SELF');
    err.statusCode = 400;
    throw err;
  }

  // Prevent thread injection / IDOR: if conversation already exists, verify sender is participant
  const existingMsg = await prisma.message.findFirst({
    where: { conversationId },
  });

  if (existingMsg) {
    const isParticipant = existingMsg.senderId === senderId || existingMsg.recipientId === senderId;
    if (!isParticipant) {
      const err = new Error('FORBIDDEN_NOT_PARTICIPANT');
      err.statusCode = 403;
      throw err;
    }
  }

  return prisma.message.create({
    data: {
      conversationId,
      senderId,
      recipientId,
      content,
      isRead: false,
    },
  });
}

export async function getUserNotifications(userId) {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
}

export async function markNotificationAsRead(userId, notificationId) {
  return prisma.notification.updateMany({
    where: { id: notificationId, userId },
    data: { isRead: true },
  });
}

export async function markAllNotificationsAsRead(userId) {
  return prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });
}
