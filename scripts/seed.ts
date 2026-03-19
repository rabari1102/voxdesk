/**
 * Seed script — creates a demo tenant and admin agent
 * Run: npx ts-node -r tsconfig-paths/register scripts/seed.ts
 */
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Tenant, TenantPlan } from '../src/modules/tenants/entities/tenant.entity';
import { Agent, AgentRole } from '../src/modules/agents/entities/agent.entity';

const dataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'voxdesk',
  entities: [Tenant, Agent],
  synchronize: true,
});

async function seed() {
  await dataSource.initialize();
  console.log('🌱 Seeding database...');

  const tenantRepo = dataSource.getRepository(Tenant);
  const agentRepo  = dataSource.getRepository(Agent);

  // Create demo tenant
  let tenant = await tenantRepo.findOne({ where: { name: 'Demo Company' } });
  if (!tenant) {
    tenant = tenantRepo.create({
      name: 'Demo Company',
      twilioPhoneNumber: '+15005550006', // Twilio test number
      plan: TenantPlan.STARTER,
    });
    tenant = await tenantRepo.save(tenant);
    console.log('✅ Created tenant:', tenant.id);
  }

  // Create admin agent
  const existing = await agentRepo.findOne({ where: { email: 'admin@demo.com' } });
  if (!existing) {
    const agent = agentRepo.create({
      name: 'Demo Admin',
      email: 'admin@demo.com',
      passwordHash: await bcrypt.hash('Admin@123', 12),
      role: AgentRole.ADMIN,
      tenantId: tenant.id,
    });
    await agentRepo.save(agent);
    console.log('✅ Created admin agent: admin@demo.com / Admin@123');
  }

  await dataSource.destroy();
  console.log('🎉 Seeding complete!');
}

seed().catch(console.error);
