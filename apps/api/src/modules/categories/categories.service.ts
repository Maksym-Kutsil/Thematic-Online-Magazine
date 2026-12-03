import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';
import { Category } from './entities/category.entity.js';

const POSTGRES_FOREIGN_KEY_VIOLATION = '23503';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category) private readonly categoriesRepository: Repository<Category>,
  ) {}

  list(): Promise<Category[]> {
    return this.categoriesRepository.find({ order: { name: 'ASC' } });
  }

  async findBySlug(slug: string): Promise<Category> {
    const category = await this.categoriesRepository.findOneBy({ slug });
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return category;
  }

  create(dto: CreateCategoryDto): Promise<Category> {
    const category = this.categoriesRepository.create({
      name: dto.name,
      slug: dto.slug,
      description: dto.description ?? null,
    });
    return this.categoriesRepository.save(category);
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<Category> {
    const category = await this.findByIdOrFail(id);
    Object.assign(category, {
      ...(dto.name !== undefined && { name: dto.name }),
      ...(dto.slug !== undefined && { slug: dto.slug }),
      ...(dto.description !== undefined && { description: dto.description }),
    });
    return this.categoriesRepository.save(category);
  }

  async remove(id: string): Promise<void> {
    const category = await this.findByIdOrFail(id);
    try {
      await this.categoriesRepository.remove(category);
    } catch (error) {
      if (error instanceof QueryFailedError && (error.driverError as { code?: string })?.code === POSTGRES_FOREIGN_KEY_VIOLATION) {
        throw new ConflictException('Cannot delete a category that still has articles assigned to it');
      }
      throw error;
    }
  }

  private async findByIdOrFail(id: string): Promise<Category> {
    const category = await this.categoriesRepository.findOneBy({ id });
    if (!category) {
      throw new NotFoundException('Category not found');
    }
    return category;
  }
}
