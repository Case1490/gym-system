import {
  PrismaClient,
  Role,
  PlanType,
  MembershipStatus,
  PaymentMethod,
  PaymentType,
  CheckinMethod,
} from '@prisma/client';

import { hashPassword } from '../src/modules/auth/domain/password-hasher';

const prisma = new PrismaClient();

const DEMO_PASSWORD = 'Demo123!';

const FIRST_NAMES = [
  'Ana',
  'Luis',
  'Maria',
  'Carlos',
  'Rosa',
  'Jose',
  'Carmen',
  'Miguel',
  'Patricia',
  'Jorge',
  'Sofia',
  'Pedro',
  'Lucia',
  'Fernando',
  'Diana',
];

const LAST_NAMES = [
  'Garcia',
  'Rodriguez',
  'Quispe',
  'Mamani',
  'Flores',
  'Torres',
  'Huaman',
  'Vargas',
  'Castillo',
  'Rojas',
  'Cruz',
  'Salazar',
];

const MEDICAL_NOTES = [
  'Hipertension controlada, evitar ejercicio de alta intensidad sin supervision.',
  'Asma leve, lleva inhalador de rescate a las sesiones.',
  'Alergia a la penicilina.',
  'Lesion de rodilla derecha en recuperacion, evitar sentadillas profundas.',
  'Diabetes tipo 2 controlada con dieta, monitorear glucosa antes de entrenar.',
];

const PAYMENT_METHODS: PaymentMethod[] = [
  PaymentMethod.CASH,
  PaymentMethod.TRANSFER,
  PaymentMethod.YAPE,
  PaymentMethod.PLIN,
  PaymentMethod.CARD,
  PaymentMethod.OTHER,
];

const CHECKIN_METHODS: CheckinMethod[] = [
  CheckinMethod.QR,
  CheckinMethod.DOCUMENT,
  CheckinMethod.CODE,
];

const MEMBER_STATUSES: MembershipStatus[] = [
  MembershipStatus.ACTIVE,
  MembershipStatus.EXPIRING,
  MembershipStatus.OVERDUE,
  MembershipStatus.FROZEN,
  MembershipStatus.INACTIVE,
];

const MEMBER_COUNT = 40;
const PAYMENTS_PER_MEMBER = 3;
const ATTENDANCES_PER_MEMBER = 10;

function daysAgo(n: number): Date {
  return new Date(Date.now() - n * 86_400_000);
}

function daysFromNow(n: number): Date {
  return new Date(Date.now() + n * 86_400_000);
}

function pad(n: number, width: number): string {
  return String(n).padStart(width, '0');
}

function buildFullName(index: number): string {
  const first = FIRST_NAMES[index % FIRST_NAMES.length];
  const last = LAST_NAMES[Math.floor(index / FIRST_NAMES.length) % LAST_NAMES.length];
  return `${first} ${last}`;
}

interface PlanSeed {
  id: string;
  name: string;
  type: PlanType;
  durationDays: number | null;
  sessionsCount: number | null;
  priceCents: number;
  freezeDaysAllowed: number;
}

const PLANS: PlanSeed[] = [
  {
    id: 'plan-day-pass',
    name: 'Pase Diario',
    type: PlanType.DAY_PASS,
    durationDays: 1,
    sessionsCount: null,
    priceCents: 1500,
    freezeDaysAllowed: 0,
  },
  {
    id: 'plan-session-pack',
    name: 'Paquete 10 Sesiones',
    type: PlanType.SESSION_PACK,
    durationDays: 60,
    sessionsCount: 10,
    priceCents: 15000,
    freezeDaysAllowed: 0,
  },
  {
    id: 'plan-monthly',
    name: 'Mensual',
    type: PlanType.MONTHLY,
    durationDays: 30,
    sessionsCount: null,
    priceCents: 9000,
    freezeDaysAllowed: 5,
  },
  {
    id: 'plan-annual',
    name: 'Anual',
    type: PlanType.ANNUAL,
    durationDays: 365,
    sessionsCount: null,
    priceCents: 84000,
    freezeDaysAllowed: 30,
  },
];

