import { config } from 'dotenv';
import { Permission } from 'src/permission/entities/permission.entity';
import { Role } from 'src/role/entities/role.entity';
import { User } from 'src/user/entities/user.entity';
import { DataSource } from 'typeorm';
import { Account } from '../account/entities/account.entity';
import { BatchItemAttribute } from '../batch/entities/batch-item-attribute.entity';
import { Batch } from '../batch/entities/batch.entity';
import { BatchItem } from '../batch/entities/batch_item.entity';
import { Branch } from '../branch/entities/branch.entity';
import { BusinessSetting } from '../business-setting/entities/business-setting.entity';
import { CallRecord } from '../call-record/entities/call-record.entity';
import { CampaignItems } from '../campaign/entities/campaign-items.entity';
import { Campaign } from '../campaign/entities/campaign.entity';
import { Client } from '../client/entities/client.entity';
import { ContactNumber } from '../contact-number/entities/contact-number.entity';
import { Crmmodule } from '../crmmodule/entities/crmmodule.entity';
import { Note } from '../note/entities/note.entity';
import { PaymentMethod } from '../payment-method/entities/payment-method.entity';
import { Payment } from '../payment/entities/payment.entity';
import { Product } from '../products/entities/product.entity';
import { PromisePayment } from '../promise-payment/entities/promise-payment.entity';
import { Status } from '../status/entities/status.entity';
import { seedBusinessSetting } from './business-setting.seeder';
import { seedModules } from './module.seeder';
import { seedPermissions } from './permission.seeder';
import { IvrVoiceFile } from '../ivr-setting/entities/ivr-voice-file.entity';
import { seedRoles } from './role.seeder';
import { seedUser } from './user.seeder';
import { seedPaymentMethods } from './paymet-method.seeder';
import { FieldVisitReport } from '../field-visit/entities/field-visit-report.entity';

config(); // load .env if needed
const dbConfig: any = {
  type: 'mysql',
  host: process.env.DB_HOST,
  port: +process.env.DB_PORT!,
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  synchronize: false,
};
const socketPath = process.env.DB_SOCKET_PATH;
if (socketPath) {
  dbConfig.extra = { socketPath };
}
const AppDataSource = new DataSource(dbConfig);

AppDataSource.initialize()
  .then(async () => {
    await seedBusinessSetting(AppDataSource);
    await seedModules(AppDataSource);
    await seedPermissions(AppDataSource);
    await seedRoles(AppDataSource);
    await seedUser(AppDataSource);
    await seedPaymentMethods(AppDataSource);

    await AppDataSource.destroy();
  })
  .catch((err) => console.error('Seeder error:', err));
