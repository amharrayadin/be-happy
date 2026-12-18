import 'dotenv/config';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from './contract.d.js';
import contractJson from './contract.json' with { type: 'json' };

export const contract = contractFromJson<Contract>(contractJson);

export const db = postgres({
  contract,
  // Next's production build imports route modules without a usable DB URL.
  // Runtime queries still bind to DATABASE_URL from the app environment.
  url: process.env['NEXT_PHASE'] === 'phase-production-build'
    ? undefined
    : process.env['DATABASE_URL'],
});
