import { makeArticle, makeCategory, makeCollection, makeIssue } from '../../test/fixtures.js';
import { ArticleNode } from '../../modules/articles/composite/article-node.js';
import { buildCollectionTree } from '../../modules/collections/composite/build-collection-tree.js';
import { buildIssueTree } from '../../modules/issues/composite/build-issue-tree.js';

describe('Composite: Issue -> Rubric -> Article', () => {
  it('groups articles by category and aggregates counts through the tree', () => {
    const travel = makeCategory({ id: 'cat-travel', name: 'Travel' });
    const tech = makeCategory({ id: 'cat-tech', name: 'Technology' });
    const issue = makeIssue();

    const article1 = makeArticle({ id: 'a1', title: 'Carpathians', categoryId: 'cat-travel' });
    const article2 = makeArticle({ id: 'a2', title: 'AI Camera', categoryId: 'cat-tech' });
    const article3 = makeArticle({ id: 'a3', title: 'Another travel piece', categoryId: 'cat-travel' });

    const categoriesById = new Map([
      ['cat-travel', travel],
      ['cat-tech', tech],
    ]);

    const issueNode = buildIssueTree(issue, [article1, article2, article3], categoriesById);

    expect(issueNode.getTitle()).toBe(issue.title);
    expect(issueNode.countArticles()).toBe(3);

    const rubrics = issueNode.getChildren();
    expect(rubrics).toHaveLength(2);

    const travelRubric = rubrics.find((r) => r.getTitle() === 'Travel')!;
    expect(travelRubric.countArticles()).toBe(2);
    expect(travelRubric.collectArticles().map((a) => a.id)).toEqual(['a1', 'a3']);
  });

  it('a leaf (ArticleNode) reports itself and has no children', () => {
    const article = makeArticle();
    const leaf = new ArticleNode(article);

    expect(leaf.countArticles()).toBe(1);
    expect(leaf.collectArticles()).toEqual([article]);
    expect(leaf.getChildren()).toEqual([]);
  });
});

describe('Composite: Collection -> Article', () => {
  it('treats a flat collection uniformly through the same ContentNode interface', () => {
    const collection = makeCollection({ title: 'My favorite travels' });
    const article = makeArticle({ id: 'a1' });

    const node = buildCollectionTree(collection, [article]);

    expect(node.getTitle()).toBe('My favorite travels');
    expect(node.countArticles()).toBe(1);
    expect(node.collectArticles()).toEqual([article]);
  });
});
