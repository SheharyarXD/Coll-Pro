import { BatchItemResource } from './batch-item.resource';
import { Batch } from '../batch/entities/batch.entity';

export class BatchResource {
  static toResponse(batch: Partial<Batch>): any {
    return {
      name: batch.name,
      items: BatchItemResource.toResponse(batch.items),
    };
  }
}