async function seedUsers(): Promise<{ adminId: string; receptionId: string; coachIds: string[] }> {
  const passwordHash = await hashPassword(DEMO_PASSWORD);

  const users = [
    { id: 'user-admin-01', email: 'admin@gymcore.pe', fullName: 'Admin GymCore', role: Role.ADMIN },
    {
      id: 'user-reception-01',
      email: 'recepcion@gymcore.pe',
      fullName: 'Recepcion GymCore',
      role: Role.RECEPTION,
    },
    { id: 'user-coach-01', email: 'coach1@gymcore.pe', fullName: 'Coach Uno', role: Role.COACH },
    { id: 'user-coach-02', email: 'coach2@gymcore.pe', fullName: 'Coach Dos', role: Role.COACH },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { id: user.id },
      update: { email: user.email, fullName: user.fullName, role: user.role, passwordHash },
      create: { ...user, passwordHash },
    });
  }

  return {
    adminId: 'user-admin-01',
    receptionId: 'user-reception-01',
    coachIds: ['user-coach-01', 'user-coach-02'],
  };
}

async function seedPlans(): Promise<void> {
  for (const plan of PLANS) {
    await prisma.plan.upsert({
      where: { id: plan.id },
      update: {
        name: plan.name,
        type: plan.type,
        durationDays: plan.durationDays,
        sessionsCount: plan.sessionsCount,
        priceCents: plan.priceCents,
        freezeDaysAllowed: plan.freezeDaysAllowed,
        isActive: true,
      },
      create: {
        id: plan.id,
        name: plan.name,
        type: plan.type,
        durationDays: plan.durationDays,
        sessionsCount: plan.sessionsCount,
        priceCents: plan.priceCents,
        freezeDaysAllowed: plan.freezeDaysAllowed,
      },
    });
  }
}

interface MemberSeed {
  id: string;
  documentId: string;
  fullName: string;
  email: string | null;
  phone: string;
  birthDate: Date;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  medicalNotes: string | null;
  qrCode: string;
}

function buildMember(index: number): MemberSeed {
  const fullName = buildFullName(index);
  const documentId = String(70000001 + index);
  const hasHealthData = index % 3 === 0;
  const emergencyFirst = FIRST_NAMES[(index + 3) % FIRST_NAMES.length];
  const emergencyLast = LAST_NAMES[(index + 5) % LAST_NAMES.length];

  return {
    id: `member-${pad(index + 1, 3)}`,
    documentId,
    fullName,
    email: index % 10 === 9 ? null : `${fullName.toLowerCase().replace(' ', '.')}${index}@mail.com`,
    phone: `9${pad((20000000 + index * 37) % 100_000_000, 8)}`,
    birthDate: new Date(2026 - (18 + (index % 40)), index % 12, (index % 28) + 1),
    emergencyContactName: hasHealthData ? `${emergencyFirst} ${emergencyLast}` : null,
    emergencyContactPhone: hasHealthData
      ? `9${pad((30000000 + index * 53) % 100_000_000, 8)}`
      : null,
    medicalNotes: hasHealthData ? MEDICAL_NOTES[(index / 3) % MEDICAL_NOTES.length] : null,
    qrCode: `QR-${documentId}`,
  };
}

async function seedMembers(): Promise<MemberSeed[]> {
  const members = Array.from({ length: MEMBER_COUNT }, (_, index) => buildMember(index));

  for (const member of members) {
    await prisma.member.upsert({
      where: { id: member.id },
      update: member,
      create: member,
    });
  }

  return members;
}

interface MembershipWindow {
  startDate: Date;
  endDate: Date;
  freezeDaysUsed: number;
}

function buildMembershipWindow(status: MembershipStatus): MembershipWindow {
  switch (status) {
    case MembershipStatus.ACTIVE:
      return { startDate: daysAgo(10), endDate: daysFromNow(20), freezeDaysUsed: 0 };
    case MembershipStatus.EXPIRING:
      return { startDate: daysAgo(27), endDate: daysFromNow(3), freezeDaysUsed: 0 };
    case MembershipStatus.OVERDUE:
      return { startDate: daysAgo(45), endDate: daysAgo(15), freezeDaysUsed: 0 };
    case MembershipStatus.FROZEN:
      return { startDate: daysAgo(20), endDate: daysFromNow(15), freezeDaysUsed: 7 };
    case MembershipStatus.INACTIVE:
    default:
      return { startDate: daysAgo(120), endDate: daysAgo(90), freezeDaysUsed: 0 };
  }
}

async function seedMemberships(
  members: MemberSeed[],
): Promise<
  Array<{ id: string; memberId: string; status: MembershipStatus; priceCentsSnapshot: number }>
