import { verifyToken, createClerkClient } from '@clerk/backend';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { prisma } from '../../db/prisma.js';

const DEMO_SECRET_PLACEHOLDER = 'sk_test_demo_clerk_key_for_testing_only';
const DEMO_PK_PLACEHOLDER = 'pk_test_demo_clerk_key_for_testing_only';

export function isRealClerkConfig(): boolean {
  return (
    Boolean(env.CLERK_SECRET_KEY) &&
    Boolean(env.CLERK_PUBLISHABLE_KEY) &&
    env.CLERK_SECRET_KEY !== DEMO_SECRET_PLACEHOLDER &&
    env.CLERK_PUBLISHABLE_KEY !== DEMO_PK_PLACEHOLDER
  );
}

export class ClerkAuthService {
  private getClient() {
    if (!isRealClerkConfig()) {
      throw new Error(
        'Clerk is configured with placeholder demo keys. Set real CLERK_SECRET_KEY and CLERK_PUBLISHABLE_KEY from clerk.com to authenticate with Clerk.'
      );
    }
    return createClerkClient({ secretKey: env.CLERK_SECRET_KEY });
  }

  async verifyClerkSessionToken(token: string) {
    if (!isRealClerkConfig()) {
      throw new Error(
        'Clerk is configured with placeholder demo keys. Set real CLERK_SECRET_KEY and CLERK_PUBLISHABLE_KEY from clerk.com.'
      );
    }
    return verifyToken(token, { secretKey: env.CLERK_SECRET_KEY });
  }

