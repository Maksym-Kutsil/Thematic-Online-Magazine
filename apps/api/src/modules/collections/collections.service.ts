import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Article } from '../articles/entities/article.entity.js';
import { buildCollectionTree } from './composite/build-collection-tree.js';
import { AddCollectionItemDto } from './dto/add-collection-item.dto.js';
import { CreateCollectionDto } from './dto/create-collection.dto.js';
import { CollectionItem } from './entities/collection-item.entity.js';
import { Collection } from './entities/collection.entity.js';

@Injectable()
export class CollectionsService {
  constructor(
    @InjectRepository(Collection) private readonly collectionsRepository: Repository<Collection>,
    @InjectRepository(CollectionItem) private readonly collectionItemsRepository: Repository<CollectionItem>,
    @InjectRepository(Article) private readonly articlesRepository: Repository<Article>,
  ) {}

  listForUser(userId: string): Promise<Collection[]> {
    return this.collectionsRepository.find({ where: { userId }, order: { createdAt: 'DESC' } });
  }

  create(userId: string, dto: CreateCollectionDto): Promise<Collection> {
    const collection = this.collectionsRepository.create({
      userId,
      title: dto.title,
      description: dto.description ?? null,
      isPublic: dto.isPublic ?? true,
    });
    return this.collectionsRepository.save(collection);
  }

  /** Renders the Collection -> Article Composite tree. */
  async getDetail(id: string) {
    const collection = await this.findByIdOrFail(id);
    const items = await this.collectionItemsRepository.find({
      where: { collectionId: id },
      relations: { article: true },
    });
    const node = buildCollectionTree(
      collection,
      items.map((item) => item.article),
    );

    return {
      title: node.getTitle(),
      articleCount: node.countArticles(),
      articles: node.collectArticles().map((article) => ({
        id: article.id,
        slug: article.slug,
        title: article.title,
        excerpt: article.excerpt,
      })),
    };
  }

  async addItem(collectionId: string, userId: string, dto: AddCollectionItemDto): Promise<CollectionItem> {
    const collection = await this.findByIdOrFail(collectionId);
    this.assertOwner(collection, userId);

    const articleExists = await this.articlesRepository.existsBy({ id: dto.articleId });
    if (!articleExists) {
      throw new NotFoundException('Article not found');
    }

    const alreadyAdded = await this.collectionItemsRepository.existsBy({
      collectionId,
      articleId: dto.articleId,
    });
    if (alreadyAdded) {
      throw new ConflictException('Article is already in this collection');
    }

    const item = this.collectionItemsRepository.create({ collectionId, articleId: dto.articleId });
    return this.collectionItemsRepository.save(item);
  }

  async removeItem(collectionId: string, articleId: string, userId: string): Promise<void> {
    const collection = await this.findByIdOrFail(collectionId);
    this.assertOwner(collection, userId);

    const item = await this.collectionItemsRepository.findOneBy({ collectionId, articleId });
    if (!item) {
      throw new NotFoundException('Article is not in this collection');
    }
    await this.collectionItemsRepository.remove(item);
  }

  async remove(id: string, userId: string): Promise<void> {
    const collection = await this.findByIdOrFail(id);
    this.assertOwner(collection, userId);
    await this.collectionsRepository.remove(collection);
  }

  private async findByIdOrFail(id: string): Promise<Collection> {
    const collection = await this.collectionsRepository.findOneBy({ id });
    if (!collection) {
      throw new NotFoundException('Collection not found');
    }
    return collection;
  }

  private assertOwner(collection: Collection, userId: string): void {
    if (collection.userId !== userId) {
      throw new ForbiddenException('You can only modify your own collections');
    }
  }
}
