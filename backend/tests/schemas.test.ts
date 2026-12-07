import { describe, it, expect } from 'vitest';
import {
  UpdateProfileSchema,
  EnrollSchema,
  SubmitQuizSchema,
  UpsertNoteSchema,
  CreateSessionSchema,
  SubmitFaqSchema,
  AnswerFaqSchema,
  AdminEnrollStudentSchema,
  IssueCertificateSchema,
  CertificateTemplateSchema,
} from '../schemas/lms.schemas.js';

describe('Zod Schema — UpdateProfileSchema', () => {
  it('accepts valid profile updates', () => {
    const result = UpdateProfileSchema.safeParse({ name: 'Alice', weeklyGoalHours: 10 });
    expect(result.success).toBe(true);
  });

  it('rejects weeklyGoalHours > 60', () => {
    const result = UpdateProfileSchema.safeParse({ weeklyGoalHours: 100 });
    expect(result.success).toBe(false);
  });

  it('allows partial updates', () => {
    expect(UpdateProfileSchema.safeParse({ emailDigestEnabled: false }).success).toBe(true);
  });
});

describe('Zod Schema — EnrollSchema', () => {
  it('accepts valid enroll payload', () => {
    expect(EnrollSchema.safeParse({ moduleId: 'mod-001' }).success).toBe(true);
  });

  it('rejects empty moduleId', () => {
    expect(EnrollSchema.safeParse({ moduleId: '' }).success).toBe(false);
  });
});

describe('Zod Schema — SubmitQuizSchema', () => {
  it('accepts valid quiz submission', () => {
    const payload = { selectedAnswers: { 'q-1': 2, 'q-2': 0 } };
    expect(SubmitQuizSchema.safeParse(payload).success).toBe(true);
  });

  it('rejects non-numeric answer values', () => {
    const payload = { selectedAnswers: { 'q-1': 'wrong' } };
    expect(SubmitQuizSchema.safeParse(payload).success).toBe(false);
  });
});

describe('Zod Schema — UpsertNoteSchema', () => {
  it('accepts a valid note', () => {
    const payload = { moduleId: 'm1', chapterId: 'c1', content: 'My note' };
    expect(UpsertNoteSchema.safeParse(payload).success).toBe(true);
  });

  it('allows empty content', () => {
    const payload = { moduleId: 'm1', chapterId: 'c1', content: '' };
    expect(UpsertNoteSchema.safeParse(payload).success).toBe(true);
  });
});

describe('Zod Schema — CreateSessionSchema', () => {
  it('accepts a valid session', () => {
    const payload = {
      title: 'Study Node.js',
      moduleId: 'mod-001',
      dateISO: '2026-12-01',
      timeLabel: '09:00',
      kind: 'Study Session',
    };
    expect(CreateSessionSchema.safeParse(payload).success).toBe(true);
  });

  it('rejects invalid dateISO format', () => {
    const payload = {
      title: 'Study',
      moduleId: 'mod-001',
      dateISO: '01-12-2026',
      timeLabel: '09:00',
      kind: 'Study Session',
    };
    expect(CreateSessionSchema.safeParse(payload).success).toBe(false);
  });

  it('rejects invalid kind', () => {
    const payload = {
      title: 'Study',
      moduleId: 'mod-001',
      dateISO: '2026-12-01',
      timeLabel: '09:00',
      kind: 'Unknown',
    };
    expect(CreateSessionSchema.safeParse(payload).success).toBe(false);
  });
});

describe('Zod Schema — SubmitFaqSchema', () => {
  it('accepts a valid FAQ question', () => {
    expect(SubmitFaqSchema.safeParse({ question: 'How does RBAC work?' }).success).toBe(true);
  });

  it('rejects too-short question', () => {
    expect(SubmitFaqSchema.safeParse({ question: 'Hi' }).success).toBe(false);
  });
});

describe('Zod Schema — AnswerFaqSchema', () => {
  it('accepts a valid answer', () => {
    expect(AnswerFaqSchema.safeParse({ answer: 'RBAC restricts access by role.', publish: true }).success).toBe(true);
  });

  it('rejects empty answer', () => {
    expect(AnswerFaqSchema.safeParse({ answer: '', publish: true }).success).toBe(false);
  });
});

describe('Zod Schema — AdminEnrollStudentSchema', () => {
  it('accepts valid admin enroll payload', () => {
    const payload = {
      name: 'Alice',
      email: 'alice@example.com',
      moduleId: 'mod-001',
      cohortId: 'cohort-001',
    };
    expect(AdminEnrollStudentSchema.safeParse(payload).success).toBe(true);
  });

  it('rejects invalid email', () => {
    const payload = { name: 'Alice', email: 'not-an-email', moduleId: 'mod-001', cohortId: 'cohort-001' };
    expect(AdminEnrollStudentSchema.safeParse(payload).success).toBe(false);
  });
});

describe('Zod Schema — IssueCertificateSchema', () => {
  it('accepts valid certificate issuance', () => {
    const payload = { userId: 'u1', moduleId: 'm1', templateName: 'Standard' };
    expect(IssueCertificateSchema.safeParse(payload).success).toBe(true);
  });
});

describe('Zod Schema — CertificateTemplateSchema', () => {
  it('accepts valid template', () => {
    expect(CertificateTemplateSchema.safeParse({ name: 'Gold', issuerTitle: 'Director', sealCode: 'GLD-01' }).success).toBe(true);
  });

  it('rejects empty name', () => {
    expect(CertificateTemplateSchema.safeParse({ name: '', issuerTitle: 'Dir', sealCode: 'XX' }).success).toBe(false);
  });
});
