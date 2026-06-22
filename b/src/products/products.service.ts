import { Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { FindOptionsWhere, Repository } from 'typeorm';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
  ) {}

  async create(createProductDto: CreateProductDto) {
    const product = this.productRepo.create(createProductDto);
    return await this.productRepo.save(product);
  }

  async findAll(where?: FindOptionsWhere<Product>, relations: string[] = []) {
    return await this.productRepo.find({
      where: where || {},
      relations: relations,
    });
  }

  async findOne(id: number, relations: string[] = []) {
    return await this.productRepo.findOne({
      where: { id },
      relations: relations,
    });
  }

  async update(id: number, updateProductDto: UpdateProductDto) {
    const product = await this.findOne(id);
    if (!product) {
      throw new Error('Product not found!');
    }
    const updatedProduct = this.productRepo.merge(product, updateProductDto);
    return await this.productRepo.save(updatedProduct);
  }

  async remove(id: number) {
    return await this.productRepo.delete(id);
  }
  async updateProductBulk(products: Product[]): Promise<void> {
    if (!products.length) return;

    for (const product of products) {
      if (product.id) {
        await this.productRepo.update(product.id, {
          productName: product.productName,
          productModel: product.productModel,
          fees: product.fees,
          totalDebt: product.totalDebt,
          overdueDebt: product.overdueDebt,
        });
      } else {
        this.productRepo.save({
          accountId: product.accountId,
          productName: product.productName,
          productModel: product.productModel,
          totalAmount: product.totalAmount,
          fees: product.fees,
          totalDebt: product.totalDebt,
          overdueDebt: product.overdueDebt,
        });
      }
    }
  }
}
