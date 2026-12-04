import { makeArticle } from '../../../test/fixtures.js';
import { ArticleContentCreator } from './article-content-creator.js';
import { ArticleTextView } from './article-text-view.js';
import { ContentFactory } from './content-factory.js';
import { GalleryView } from './gallery-view.js';
import { PollView } from './poll-view.js';
import { QuizView } from './quiz-view.js';
import type { Poll } from '../../interactive/entities/poll.entity.js';
import type { Quiz } from '../../interactive/entities/quiz.entity.js';

describe('ContentFactory', () => {
  it('dispatches to QuizContentCreator when a quiz is attached', () => {
    const article = makeArticle();
    const quiz = { id: 'quiz-1', title: 'Quiz', questions: [] } as unknown as Quiz;

    const view = ContentFactory.createFor({ article, quiz });

    expect(view).toBeInstanceOf(QuizView);
    expect(view.render().kind).toBe('quiz');
  });

  it('dispatches to PollContentCreator when a poll is attached (and quiz takes priority over poll)', () => {
    const article = makeArticle();
    const poll = { id: 'poll-1', question: 'Q?', options: [] } as unknown as Poll;

    const pollView = ContentFactory.createFor({ article, poll });
    expect(pollView).toBeInstanceOf(PollView);
    expect(pollView.render().kind).toBe('poll');

    const quiz = { id: 'quiz-1', title: 'Quiz', questions: [] } as unknown as Quiz;
    const bothView = ContentFactory.createFor({ article, poll, quiz });
    expect(bothView).toBeInstanceOf(QuizView);
  });

  it('dispatches to GalleryContentCreator for media-only articles with no body', () => {
    const article = makeArticle({
      body: '',
      media: [{ type: 'photo', url: 'https://example.com/1.jpg', caption: null } as never],
    });

    const view = ContentFactory.createFor({ article });

    expect(view).toBeInstanceOf(GalleryView);
    expect(view.render().kind).toBe('gallery');
  });

  it('dispatches to ArticleContentCreator by default', () => {
    const article = makeArticle();

    const view = ContentFactory.createFor({ article });

    expect(view).toBeInstanceOf(ArticleTextView);
    expect(view.render().kind).toBe('article');
    expect(view.render().body).toBe(article.body);
  });
});

describe('ContentCreator (Template-step validation shared by all creators)', () => {
  it('throws when given no article', () => {
    const creator = new ArticleContentCreator();
    expect(() => creator.createContent(undefined as never)).toThrow('Article is required');
  });
});
