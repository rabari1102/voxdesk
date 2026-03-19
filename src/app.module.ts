import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { ThrottlerModule } from '@nestjs/throttler';
import configuration from './config/configuration';

// Entities
import { Tenant } from './modules/tenants/entities/tenant.entity';
import { Agent } from './modules/agents/entities/agent.entity';
import { Call } from './modules/call-handler/entities/call.entity';
import { CallTranscript } from './modules/transcription/entities/transcript.entity';
import { CallAnalysis } from './modules/ai-analyzer/entities/call-analysis.entity';
import { Ticket } from './modules/tickets/entities/ticket.entity';

// Modules
import { CallHandlerModule } from './modules/call-handler/call-handler.module';
import { TranscriptionModule } from './modules/transcription/transcription.module';
import { AiAnalyzerModule } from './modules/ai-analyzer/ai-analyzer.module';
import { TicketsModule } from './modules/tickets/tickets.module';
import { AuthModule } from './modules/auth/auth.module';
import { TenantsModule } from './modules/tenants/tenants.module';
import { NotificationsModule } from './modules/notifications/notifications.module';

// Gateways
import { AgentGateway } from './gateways/agent.gateway';

@Module({
  imports: [
    // Config
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),

    // Database
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host:     config.get('database.host'),
        port:     config.get('database.port'),
        username: config.get('database.username'),
        password: config.get('database.password'),
        database: config.get('database.name'),
        entities: [Tenant, Agent, Call, CallTranscript, CallAnalysis, Ticket],
        synchronize: config.get('nodeEnv') === 'development',
        logging: false,
      }),
    }),

    // Redis / Bull queues
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        redis: {
          host: config.get('redis.host'),
          port: config.get('redis.port'),
        },
        defaultJobOptions: {
          removeOnComplete: 100,
          removeOnFail: 50,
        },
      }),
    }),

    // Rate limiting
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),

    // Feature modules
    TenantsModule,
    AuthModule,
    CallHandlerModule,
    TranscriptionModule,
    AiAnalyzerModule,
    TicketsModule,
    NotificationsModule,
  ],
  providers: [AgentGateway],
})
export class AppModule {}
