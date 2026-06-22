import {DataSource} from 'typeorm';
import {PaymentMethod} from '../payment-method/entities/payment-method.entity';

export async function seedPaymentMethods(dataSource: DataSource) {
    const paymentMethodRepository = dataSource.getRepository(PaymentMethod);

    const methods = [
        {id: 1, name: 'Cash'},
        {id: 2, name: 'Card'},
        {id: 3, name: 'Bank Transfer'},
        {id: 4, name: 'Check'},
        {id: 5, name: 'Online'},
    ];

    for (const method of methods) {
        const exists = await paymentMethodRepository.findOne({
            where: {name: method.name},
        });

        if (!exists) {
            const newMethod = paymentMethodRepository.create(method);
            await paymentMethodRepository.save(newMethod);
        }
    }

    console.log('✅ Payment methods seeded!');
}
