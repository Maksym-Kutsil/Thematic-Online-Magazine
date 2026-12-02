import type { NotificationEvent } from './notification-event.js';
import type { NotificationObserver } from './notification-observer.interface.js';

/** Subject (GoF Observer): keeps the observer list and notifies all of them on publish(). */
export class NotificationCenter {
  private readonly observers: NotificationObserver[] = [];

  subscribe(observer: NotificationObserver): void {
    this.observers.push(observer);
  }

  unsubscribe(observer: NotificationObserver): void {
    const index = this.observers.indexOf(observer);
    if (index >= 0) {
      this.observers.splice(index, 1);
    }
  }

  publish(event: NotificationEvent): void {
    for (const observer of this.observers) {
      observer.notify(event);
    }
  }
}
