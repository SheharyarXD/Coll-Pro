import { AccountModule } from '../account/account.module';
import { AgentModule } from '../agent/agent.module';
import { AuthModule } from '../auth/auth.module';
import { BatchModule } from '../batch/batch.module';
import { BranchModule } from '../branch/branch.module';
import { BusinessSettingModule } from '../business-setting/business-setting.module';
import { CallRecordModule } from '../call-record/call-record.module';
import { CampaignModule } from '../campaign/campaign.module';
import { CaseModule } from '../case/case.module';
import { ClientModule } from '../client/client.module';
import { ContactNumberModule } from '../contact-number/contact-number.module';
import { CrmmoduleModule } from '../crmmodule/crmmodule.module';
import { FileModule } from '../file/file.module';
import { NoteModule } from '../note/note.module';
import { PaymentMethodModule } from '../payment-method/payment-method.module';
import { PaymentModule } from '../payment/payment.module';
import { PermissionModule } from '../permission/permission.module';
import { ProductsModule } from '../products/products.module';
import { PromisePaymentModule } from '../promise-payment/promise-payment.module';
import { RoleModule } from '../role/role.module';
import { StatusModule } from '../status/status.module';
import { UserModule } from '../user/user.module';
import { SkipTraceModule } from '../skip-trace/skip-trace.module';
import { ContractDocumentsModule } from 'src/contract-documents/contract-documents.module';

const RoutesConfig = [
  {
    path: 'users',
    module: UserModule,
    // children: [
    //   {
    //     path: 'profile',
    //     module: ProfileModule,
    //   },
    // ],
  },
  {
    path: 'roles',
    module: RoleModule,
  },
  {
    path: 'agents',
    module: AgentModule,
  },
  {
    path: 'permissions',
    module: PermissionModule,
  },
  {
    path: '/auth',
    module: AuthModule,
  },
  {
    path: '/batches',
    module: BatchModule,
  },
  {
    path: '/accounts',
    module: AccountModule,
  },
  {
    path: '/branches',
    module: BranchModule,
  },
  {
    path: '/campaigns',
    module: CampaignModule,
  },
  {
    path: '/files',
    module: FileModule,
  },
  {
    path: '/contract-documents',
    module: ContractDocumentsModule,
  },
  {
    path: '/business-settings',
    module: BusinessSettingModule,
  },
  {
    path: '/clients',
    module: ClientModule,
  },
  {
    path: '/status',
    module: StatusModule,
  },
  {
    path: '/modules',
    module: CrmmoduleModule,
  },
  {
    path: '/call-records',
    module: CallRecordModule,
  },
  {
    path: '/payments',
    module: PaymentModule,
  },
  {
    path: '/notes',
    module: NoteModule,
  },
  {
    path: '/contact-numbers',
    module: ContactNumberModule,
  },
  {
    path: '/products',
    module: ProductsModule,
  },
  {
    path: '/promise-payments',
    module: PromisePaymentModule,
  },
  {
    path: '/payment-method',
    module: PaymentMethodModule,
  },
  {
    path: '/cases',
    module: CaseModule,
  },
  {
    path: '/skip-trace',
    module: SkipTraceModule,
  },
];

export { RoutesConfig };