  async syncClerkUser(token: string, adminInviteKey?: string) {
    const payload = await this.verifyClerkSessionToken(token);
    const clerkUserId = payload.sub;
    if (!clerkUserId) {
      throw new Error('Invalid Clerk session token: missing subject.');
    }

    const clerk = this.getClient();
    const clerkUser = await clerk.users.getUser(clerkUserId);

    const primaryEmailObj =
      clerkUser.emailAddresses.find((e) => e.id === clerkUser.primaryEmailAddressId) ||
      clerkUser.emailAddresses[0];
    const email = primaryEmailObj?.emailAddress?.toLowerCase();
    if (!email) {
      throw new Error('Clerk user does not have a verified email address.');
    }

    const fullName =
      [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ').trim() ||
      clerkUser.username ||
      email.split('@')[0];

    const hasGoogle = clerkUser.externalAccounts?.some(
      (acc) => acc.provider === 'oauth_google' || acc.provider === 'google'
    );
    const authProvider = hasGoogle ? 'GOOGLE' : 'CLERK';

    const roleOverride =
      adminInviteKey && adminInviteKey === env.ADMIN_INVITE_KEY ? 'ADMIN' : undefined;

    let user = await prisma.user.findFirst({
      where: {
        OR: [{ clerkId: clerkUserId }, { email }],
      },
      include: {
        clubsOwned: true,
        clubMemberships: { include: { club: true } },
      },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          clerkId: clerkUserId,
          authProvider,
          email,
          name: fullName,
          avatar: clerkUser.imageUrl || null,
          role: roleOverride || 'ORGANIZER',
          verifiedEmail: true,
        },
        include: {
          clubsOwned: true,
          clubMemberships: { include: { club: true } },
        },
      });
    } else {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          clerkId: clerkUserId,
          authProvider,
          name: user.name || fullName,
          avatar: clerkUser.imageUrl || user.avatar,
          verifiedEmail: true,
          ...(roleOverride ? { role: roleOverride } : {}),
        },
        include: {
          clubsOwned: true,
          clubMemberships: { include: { club: true } },
        },
      });
    }

    const accessToken = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN as any }
    );
    const refreshToken = jwt.sign(
      { id: user.id, email: user.email, type: 'refresh' },
      env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return {
      user: {
        id: user.id,
        clerkId: user.clerkId,
        authProvider: user.authProvider,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        avatar: user.avatar,
        role: user.role,
        verifiedEmail: user.verifiedEmail,
        verifiedMobile: user.verifiedMobile,
        clubsOwned: user.clubsOwned,
        clubMemberships: user.clubMemberships,
      },
      accessToken,
      refreshToken,
    };
  }

  async demoClerkAuth(data: {
    provider: 'GOOGLE' | 'CLERK';
    mode: 'LOGIN' | 'SIGNUP';
    email?: string;
    password?: string;
    name?: string;
    adminInviteKey?: string;
  }) {
    const provider = data.provider === 'GOOGLE' ? 'GOOGLE' : 'CLERK';
    const rawEmail = (data.email || (provider === 'GOOGLE' ? 'alex.rivera@techclub.org' : '')).trim().toLowerCase();
    if (!rawEmail) {
      throw new Error('Email is required.');
    }

    const roleOverride =
      data.adminInviteKey && data.adminInviteKey === env.ADMIN_INVITE_KEY ? 'ADMIN' : undefined;

    let user = await prisma.user.findUnique({
      where: { email: rawEmail },
      include: {
        clubsOwned: true,
        clubMemberships: { include: { club: true } },
      },
    });

    if (provider === 'CLERK') {
      if (!data.password) {
        throw new Error('Password is required.');
      }

      if (data.mode === 'LOGIN') {
        if (!user) {
          throw new Error('No account found for this email. Switch to Sign Up or use the seeded account.');
        }
        if (user.passwordHash) {
          const valid = await bcrypt.compare(data.password, user.passwordHash);
          if (!valid) {
            throw new Error('Invalid email or password.');
          }
        }
        if (roleOverride && user.role !== roleOverride) {
          user = await prisma.user.update({
            where: { id: user.id },
            data: { role: roleOverride, authProvider: 'CLERK', verifiedEmail: true },
            include: { clubsOwned: true, clubMemberships: { include: { club: true } } },
          });
        }
      } else {
        if (user) {
          throw new Error('An account with this email already exists. Please sign in.');
        }
        const passwordHash = await bcrypt.hash(data.password, 10);
        const displayName = data.name?.trim() || rawEmail.split('@')[0];
        user = await prisma.user.create({
          data: {
            clerkId: `clerk_demo_${Date.now()}`,
            authProvider: 'CLERK',
            email: rawEmail,
            passwordHash,
            name: displayName,
            role: roleOverride || 'ORGANIZER',
            verifiedEmail: true,
          },
          include: { clubsOwned: true, clubMemberships: { include: { club: true } } },
        });
      }
    } else {
      // GOOGLE OAuth via Clerk
      const displayName =
        data.name?.trim() ||
        rawEmail
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());

      if (!user) {
        user = await prisma.user.create({
          data: {
            clerkId: `clerk_google_${Date.now()}`,
            authProvider: 'GOOGLE',
            email: rawEmail,
            name: displayName,
            avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=6366F1&color=fff`,
            role: roleOverride || 'ORGANIZER',
            verifiedEmail: true,
          },
          include: { clubsOwned: true, clubMemberships: { include: { club: true } } },
        });
      } else {
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            clerkId: user.clerkId || `clerk_google_${Date.now()}`,
            authProvider: 'GOOGLE',
            verifiedEmail: true,
            ...(roleOverride ? { role: roleOverride } : {}),
          },
          include: { clubsOwned: true, clubMemberships: { include: { club: true } } },
        });
      }
    }

    const accessToken = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN as any }
    );
    const refreshToken = jwt.sign(
      { id: user.id, email: user.email, type: 'refresh' },
      env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return {
      user: {
        id: user.id,
        clerkId: user.clerkId,
        authProvider: user.authProvider,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        avatar: user.avatar,
        role: user.role,
        verifiedEmail: user.verifiedEmail,
        verifiedMobile: user.verifiedMobile,
        clubs: [
          ...(user.clubsOwned || []).map((c: any) => ({ id: c.id, name: c.name, role: 'OWNER' })),
          ...(user.clubMemberships || []).map((m: any) => ({ id: m.club?.id, name: m.club?.name, role: m.role })),
        ],
      },
      accessToken,
      refreshToken,
    };
  }
}

export const clerkAuthService = new ClerkAuthService();