> {
  const result: Array<{
    id: string;
    memberId: string;
    status: MembershipStatus;
    priceCentsSnapshot: number;
  }> = [];

  for (let index = 0; index < members.length; index += 1) {
    const member = members[index]!;
    const status = MEMBER_STATUSES[index % MEMBER_STATUSES.length]!;
    const plan = PLANS[index % PLANS.length]!;
    const window = buildMembershipWindow(status);
    const sessionsRemaining =
      plan.type === PlanType.SESSION_PACK ? Math.max(0, 10 - (index % 10)) : null;
    const membershipId = `membership-${pad(index + 1, 3)}`;

    await prisma.membership.upsert({
      where: { id: membershipId },
      update: {
        memberId: member.id,
        planId: plan.id,
        status,
        startDate: window.startDate,
        endDate: window.endDate,
        priceCentsSnapshot: plan.priceCents,
        freezeDaysUsed: window.freezeDaysUsed,
        sessionsRemaining,
      },
      create: {
        id: membershipId,
        memberId: member.id,
        planId: plan.id,
        status,
        startDate: window.startDate,
        endDate: window.endDate,
        priceCentsSnapshot: plan.priceCents,
        freezeDaysUsed: window.freezeDaysUsed,
        sessionsRemaining,
      },
    });

    result.push({
      id: membershipId,
      memberId: member.id,
      status,
      priceCentsSnapshot: plan.priceCents,
    });
  }

  return result;
}

async function seedPayments(
  memberships: Array<{ id: string; priceCentsSnapshot: number }>,
  receptionId: string,
  adminId: string,
): Promise<void> {
  let receiptCounter = 0;

  for (let memberIndex = 0; memberIndex < memberships.length; memberIndex += 1) {
    const membership = memberships[memberIndex]!;

    for (let k = 0; k < PAYMENTS_PER_MEMBER; k += 1) {
      receiptCounter += 1;
      const paymentId = `payment-${pad(receiptCounter, 4)}`;
      const receiptNumber = `REC-${pad(receiptCounter, 6)}`;
      const method = PAYMENT_METHODS[(memberIndex * 3 + k) % PAYMENT_METHODS.length]!;
      const operationNumber = method === PaymentMethod.CASH ? null : `OP-${pad(receiptCounter, 6)}`;
      const offsetDays = [
        ((memberIndex * 7) % 90) + 1,
        ((memberIndex * 11) % 60) + 1,
        ((memberIndex * 13) % 30) + 1,
      ][k]!;
      const registeredByUserId = memberIndex % 10 === 0 ? adminId : receptionId;

      await prisma.payment.upsert({
        where: { id: paymentId },
        update: {
          membershipId: membership.id,
          amountCents: membership.priceCentsSnapshot,
          method,
          type: PaymentType.CHARGE,
          operationNumber,
          receiptNumber,
          registeredByUserId,
          paidAt: daysAgo(offsetDays),
        },
        create: {
          id: paymentId,
          membershipId: membership.id,
          amountCents: membership.priceCentsSnapshot,
          method,
          type: PaymentType.CHARGE,
          operationNumber,
          receiptNumber,
          registeredByUserId,
          paidAt: daysAgo(offsetDays),
        },
      });
    }
  }
}

async function seedAttendances(
  members: MemberSeed[],
  memberships: Array<{ memberId: string; status: MembershipStatus }>,
): Promise<void> {
  const statusByMemberId = new Map(memberships.map((m) => [m.memberId, m.status]));
  let attendanceCounter = 0;

  for (let memberIndex = 0; memberIndex < members.length; memberIndex += 1) {
    const member = members[memberIndex]!;
    const status = statusByMemberId.get(member.id)!;
    const isBlocked = status === MembershipStatus.OVERDUE || status === MembershipStatus.INACTIVE;

    for (let j = 0; j < ATTENDANCES_PER_MEMBER; j += 1) {
      attendanceCounter += 1;
      const attendanceId = `attendance-${pad(attendanceCounter, 4)}`;
      const method = CHECKIN_METHODS[(memberIndex + j) % CHECKIN_METHODS.length]!;
      const denied = isBlocked && j % 2 === 0;
      const checkedInAt = daysAgo(((memberIndex * 5 + j * 3) % 90) + 1);

      await prisma.attendance.upsert({
        where: { id: attendanceId },
        update: {
          memberId: member.id,
          method,
          allowed: !denied,
          deniedReason: denied ? 'Membresia vencida, renovar para ingresar.' : null,
          checkedInAt,
        },
        create: {
          id: attendanceId,
          memberId: member.id,
          method,
          allowed: !denied,
          deniedReason: denied ? 'Membresia vencida, renovar para ingresar.' : null,
          checkedInAt,
        },
      });
    }
  }
}

async function main(): Promise<void> {
  const { adminId, receptionId } = await seedUsers();
  await seedPlans();
  const members = await seedMembers();
  const memberships = await seedMemberships(members);
  await seedPayments(memberships, receptionId, adminId);
  await seedAttendances(members, memberships);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    void prisma.$disconnect();
  });
