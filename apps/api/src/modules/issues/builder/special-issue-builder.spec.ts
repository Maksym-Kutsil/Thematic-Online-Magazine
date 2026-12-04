import { SpecialIssueBuilder } from './special-issue-builder.js';
import { SpecialIssueDirector } from './special-issue-director.js';

describe('SpecialIssueDirector + SpecialIssueBuilder (Builder)', () => {
  it('assembles a monthly issue blueprint with generated title/slug and sections', () => {
    const builder = new SpecialIssueBuilder();
    const director = new SpecialIssueDirector();

    const blueprint = director.buildMonthlyIssue(builder, {
      year: 2026,
      month: 12,
      description: 'Best of December',
      coverImageUrl: 'https://example.com/cover.jpg',
      publishNow: true,
      sections: [{ categoryId: 'travel-id', articleIds: ['article-1'] }],
    });

    expect(blueprint.title).toBe('Issue of the Month: December 2026');
    expect(blueprint.slug).toBe('issue-of-the-month-2026-12');
    expect(blueprint.description).toBe('Best of December');
    expect(blueprint.publishedAt).toBeInstanceOf(Date);
    expect(blueprint.sections).toEqual([{ categoryId: 'travel-id', articleIds: ['article-1'] }]);
  });

  it('resets its internal state after build(), so the same instance can be reused', () => {
    const builder = new SpecialIssueBuilder();
    builder.setTitle('First').setSlug('first').addSection('cat-1', ['article-1']);
    builder.build();

    const second = builder.setTitle('Second').setSlug('second').build();

    expect(second.sections).toEqual([]);
  });

  it('throws when required fields are missing', () => {
    const builder = new SpecialIssueBuilder();
    expect(() => builder.setDescription('oops').build()).toThrow('title is required');
  });

  it('rejects an invalid month via the Director', () => {
    const builder = new SpecialIssueBuilder();
    const director = new SpecialIssueDirector();

    expect(() =>
      director.buildMonthlyIssue(builder, { year: 2026, month: 13, sections: [] }),
    ).toThrow('invalid month');
  });
});
